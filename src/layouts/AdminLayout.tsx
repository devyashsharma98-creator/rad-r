import { useEffect, useState, useRef } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Session, User } from "@supabase/supabase-js";
import {
  Gamepad2, LayoutDashboard, Monitor, Receipt, Users,
  Gift, CheckSquare, Cpu, Settings, LogOut, Menu, Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const navItems = [
  { icon: LayoutDashboard, label: "Overview", href: "/admin/overview" },
  { icon: Monitor, label: "Stations", href: "/admin/stations" },
  { icon: Receipt, label: "Billing", href: "/admin/billing" },
  { icon: Users, label: "Users", href: "/admin/users" },
  { icon: Gift, label: "Rewards", href: "/admin/rewards" },
  { icon: CheckSquare, label: "Redemptions", href: "/admin/redemptions" },
  { icon: Cpu, label: "Devices", href: "/admin/devices" },
  { icon: Settings, label: "Settings", href: "/admin/settings" },
];

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const withTimeout = async <T,>(promise: Promise<T>, ms: number): Promise<T> => {
      return new Promise<T>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("timeout")), ms);
        promise
          .then((value) => {
            clearTimeout(timer);
            resolve(value);
          })
          .catch((error) => {
            clearTimeout(timer);
            reject(error);
          });
      });
    };

    const fetchRoles = async (session: Session) => {
      try {
        const { data, error } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", session.user.id);

        if (!error && data) return data;
      } catch {
        // Fall through to direct REST fetch below.
      }

      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/user_roles?select=role&user_id=eq.${session.user.id}`,
        {
          headers: {
            apikey: SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("role_fetch_failed");
      }

      return response.json() as Promise<Array<{ role: string }>>;
    };

    const verifyAccess = async (session: Session | null) => {
      setLoading(true);
      setUser(session?.user ?? null);

      if (!session?.user) {
        setLoading(false);
        navigate("/login");
        return;
      }

      let roles: Array<{ role: string }> | null = null;

      try {
        roles = await fetchRoles(session);
      } catch (error) {
        toast({
          title: "Access check failed",
          description: "Unable to verify your admin access right now.",
          variant: "destructive",
        });
        setLoading(false);
        navigate("/app/dashboard");
        return;
      }

      const hasAccess = roles?.some(
        (r) => r.role === "admin" || r.role === "staff" || r.role === "owner"
      );

      if (!hasAccess) {
        toast({
          title: "Access denied",
          description: "You don't have permission to access the admin panel.",
          variant: "destructive",
        });
        setLoading(false);
        navigate("/app/dashboard");
        return;
      }

      setIsAdmin(roles?.some((r) => r.role === "admin" || r.role === "owner") ?? false);
      setLoading(false);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        await verifyAccess(session);
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      void verifyAccess(session);
    });

    return () => subscription.unsubscribe();
  }, [navigate, toast]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logged out",
      description: "See you next time!",
    });
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Verifying access...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Skip to main content link for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md"
      >
        Skip to main content
      </a>
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transform transition-transform duration-300 ease-in-out",
          "lg:relative lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-sidebar-border">
            <Link to="/admin/overview" className="flex items-center gap-2">
              <img src="/logo.png" alt="RAD ROOM" className="h-10 logo-glow" />
            </Link>
          </div>

          {/* Role badge */}
          <div className="px-6 py-3 border-b border-sidebar-border">
            <div className={cn(
              "px-3 py-1.5 rounded-full text-xs font-semibold text-center",
              isAdmin
                ? "bg-primary/10 text-primary border border-primary/20"
                : "bg-accent/10 text-accent border border-accent/20"
            )}>
              {isAdmin ? "👑 Owner" : "👤 Staff"}
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Admin navigation">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => {
                  setSidebarOpen(false);
                  setTimeout(() => menuButtonRef.current?.focus(), 100);
                }}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                  location.pathname === item.href
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                )}
                aria-current={location.pathname === item.href ? "page" : undefined}
              >
                <item.icon className="w-5 h-5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-sidebar-border space-y-2">
            <Link
              to="/app/dashboard"
              className="flex items-center gap-3 px-4 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <Gamepad2 className="w-4 h-4" />
              Customer View
            </Link>
            <Button
              variant="ghost"
              className="w-full justify-start gap-3"
              onClick={handleLogout}
            >
              <LogOut className="w-5 h-5" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => {
            setSidebarOpen(false);
            setTimeout(() => menuButtonRef.current?.focus(), 100);
          }}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Mobile header */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-lg border-b border-border lg:hidden">
          <div className="flex items-center justify-between p-4">
            <Button
              ref={menuButtonRef}
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </Button>
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="RAD ROOM" className="h-6 logo-glow" />
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              aria-label="Logout"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </header>

        {/* Page content */}
        <main id="main-content" className="flex-1 p-4 md:p-6 pt-16">
          <Outlet context={{ user, isAdmin }} />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
