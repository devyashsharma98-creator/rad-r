import { useOutletContext } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Coins, Clock, Trophy, Gift, Zap, Target, Star, Flame } from "lucide-react";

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

const missions = [
  { name: "Play 30 mins today", reward: 50, progress: 15, target: 30, unit: "min" },
  { name: "Play 1 hour today", reward: 100, progress: 15, target: 60, unit: "min" },
  { name: "Redeem any reward", reward: 25, progress: 0, target: 1, unit: "" },
];

const Dashboard = () => {
  const { profile } = useOutletContext<{ profile: any }>();

  const tier = profile?.tier || "bronze";
  const totalXP = profile?.total_xp || 0;
  const currentTierRange = tierXP[tier as keyof typeof tierXP];
  const xpProgress = ((totalXP - currentTierRange.min) / (currentTierRange.max - currentTierRange.min)) * 100;
  const xpToNext = currentTierRange.max - totalXP;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Player HUD Header */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Profile Card */}
        <Card className="flex-1 glass-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-3xl">
                🎮
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold">
                    {profile?.display_name || profile?.username || "Player"}
                  </h2>
                  <Badge className={`${tierColors[tier as keyof typeof tierColors]} bg-transparent border`}>
                    {tier.charAt(0).toUpperCase() + tier.slice(1)}
                  </Badge>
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
          <CardContent className="p-6 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center">
              <Coins className="w-7 h-7 text-primary animate-coin-spin" />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Coin Balance</div>
              <div className="text-3xl font-black text-primary counter-animate">
                {profile?.coin_balance || 0}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Session Card (placeholder - would be real-time) */}
      <Card className="glass-card border-accent/30 bg-accent/5">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="w-5 h-5 text-accent" />
              No Active Session
            </CardTitle>
            <Badge variant="outline" className="border-muted-foreground text-muted-foreground">
              IDLE
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Visit the cafe and start a gaming session to earn coins!
          </p>
        </CardContent>
      </Card>

      {/* Daily Missions */}
      <Card className="glass-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Daily Missions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {missions.map((mission, index) => (
            <div
              key={index}
              className="p-4 rounded-xl bg-secondary/30 border border-border hover-lift transition-all"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">{mission.name}</span>
                <div className="flex items-center gap-1 text-primary">
                  <Coins className="w-4 h-4" />
                  <span className="font-bold">+{mission.reward}</span>
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-sm text-muted-foreground">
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

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card border-border">
          <CardContent className="p-4 text-center">
            <Clock className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
            <div className="text-2xl font-bold">{profile?.total_playtime_minutes || 0}</div>
            <div className="text-sm text-muted-foreground">Minutes Played</div>
          </CardContent>
        </Card>
        <Card className="glass-card border-border">
          <CardContent className="p-4 text-center">
            <Gift className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
            <div className="text-2xl font-bold">0</div>
            <div className="text-sm text-muted-foreground">Rewards Claimed</div>
          </CardContent>
        </Card>
        <Card className="glass-card border-border">
          <CardContent className="p-4 text-center">
            <Trophy className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
            <div className="text-2xl font-bold">0</div>
            <div className="text-sm text-muted-foreground">Achievements</div>
          </CardContent>
        </Card>
        <Card className="glass-card border-border">
          <CardContent className="p-4 text-center">
            <Star className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
            <div className="text-2xl font-bold">{totalXP}</div>
            <div className="text-sm text-muted-foreground">Total XP</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
