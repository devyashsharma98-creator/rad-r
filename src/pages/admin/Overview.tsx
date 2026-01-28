import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Monitor, DollarSign, Receipt, Gift, TrendingUp, Users, Zap, Clock } from "lucide-react";

const kpis = [
  { label: "Active Stations", value: "5/12", icon: Monitor, color: "text-green-400", change: "+2" },
  { label: "Today's Revenue", value: "₹12,450", icon: DollarSign, color: "text-primary", change: "+18%" },
  { label: "Pending Payments", value: "₹2,800", icon: Receipt, color: "text-yellow-400", change: "3 bills" },
  { label: "Pending Redemptions", value: "8", icon: Gift, color: "text-accent", change: "4 urgent" },
];

const recentActivity = [
  { type: "session_start", user: "ProGamer420", station: "PC 1", time: "2 min ago" },
  { type: "redemption", user: "NightOwl", item: "Coffee", time: "5 min ago" },
  { type: "payment", user: "SpeedRunner", amount: "₹450", time: "12 min ago" },
  { type: "session_end", user: "CasualKing", station: "PS5 2", time: "15 min ago" },
  { type: "signup", user: "NewPlayer123", bonus: "50 coins", time: "20 min ago" },
];

const AdminOverview = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Control Room</h1>
        <p className="text-muted-foreground">Real-time overview of your gaming cafe</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, index) => (
          <Card key={index} className="glass-card border-border hover-lift">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-secondary flex items-center justify-center`}>
                  <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
                </div>
                <span className="text-xs text-green-400 bg-green-500/10 px-2 py-1 rounded-full">
                  {kpi.change}
                </span>
              </div>
              <div className="text-2xl font-bold">{kpi.value}</div>
              <div className="text-sm text-muted-foreground">{kpi.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Revenue Chart Placeholder */}
        <Card className="glass-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Revenue Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p>Revenue chart coming soon</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Station Usage Placeholder */}
        <Card className="glass-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="w-5 h-5 text-accent" />
              Station Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Monitor className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p>Usage chart coming soon</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="glass-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentActivity.map((activity, index) => (
            <div
              key={index}
              className="flex items-center gap-4 p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                {activity.type === "session_start" && <Monitor className="w-4 h-4 text-green-400" />}
                {activity.type === "session_end" && <Monitor className="w-4 h-4 text-red-400" />}
                {activity.type === "redemption" && <Gift className="w-4 h-4 text-accent" />}
                {activity.type === "payment" && <DollarSign className="w-4 h-4 text-primary" />}
                {activity.type === "signup" && <Users className="w-4 h-4 text-neon-purple" />}
              </div>
              <div className="flex-1">
                <span className="font-medium">{activity.user}</span>
                {activity.type === "session_start" && (
                  <span className="text-muted-foreground"> started session on {activity.station}</span>
                )}
                {activity.type === "session_end" && (
                  <span className="text-muted-foreground"> ended session on {activity.station}</span>
                )}
                {activity.type === "redemption" && (
                  <span className="text-muted-foreground"> redeemed {activity.item}</span>
                )}
                {activity.type === "payment" && (
                  <span className="text-muted-foreground"> paid {activity.amount}</span>
                )}
                {activity.type === "signup" && (
                  <span className="text-muted-foreground"> joined (+{activity.bonus})</span>
                )}
              </div>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {activity.time}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOverview;
