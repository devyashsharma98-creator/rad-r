import { useEffect, useState } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import {
  Gamepad2, LayoutDashboard, Monitor, Receipt, Users,
  Gift, CheckSquare, Cpu, Settings, LogOut, Menu, Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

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

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null);

        if (!session?.user) {
          navigate("/login");
          return;
        }

        // Check if user is admin or staff
        const { data: roles } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", session.user.id);

        const hasAccess = roles?.some(
          (r) => r.role === "admin" || r.role === "staff"
        );

        if (!hasAccess) {
          toast({
            title: "Access denied",
            description: "You don't have permission to access the admin panel.",
            variant: "destructive",
          });
          navigate("/app/dashboard");
          return;
        }

        setIsAdmin(roles?.some((r) => r.role === "admin") ?? false);
        setLoading(false);
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/login");
      }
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
              <Shield className="w-8 h-8 text-primary" />
              <div>
                <span className="font-bold text-xl">Admin Panel</span>
                <div className="text-xs text-muted-foreground">Arcade OS</div>
              </div>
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
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                  location.pathname === item.href
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                )}
              >
                <item.icon className="w-5 h-5" />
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
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Mobile header */}
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b border-border lg:hidden">
          <div className="flex items-center justify-between p-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </Button>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              <span className="font-bold">Admin Panel</span>
            </div>
            <div className={cn(
              "px-2 py-1 rounded-full text-xs font-semibold",
              isAdmin ? "bg-primary/10 text-primary" : "bg-accent/10 text-accent"
            )}>
              {isAdmin ? "Owner" : "Staff"}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6">
          <Outlet context={{ user, isAdmin }} />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
