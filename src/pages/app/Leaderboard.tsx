import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Crown, TrendingUp, TrendingDown, Minus, Coins, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const weeklyLeaderboard = [
  { rank: 1, name: "ProGamer420", avatar: "🎮", coins: 2450, playtime: 1840, change: 0 },
  { rank: 2, name: "NightOwl", avatar: "🦉", coins: 2180, playtime: 1650, change: 2 },
  { rank: 3, name: "SpeedRunner", avatar: "⚡", coins: 1950, playtime: 1420, change: -1 },
  { rank: 4, name: "CasualKing", avatar: "👑", coins: 1720, playtime: 1280, change: 1 },
  { rank: 5, name: "RetroFan", avatar: "🕹️", coins: 1580, playtime: 1150, change: -2 },
  { rank: 6, name: "PixelMaster", avatar: "🎨", coins: 1420, playtime: 1020, change: 0 },
  { rank: 7, name: "GameWiz", avatar: "🧙", coins: 1280, playtime: 920, change: 3 },
  { rank: 8, name: "ArcadeHero", avatar: "🦸", coins: 1150, playtime: 840, change: -1 },
  { rank: 9, name: "LevelUp", avatar: "📈", coins: 980, playtime: 720, change: 0 },
  { rank: 10, name: "PlayerOne", avatar: "1️⃣", coins: 850, playtime: 620, change: -2 },
];

const hallOfFame = [
  { month: "December 2024", name: "ProGamer420", avatar: "🎮", totalCoins: 12500 },
  { month: "November 2024", name: "NightOwl", avatar: "🦉", totalCoins: 11800 },
  { month: "October 2024", name: "SpeedRunner", avatar: "⚡", totalCoins: 10200 },
];

const getRankIcon = (rank: number) => {
  if (rank === 1) return <Crown className="w-5 h-5 text-yellow-400" />;
  if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
  if (rank === 3) return <Medal className="w-5 h-5 text-orange-400" />;
  return <span className="text-muted-foreground font-bold">#{rank}</span>;
};

const getChangeIcon = (change: number) => {
  if (change > 0) return <TrendingUp className="w-4 h-4 text-green-400" />;
  if (change < 0) return <TrendingDown className="w-4 h-4 text-red-400" />;
  return <Minus className="w-4 h-4 text-muted-foreground" />;
};

const Leaderboard = () => {
  const currentUserRank = 15; // Would come from actual user data

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Leaderboard</h1>
        <p className="text-muted-foreground">Compete with other gamers for glory</p>
      </div>

      {/* Your rank */}
      <Card className="bg-white dark:glass-card border-primary/30">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-2xl">
                🎮
              </div>
              <div>
                <div className="font-semibold">Your Rank</div>
                <div className="text-sm text-muted-foreground">Keep playing to climb!</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-primary">#{currentUserRank}</div>
              <div className="text-sm text-muted-foreground">This week</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="weekly">
        <TabsList className="bg-red-950/50">
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="hall-of-fame">Hall of Fame</TabsTrigger>
        </TabsList>

        {/* Weekly Leaderboard */}
        <TabsContent value="weekly" className="mt-6">
          <Card className="bg-white dark:glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-primary" />
                This Week's Top Players
              </CardTitle>
              <p className="text-sm text-muted-foreground">Resets every Monday at midnight</p>
            </CardHeader>
            <CardContent className="space-y-2">
              {weeklyLeaderboard.map((player, index) => (
                <div
                  key={player.rank}
                  className={cn(
                    "flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl transition-all",
                    player.rank <= 3 ? "bg-primary/5 border border-primary/20 dark:bg-primary/5" : "bg-white dark:bg-red-950/30 border border-red-500/30 dark:border-red-900/30",
                    "hover:bg-red-50 dark:hover:bg-red-950/50"
                  )}
                >
                  {/* Rank */}
                  <div className="w-8 sm:w-10 flex justify-center">
                    {getRankIcon(player.rank)}
                  </div>

                  {/* Avatar */}
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-100 dark:bg-red-950 flex items-center justify-center text-base sm:text-xl">
                    {player.avatar}
                  </div>

                  {/* Name */}
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm sm:text-base truncate">{player.name}</div>
                    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {Math.floor(player.playtime / 60)}h {player.playtime % 60}m
                      </span>
                    </div>
                  </div>

                  {/* Coins */}
                  <div className="flex items-center gap-1 text-primary">
                    <Coins className="w-4 h-4" />
                    <span className="font-bold text-sm sm:text-base">{player.coins}</span>
                  </div>

                  {/* Change */}
                  <div className="flex items-center gap-1 w-10 sm:w-12 justify-end">
                    {getChangeIcon(player.change)}
                    {player.change !== 0 && (
                      <span className={cn(
                        "text-xs sm:text-sm font-medium",
                        player.change > 0 ? "text-green-400" : "text-red-400"
                      )}>
                        {Math.abs(player.change)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Hall of Fame */}
        <TabsContent value="hall-of-fame" className="mt-6">
          <Card className="bg-white dark:glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-yellow-400" />
                Hall of Fame
              </CardTitle>
              <p className="text-sm text-muted-foreground">Monthly champions</p>
            </CardHeader>
            <CardContent className="space-y-4">
              {hallOfFame.map((winner, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 p-6 rounded-xl bg-white dark:bg-gradient-to-r dark:from-primary/10 dark:via-accent/5 dark:to-transparent border border-red-500/30 dark:border-primary/20"
                >
                  <div className="w-16 h-16 rounded-xl bg-yellow-500/10 flex items-center justify-center text-3xl">
                    {winner.avatar}
                  </div>
                  <div className="flex-1">
                    <Badge variant="outline" className="mb-2 text-yellow-400 border-yellow-400/30">
                      {winner.month}
                    </Badge>
                    <div className="text-xl font-bold">{winner.name}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">{winner.totalCoins.toLocaleString()}</div>
                    <div className="text-sm text-muted-foreground">coins earned</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Leaderboard;
