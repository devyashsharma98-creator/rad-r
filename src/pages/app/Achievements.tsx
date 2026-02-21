import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Star, Clock, Gift, Users, Crown, Gamepad2, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

const achievements = [
  // Easy
  { id: 1, name: "First Timer", description: "Complete your first gaming session", icon: Gamepad2, category: "easy", xp: 10, coins: 25, progress: 1, target: 1, unlocked: true },
  { id: 2, name: "Regular", description: "Complete 10 gaming sessions", icon: Star, category: "easy", xp: 50, coins: 100, progress: 3, target: 10, unlocked: false },
  { id: 3, name: "Dedicated Gamer", description: "Play for 10 hours total", icon: Clock, category: "easy", xp: 100, coins: 200, progress: 45, target: 600, unlocked: false },
  // Weekly
  { id: 4, name: "Reward Hunter", description: "Redeem 5 rewards", icon: Gift, category: "weekly", xp: 75, coins: 150, progress: 2, target: 5, unlocked: false },
  { id: 5, name: "Social Butterfly", description: "Refer 3 friends", icon: Users, category: "weekly", xp: 150, coins: 300, progress: 0, target: 3, unlocked: false },
  // Legendary
  { id: 6, name: "Marathon Runner", description: "Play for 50 hours total", icon: Trophy, category: "legendary", xp: 500, coins: 1000, progress: 45, target: 3000, unlocked: false },
  { id: 7, name: "Centurion", description: "Complete 100 gaming sessions", icon: Crown, category: "legendary", xp: 1000, coins: 2000, progress: 3, target: 100, unlocked: false },
];

const categoryColors = {
  easy: "text-green-400 border-green-400/30",
  weekly: "text-blue-400 border-blue-400/30",
  legendary: "text-yellow-400 border-yellow-400/30",
};

const Achievements = () => {
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalXP = achievements.filter((a) => a.unlocked).reduce((sum, a) => sum + a.xp, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Badge Wall</h1>
        <p className="text-muted-foreground">Collect achievements and earn bonus rewards</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="glass-card border-border">
          <CardContent className="p-4 text-center">
            <Trophy className="w-8 h-8 mx-auto mb-2 text-primary" />
            <div className="text-2xl font-bold">{unlockedCount}/{achievements.length}</div>
            <div className="text-sm text-muted-foreground">Unlocked</div>
          </CardContent>
        </Card>
        <Card className="glass-card border-border">
          <CardContent className="p-4 text-center">
            <Star className="w-8 h-8 mx-auto mb-2 text-accent" />
            <div className="text-2xl font-bold">{totalXP}</div>
            <div className="text-sm text-muted-foreground">XP Earned</div>
          </CardContent>
        </Card>
        <Card className="glass-card border-border">
          <CardContent className="p-4 text-center">
            <Gift className="w-8 h-8 mx-auto mb-2 text-neon-green" />
            <div className="text-2xl font-bold">
              {achievements.filter((a) => a.unlocked).reduce((sum, a) => sum + a.coins, 0)}
            </div>
            <div className="text-sm text-muted-foreground">Coins Won</div>
          </CardContent>
        </Card>
      </div>

      {/* Achievements by category */}
      <Tabs defaultValue="all">
        <TabsList className="bg-red-950/50">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="easy">Easy</TabsTrigger>
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="legendary">Legendary</TabsTrigger>
        </TabsList>

        {["all", "easy", "weekly", "legendary"].map((tab) => (
          <TabsContent key={tab} value={tab} className="mt-6">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {achievements
                .filter((a) => tab === "all" || a.category === tab)
                .map((achievement) => {
                  const progressPercent = (achievement.progress / achievement.target) * 100;
                  const isAlmostDone = progressPercent >= 75 && !achievement.unlocked;

                  return (
                    <Card
                      key={achievement.id}
                      className={cn(
                        "glass-card hover-lift transition-all",
                        achievement.unlocked && "border-primary/50 bg-primary/5",
                        isAlmostDone && "border-yellow-400/50"
                      )}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          {/* Icon */}
                          <div className={cn(
                            "w-14 h-14 rounded-xl flex items-center justify-center",
                            achievement.unlocked
                              ? "bg-primary/20"
                              : "bg-muted"
                          )}>
                            {achievement.unlocked ? (
                              <achievement.icon className="w-7 h-7 text-primary" />
                            ) : (
                              <Lock className="w-6 h-6 text-muted-foreground" />
                            )}
                          </div>

                          <div className="flex-1">
                            {/* Badge */}
                            <div className="flex items-center gap-2 mb-1">
                              <Badge
                                variant="outline"
                                className={cn(
                                  "capitalize text-xs",
                                  categoryColors[achievement.category as keyof typeof categoryColors]
                                )}
                              >
                                {achievement.category}
                              </Badge>
                              {isAlmostDone && (
                                <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                                  Almost!
                                </Badge>
                              )}
                            </div>

                            {/* Title */}
                            <h3 className="font-semibold">{achievement.name}</h3>
                            <p className="text-sm text-muted-foreground mb-3">
                              {achievement.description}
                            </p>

                            {/* Progress */}
                            {!achievement.unlocked && (
                              <div className="space-y-1">
                                <div className="flex justify-between text-xs text-muted-foreground">
                                  <span>
                                    {achievement.progress}/{achievement.target}
                                  </span>
                                  <span>{Math.round(progressPercent)}%</span>
                                </div>
                                <Progress value={progressPercent} className="h-2" />
                              </div>
                            )}

                            {/* Rewards */}
                            <div className="flex gap-4 mt-3 text-sm">
                              <span className="text-accent">+{achievement.xp} XP</span>
                              <span className="text-primary">+{achievement.coins} coins</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default Achievements;
