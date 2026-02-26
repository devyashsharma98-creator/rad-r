import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Clock, Coins, Gift, Monitor, CheckCircle, XCircle, Timer } from "lucide-react";
import { cn } from "@/lib/utils";

const sessions = [
  { id: 1, station: "Gaming PC 1", date: "Jan 28, 2024", duration: "2h 15m", coinsEarned: 135 },
  { id: 2, station: "PlayStation 5", date: "Jan 27, 2024", duration: "1h 30m", coinsEarned: 90 },
  { id: 3, station: "Gaming PC 3", date: "Jan 25, 2024", duration: "3h 00m", coinsEarned: 180 },
  { id: 4, station: "VR Station", date: "Jan 24, 2024", duration: "45m", coinsEarned: 45 },
];

const redemptions = [
  { id: 1, reward: "Coffee", date: "Jan 28, 2024", coins: 100, status: "fulfilled" },
  { id: 2, reward: "Energy Drink", date: "Jan 27, 2024", coins: 150, status: "approved" },
  { id: 3, reward: "30 Min Bonus", date: "Jan 25, 2024", coins: 300, status: "pending" },
  { id: 4, reward: "Pizza Slice", date: "Jan 24, 2024", coins: 180, status: "rejected" },
];

const statusConfig = {
  pending: { icon: Timer, color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/30" },
  approved: { icon: CheckCircle, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/30" },
  fulfilled: { icon: CheckCircle, color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/30" },
  rejected: { icon: XCircle, color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/30" },
};

const History = () => {
  const totalSessions = sessions.length;
  const totalPlaytime = sessions.reduce((acc, s) => {
    const parts = s.duration.match(/(\d+)h?\s*(\d+)?m?/);
    const hours = parseInt(parts?.[1] || "0");
    const mins = parseInt(parts?.[2] || "0");
    return acc + hours * 60 + mins;
  }, 0);
  const totalCoins = sessions.reduce((acc, s) => acc + s.coinsEarned, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">History</h1>
        <p className="text-muted-foreground">Track your gaming sessions and redemptions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-white dark:glass-card border-border">
          <CardContent className="p-4 text-center">
            <Monitor className="w-8 h-8 mx-auto mb-2 text-primary" />
            <div className="text-2xl font-bold">{totalSessions}</div>
            <div className="text-sm text-muted-foreground">Sessions</div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:glass-card border-border">
          <CardContent className="p-4 text-center">
            <Clock className="w-8 h-8 mx-auto mb-2 text-accent" />
            <div className="text-2xl font-bold">{Math.floor(totalPlaytime / 60)}h</div>
            <div className="text-sm text-muted-foreground">Playtime</div>
          </CardContent>
        </Card>
        <Card className="bg-white dark:glass-card border-border">
          <CardContent className="p-4 text-center">
            <Coins className="w-8 h-8 mx-auto mb-2 text-neon-green" />
            <div className="text-2xl font-bold">{totalCoins}</div>
            <div className="text-sm text-muted-foreground">Coins Earned</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="sessions">
        <TabsList className="bg-red-950/50">
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="redemptions">Redemptions</TabsTrigger>
        </TabsList>

        {/* Sessions */}
        <TabsContent value="sessions" className="mt-6">
          <Card className="bg-white dark:glass-card">
            <CardHeader>
              <CardTitle>Gaming Sessions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-red-950/30 border border-red-500/30 dark:border-transparent hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Monitor className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{session.station}</div>
                    <div className="text-sm text-muted-foreground">{session.date}</div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{session.duration}</span>
                    </div>
                    <div className="flex items-center gap-1 text-primary">
                      <Coins className="w-4 h-4" />
                      <span className="font-bold">+{session.coinsEarned}</span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Redemptions */}
        <TabsContent value="redemptions" className="mt-6">
          <Card className="bg-white dark:glass-card">
            <CardHeader>
              <CardTitle>Redemption History</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {redemptions.map((redemption) => {
                const status = statusConfig[redemption.status as keyof typeof statusConfig];
                return (
                  <div
                    key={redemption.id}
                    className="flex items-center gap-4 p-4 rounded-xl bg-white dark:bg-red-950/30 border border-red-500/30 dark:border-transparent hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                      <Gift className="w-5 h-5 text-accent" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{redemption.reward}</div>
                      <div className="text-sm text-muted-foreground">{redemption.date}</div>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Coins className="w-4 h-4" />
                      <span>-{redemption.coins}</span>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn(
                        "capitalize",
                        status.color,
                        status.border
                      )}
                    >
                      <status.icon className="w-3 h-3 mr-1" />
                      {redemption.status}
                    </Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default History;
