import { useEffect, useState } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { type Session, User } from "@supabase/supabase-js";
import {
  Gamepad2, LayoutDashboard, Gift, Trophy, BarChart3,
  History, LogOut, Menu, X, Coins, Users
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import NotificationCenter from "@/components/customer/NotificationCenter";
import { useNotifications } from "@/hooks/useNotifications";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/app/dashboard" },
  { icon: Gift, label: "Rewards", href: "/app/rewards" },
  { icon: Trophy, label: "Achievements", href: "/app/achievements" },
  { icon: BarChart3, label: "Leaderboard", href: "/app/leaderboard" },
  { icon: Users, label: "Referrals", href: "/app/referrals" },
  { icon: History, label: "History", href: "/app/history" },
];

import { getProfileByUserId, type Profile } from "@/services";

const CustomerLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { notifications, unreadCount, markAsRead, clearAll } = useNotifications();

  useEffect(() => {
    let isMounted = true;

    const loadSession = async (session: Session | null) => {
      const sessionUser = session?.user ?? null;
      if (!isMounted) return;
      setUser(sessionUser);

      if (!sessionUser) {
        setProfile(null);
        setLoading(false);
        navigate("/login");
        return;
      }

      try {
        const profileData = await getProfileByUserId(sessionUser.id);
        if (!isMounted) return;
        setProfile(profileData);
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        await loadSession(session);
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      loadSession(session);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [navigate]);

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
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transform transition-transform duration-300 ease-in-out",
          "lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-sidebar-border">
            <Link to="/" className="flex items-center gap-2">
              <img src="/logo.png" alt="RAD ROOM" className="h-10 logo-glow" />
            </Link>
          </div>

          {/* User info */}
          {profile && (
            <div className="p-4 border-b border-sidebar-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-lg">
                  🎮
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">
                    {profile.display_name || profile.username}
                  </div>
                  <div className="text-sm text-muted-foreground capitalize">
                    {profile.tier} Tier
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 text-primary">
                <Coins className="w-4 h-4" />
                <span className="font-bold">{profile.coin_balance}</span>
                <span className="text-sm text-muted-foreground">coins</span>
              </div>
            </div>
          )}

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

          {/* Logout */}
          <div className="p-4 border-t border-sidebar-border">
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
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="w-6 h-6" />
              </Button>
              <Link to="/" className="flex items-center gap-2">
                <img src="/logo.png" alt="RAD ROOM" className="h-6 logo-glow" />
              </Link>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-primary mr-2">
                <Coins className="w-4 h-4" />
                <span className="font-bold text-sm">{profile?.coin_balance || 0}</span>
              </div>
              <NotificationCenter
                notifications={notifications}
                onMarkRead={markAsRead}
                onClearAll={clearAll}
              />
            </div>
          </div>
        </header>

        {/* Desktop Header for Notifications (New) */}
        <div className="hidden lg:flex justify-end p-4 absolute top-0 right-0 z-30">
          <NotificationCenter
            notifications={notifications}
            onMarkRead={markAsRead}
            onClearAll={clearAll}
          />
        </div>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-6 pb-24 lg:pb-6">
          <Outlet context={{ user, profile }} />
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-lg border-t border-border lg:hidden safe-area-inset-bottom">
          <div className="flex justify-around items-center h-16 px-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "flex flex-col items-center justify-center flex-1 py-2 gap-1 transition-colors touch-target no-tap-highlight",
                  location.pathname === item.href
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
              >
                <item.icon className={cn(
                  "w-5 h-5",
                  location.pathname === item.href && "drop-shadow-[0_0_8px_hsl(var(--primary))]"
                )} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
};

export default CustomerLayout;
