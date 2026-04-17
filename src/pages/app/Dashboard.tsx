import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Coins, Clock, Trophy, Gift, Star, Target, Loader2, Plus, Pencil } from "lucide-react";
import ActiveSession from "@/components/customer/ActiveSession";
import StreakBanner from "@/components/customer/StreakBanner";
import QuickActions from "@/components/customer/QuickActions";
import { BuyCoinsDialog } from "@/components/customer/BuyCoinsDialog";
import { EditProfileDialog } from "@/components/customer/EditProfileDialog";
import { ProfileAvatar } from "@/components/shared/ProfileAvatar";
import { useStreak } from "@/hooks/useStreak";
import type { Profile } from "@/services";

const tierColors = {
  bronze: "text-orange-400",
  silver: "text-gray-400",
  gold: "text-yellow-400",
  diamond: "text-cyan-400",
};

const tierXP = {
  bronze: { min: 0, max: 500 },
  silver: { min: 500, max: 1500 },
  gold: { min: 1500, max: 3500 },
  diamond: { min: 3500, max: 10000 },
};

type Tier = keyof typeof tierXP;
type DashboardProfile = Profile & {
  total_xp?: number;
  total_playtime_minutes?: number;
};

const missions = [
  { name: "Play 30 mins today", reward: 50, progress: 15, target: 30, unit: "min" },
  { name: "Play 1 hour today", reward: 100, progress: 15, target: 60, unit: "min" },
  { name: "Redeem any reward", reward: 25, progress: 0, target: 1, unit: "" },
];

const Dashboard = () => {
  const { profile, isLoadingProfile } = useOutletContext<{
    profile: DashboardProfile | null;
    isLoadingProfile?: boolean;
  }>();
  const { currentStreak, longestStreak, freezeTokens } = useStreak();
  const [buyCoinsOpen, setBuyCoinsOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [localDisplayName, setLocalDisplayName] = useState<string | null>(null);
  const [localAvatar, setLocalAvatar] = useState<string | null>(null);

  const displayName = localDisplayName ?? profile?.display_name ?? profile?.username ?? "Player";
  const avatar = localAvatar ?? profile?.avatar_url ?? null;

  const isLoading = isLoadingProfile || !profile;
  const tier = (profile?.tier ?? "bronze") as Tier;
  const totalXP = profile?.total_xp || 0;
  const currentTierRange = tierXP[tier] || tierXP.bronze;
  const xpProgress = ((totalXP - currentTierRange.min) / (currentTierRange.max - currentTierRange.min)) * 100;
  const xpToNext = currentTierRange.max - totalXP;

  // Loading State
  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        {/* Skeleton Player HUD Header */}
        <div className="flex flex-col lg:flex-row gap-6">
          <Card className="flex-1 glass-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Skeleton className="w-16 h-16 rounded-2xl" />
                <div className="flex-1 space-y-3">
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="glass-card border-border">
            <CardContent className="p-6 flex items-center gap-4">
              <Skeleton className="w-14 h-14 rounded-2xl" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-16" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="glass-card border-border">
              <CardContent className="p-6 flex items-center justify-center h-32">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </CardContent>
            </Card>
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
          </div>
          <div className="space-y-6">
            <Skeleton className="h-32" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Player HUD Header */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Profile Card */}
        <Card className="flex-1 glass-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="relative group">
                <ProfileAvatar
                  avatar={avatar}
                  name={displayName}
                  className="w-16 h-16 rounded-2xl bg-primary/10 text-2xl"
                />
                <button
                  onClick={() => setEditProfileOpen(true)}
                  className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-primary flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Edit profile"
                >
                  <Pencil className="w-3 h-3 text-white" />
                </button>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold">{displayName}</h2>
                  <Badge className={`${tierColors[tier as keyof typeof tierColors]} bg-transparent border`}>
                    {tier.charAt(0).toUpperCase() + tier.slice(1)}
                  </Badge>
                  <button
                    onClick={() => setEditProfileOpen(true)}
                    className="ml-auto text-muted-foreground hover:text-primary transition-colors"
                    title="Edit profile"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="mt-2 space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">XP Progress</span>
                    <span className="text-primary font-medium">{xpToNext} XP to next tier</span>
                  </div>
                  <div className="relative">
                    <Progress value={xpProgress} className="h-3 bg-muted" />
                    <div className="absolute inset-0 progress-glow rounded-full" style={{ width: `${xpProgress}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Coin Balance */}
        <Card className="glass-card border-border neon-glow">
          <CardContent className="p-6">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center">
                <Coins className="w-7 h-7 text-primary animate-coin-spin" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Coin Balance</div>
                <div className="text-3xl font-black text-primary counter-animate">
                  {profile?.coin_balance || 0}
                </div>
              </div>
            </div>
            <Button
              onClick={() => setBuyCoinsOpen(true)}
              className="w-full neon-glow"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              Buy Coins
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Session Widget */}
          <ActiveSession session={null} />

          {/* Quick Actions */}
          <QuickActions />

          {/* Daily Missions */}
          <Card className="glass-card border-border">
            <CardContent className="p-4 sm:p-6 space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-lg">Daily Missions</h3>
              </div>
              {missions.map((mission, index) => (
                <div
                  key={index}
                  className="p-3 sm:p-4 rounded-xl bg-white dark:bg-red-950/30 border border-red-500/40 dark:border-border hover-lift transition-all"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm sm:text-base">{mission.name}</span>
                    <div className="flex items-center gap-1 text-primary">
                      <Coins className="w-4 h-4" />
                      <span className="font-bold text-sm">+{mission.reward}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs sm:text-sm text-muted-foreground">
                      <span>
                        {mission.progress}/{mission.target} {mission.unit}
                      </span>
                      <span>{Math.round((mission.progress / mission.target) * 100)}%</span>
                    </div>
                    <Progress
                      value={(mission.progress / mission.target) * 100}
                      className="h-2"
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">
          {/* Streak Banner */}
          <StreakBanner
            currentStreak={currentStreak}
            longestStreak={longestStreak}
            freezeTokens={freezeTokens}
          />

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <Card className="glass-card border-border">
              <CardContent className="p-3 sm:p-4 text-center">
                <Clock className="w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-1 sm:mb-2 text-muted-foreground" />
                <div className="text-lg sm:text-xl font-bold">{profile?.total_playtime_minutes || 0}</div>
                <div className="text-xs sm:text-xs text-muted-foreground">Minutes</div>
              </CardContent>
            </Card>
            <Card className="glass-card border-border">
              <CardContent className="p-3 sm:p-4 text-center">
                <Gift className="w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-1 sm:mb-2 text-muted-foreground" />
                <div className="text-lg sm:text-xl font-bold">0</div>
                <div className="text-xs sm:text-xs text-muted-foreground">Rewards</div>
              </CardContent>
            </Card>
            <Card className="glass-card border-border">
              <CardContent className="p-3 sm:p-4 text-center">
                <Trophy className="w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-1 sm:mb-2 text-muted-foreground" />
                <div className="text-lg sm:text-xl font-bold">0</div>
                <div className="text-xs sm:text-xs text-muted-foreground">Badges</div>
              </CardContent>
            </Card>
            <Card className="glass-card border-border">
              <CardContent className="p-3 sm:p-4 text-center">
                <Star className="w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-1 sm:mb-2 text-muted-foreground" />
                <div className="text-lg sm:text-xl font-bold">{totalXP}</div>
                <div className="text-xs sm:text-xs text-muted-foreground">Total XP</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <BuyCoinsDialog open={buyCoinsOpen} onOpenChange={setBuyCoinsOpen} />

      {profile && (
        <EditProfileDialog
          open={editProfileOpen}
          onOpenChange={setEditProfileOpen}
          userId={profile.user_id}
          currentDisplayName={profile.display_name ?? profile.username}
          currentAvatar={profile.avatar_url ?? null}
          onSaved={(name, av) => {
            setLocalDisplayName(name);
            setLocalAvatar(av);
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;
