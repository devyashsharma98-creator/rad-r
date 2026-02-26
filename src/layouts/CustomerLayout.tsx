import { useEffect, useState, useRef } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { type Session, User } from "@supabase/supabase-js";
import {
  Gamepad2, LayoutDashboard, Gift, Trophy, BarChart3,
  History, LogOut, Menu, X, Coins, Users, ShoppingCart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import NotificationCenter from "@/components/customer/NotificationCenter";
import { useNotifications } from "@/hooks/useNotifications";
import { RadMark } from "@/components/branding/RadMark";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/app/dashboard" },
  { icon: ShoppingCart, label: "Redeem", href: "/app/redeem" },
  { icon: Gift, label: "Rewards", href: "/app/rewards" },
  { icon: Trophy, label: "Achievements", href: "/app/achievements" },
  { icon: BarChart3, label: "Leaderboard", href: "/app/leaderboard" },
  { icon: Users, label: "Referrals", href: "/app/referrals" },
  { icon: History, label: "History", href: "/app/history" },
];

import { getProfileByUserId, type Profile } from "@/services";

const PROFILE_FETCH_TIMEOUT_MS = 10000;
const PROFILE_CACHE_KEY = "cached_user_profile";
const PROFILE_CACHE_DURATION = 60 * 60 * 1000; // 1 hour

// Cache profile data
function cacheProfile(userId: string, profile: Profile) {
  try {
    const cacheData = {
      userId,
      profile,
      timestamp: Date.now(),
    };
    localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(cacheData));
  } catch (error) {
    console.error("Failed to cache profile:", error);
  }
}

// Get cached profile if valid
function getCachedProfile(userId: string): Profile | null {
  try {
    const cached = localStorage.getItem(PROFILE_CACHE_KEY);
    if (!cached) return null;

    const { userId: cachedUserId, profile, timestamp } = JSON.parse(cached);

    // Check if cache is for the same user and not expired
    if (cachedUserId === userId && Date.now() - timestamp < PROFILE_CACHE_DURATION) {
      return profile;
    }
  } catch (error) {
    console.error("Failed to get cached profile:", error);
  }
  return null;
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutHandle = setTimeout(() => {
      reject(new Error(`${label} timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timeoutHandle) clearTimeout(timeoutHandle);
  }
}

const CustomerLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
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

      // Try to get cached profile first
      const cachedProfile = getCachedProfile(sessionUser.id);
      if (cachedProfile && isMounted) {
        setProfile(cachedProfile);
        setLoading(false); // Show cached data immediately
      }

      setIsLoadingProfile(true);
      if (!cachedProfile) {
        setLoading(true);
      }

      // Fetch fresh profile data (with retry logic)
      let retries = 3;
      let lastError: Error | null = null;

      while (retries > 0 && isMounted) {
        try {
          const profileData = await withTimeout(
            getProfileByUserId(sessionUser.id),
            PROFILE_FETCH_TIMEOUT_MS,
            "Profile fetch"
          );
          if (!isMounted) return;

          // Cache the fresh profile data
          cacheProfile(sessionUser.id, profileData);
          setProfile(profileData);
          lastError = null;
          break; // Success, exit retry loop
        } catch (error) {
          lastError = error instanceof Error ? error : new Error("Unknown error");
          console.error(`Error fetching profile (${4 - retries}/3):`, lastError);
          retries--;

          if (retries > 0 && isMounted) {
            // Wait before retrying (exponential backoff)
            await new Promise(resolve => setTimeout(resolve, 1000 * (4 - retries)));
          }
        }
      }

      // Only show error if all retries failed and no cached profile
      if (lastError && isMounted && !cachedProfile) {
        setProfile(null);
        const errorMessage = lastError.message;
        if (errorMessage.includes("timeout")) {
          toast({
            title: "Connection slow",
            description: "Using cached data. Will retry in background.",
            variant: "default",
          });
        } else {
          toast({
            title: "Profile load failed",
            description: "Could not load your profile data. Please check your connection.",
            variant: "destructive",
          });
        }
      }

      if (isMounted) {
        setLoading(false);
        setIsLoadingProfile(false);
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "SIGNED_OUT") {
          // Clear cached profile on sign out
          localStorage.removeItem(PROFILE_CACHE_KEY);
          if (isMounted) {
            setUser(null);
            setProfile(null);
            setLoading(false);
            setIsLoadingProfile(false);
          }
          return;
        }

        if (event === "INITIAL_SESSION" || event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
          await loadSession(session);
        }
      }
    );

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [navigate, toast]);

  useEffect(() => {
    if (!user) return;

    const profileChannel = supabase
      .channel(`profile-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "profiles",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const updatedProfile = payload.new as Profile;
          setProfile((prev) => {
            const newProfile = prev ? { ...prev, ...updatedProfile } : updatedProfile;
            // Update cache when profile changes via real-time
            if (user) {
              cacheProfile(user.id, newProfile);
            }
            return newProfile;
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(profileChannel);
    };
  }, [user]);

  useEffect(() => {
    const handleCoinBalanceUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<number>;
      if (typeof customEvent.detail !== "number") return;

      setProfile((prev) => {
        if (!prev) return prev;
        return { ...prev, coin_balance: customEvent.detail };
      });
    };

    window.addEventListener("profile:coin-balance-updated", handleCoinBalanceUpdate);
    return () => {
      window.removeEventListener("profile:coin-balance-updated", handleCoinBalanceUpdate);
    };
  }, []);

  const handleLogout = async () => {
    try {
      // Clear cached profile before signing out
      localStorage.removeItem(PROFILE_CACHE_KEY);

      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      toast({
        title: "Logged out",
        description: "See you next time!",
      });
      navigate("/");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to logout";
      toast({
        title: "Logout failed",
        description: message,
        variant: "destructive",
      });
    }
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
          "fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-white via-red-50/70 to-white dark:bg-none dark:bg-black border-r border-sidebar-border transform transition-transform duration-300 ease-in-out",
          "lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-sidebar-border">
            <Link to="/" className="flex flex-col items-center gap-2">
              <RadMark className="h-7 w-7 text-black dark:text-white" />
              <img src="/logo.png" alt="RAD ROOM" className="h-10 dark:logo-glow" />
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
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => {
                  setSidebarOpen(false);
                  // Return focus to menu button after navigation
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

          {/* Logout */}
          <div className="p-4 border-t border-sidebar-border flex-shrink-0">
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
            // Return focus to menu button after closing
            setTimeout(() => menuButtonRef.current?.focus(), 100);
          }}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Mobile header */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-lg border-b border-border lg:hidden">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-2">
              <Button
                ref={menuButtonRef}
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
              >
                <Menu className="w-6 h-6" />
              </Button>
              <Link to="/" className="flex items-center gap-2">
                <RadMark className="h-5 w-5 text-black dark:text-white" />
                <img src="/logo.png" alt="RAD ROOM" className="h-6 dark:logo-glow" />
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
        <main id="main-content" className="flex-1 p-4 md:p-6 pt-16 pb-28 lg:pb-6">
          <Outlet context={{ user, profile, isLoadingProfile }} />
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-lg border-t border-border lg:hidden safe-area-inset-bottom" aria-label="Mobile navigation">
          <div className="flex justify-around items-center h-16 px-2 overflow-x-auto">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "flex flex-col items-center justify-center min-w-max px-2 py-1 gap-0.5 transition-colors touch-target no-tap-highlight",
                  location.pathname === item.href
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
                aria-current={location.pathname === item.href ? "page" : undefined}
                aria-label={item.label}
              >
                <item.icon className={cn(
                  "w-5 h-5",
                  location.pathname === item.href && "drop-shadow-[0_0_8px_hsl(var(--primary))]"
                )} aria-hidden="true" />
                <span className="text-[8px] font-medium leading-tight mt-0.5">{item.label}</span>
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
};

export default CustomerLayout;
