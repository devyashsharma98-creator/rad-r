import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  CheckSquare,
  Cpu,
  Gamepad2,
  Gift,
  LayoutDashboard,
  LogOut,
  Menu,
  Monitor,
  Receipt,
  Settings,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { authService } from "@/integrations/appwrite/authService";
import { getUserRoles } from "@/services";

const ROLE_CACHE_KEY_PREFIX = "rad-room:roles:";
const ROLE_CACHE_TTL_MS = 5 * 60 * 1000;

type RoleRow = { role: string };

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

function hasStaffOrAdmin(roles: RoleRow[]) {
  return roles.some((role) => role.role === "admin" || role.role === "staff");
}

function readCachedRoles(userId: string): RoleRow[] | null {
  try {
    const raw = localStorage.getItem(`${ROLE_CACHE_KEY_PREFIX}${userId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { ts: number; roles: RoleRow[] };
    if (!parsed?.ts || !Array.isArray(parsed.roles)) return null;
    if (Date.now() - parsed.ts > ROLE_CACHE_TTL_MS) return null;
    return parsed.roles;
  } catch {
    return null;
  }
}

function writeCachedRoles(userId: string, roles: RoleRow[]) {
  try {
    localStorage.setItem(`${ROLE_CACHE_KEY_PREFIX}${userId}`, JSON.stringify({ ts: Date.now(), roles }));
  } catch {
    // Ignore local storage failures.
  }
}

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [user, setUser] = useState<{ $id: string } | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const accessCheckSeqRef = useRef(0);

  useEffect(() => {
    let isMounted = true;

    const applyRoles = (roles: RoleRow[], allowNavigateOnDeny = true) => {
      const hasAccess = hasStaffOrAdmin(roles);

      if (!hasAccess) {
        if (allowNavigateOnDeny) {
          toast({
            title: "Access denied",
            description: "You don't have permission to access the admin panel.",
            variant: "destructive",
          });
          navigate("/app/dashboard");
        }
        return false;
      }

      setIsAdmin(roles.some((role) => role.role === "admin"));
      return true;
    };

    const verifyAccess = async () => {
      const seq = ++accessCheckSeqRef.current;
      const currentUser = await authService.getCurrentUser();

      if (!isMounted || seq !== accessCheckSeqRef.current) return;

      setUser(currentUser);

      if (!currentUser) {
        setIsAdmin(false);
        setLoading(false);
        navigate("/login");
        return;
      }

      const cachedRoles = readCachedRoles(currentUser.$id);
      const cachedHasAccess = cachedRoles ? hasStaffOrAdmin(cachedRoles) : false;

      if (cachedRoles) {
        const ok = applyRoles(cachedRoles, false);
        if (ok) {
          setLoading(false);
        } else {
          setLoading(true);
        }
      } else {
        setLoading(true);
      }

      try {
        const roles = await getUserRoles(currentUser.$id);
        if (!isMounted || seq !== accessCheckSeqRef.current) return;

        writeCachedRoles(currentUser.$id, roles);
        applyRoles(roles, true);
        setLoading(false);
      } catch (error) {
        console.error("Failed to verify admin access:", error);
        if (!cachedHasAccess) {
          toast({
            title: "Access check failed",
            description: "Unable to verify your admin access right now.",
            variant: "destructive",
          });
          setLoading(false);
          navigate("/app/dashboard");
        }
      }
    };

    void verifyAccess();
    const unsubscribe = authService.subscribe(() => {
      void verifyAccess();
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [navigate, toast]);

  const handleLogout = async () => {
    await authService.signOut();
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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md"
      >
        Skip to main content
      </a>

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transform transition-transform duration-300 ease-in-out",
          "lg:relative lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-sidebar-border">
            <Link to="/admin/overview" className="flex items-center gap-2">
              <img src="/logo.png" alt="RAD ROOM" className="h-10 logo-glow" />
            </Link>
          </div>

          <div className="px-6 py-3 border-b border-sidebar-border">
            <div
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-semibold text-center",
                isAdmin
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "bg-accent/10 text-accent border border-accent/20"
              )}
            >
              {isAdmin ? "Owner" : "Staff"}
            </div>
          </div>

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

          <div className="p-4 border-t border-sidebar-border space-y-2">
            <Link
              to="/app/dashboard"
              className="flex items-center gap-3 px-4 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <Gamepad2 className="w-4 h-4" />
              Customer View
            </Link>
            <Button variant="ghost" className="w-full justify-start gap-3" onClick={handleLogout}>
              <LogOut className="w-5 h-5" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => {
            setSidebarOpen(false);
            setTimeout(() => menuButtonRef.current?.focus(), 100);
          }}
        />
      )}

      <div className="flex-1 flex flex-col min-h-screen">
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
            <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Logout" title="Logout">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </header>

        <main id="main-content" className="flex-1 p-4 md:p-6 pt-16">
          <Outlet context={{ user, isAdmin }} />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
