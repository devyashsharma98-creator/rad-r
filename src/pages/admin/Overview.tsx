import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Monitor, DollarSign, Receipt, Gift, TrendingUp, Users, Zap, Clock,
  AlertTriangle, CheckCircle, Play, Pause, ArrowRight, Loader2, CalendarPlus, Coins, X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  getAllStations,
  subscribeToSessions,
  getPendingRedemptions,
  getPendingBills,
  getTodayRevenue,
  getAllProfiles,
  type Station,
  type Session,
  type Redemption,
  type Bill,
  type Profile
} from "@/services";

type Booking = {
  id: string;
  user_id: string;
  station_type: string;
  player_count: number;
  booking_date: string;
  start_time: string;
  status: string;
  created_at: string;
  profiles?: {
    display_name?: string;
    username?: string;
  };
};

type CoinPurchase = {
  id: string;
  user_id: string;
  amount: number;
  coins_to_add: number;
  payment_method: string;
  status: string;
  created_at: string;
  profiles?: {
    display_name?: string;
    username?: string;
  };
};

const AdminOverview = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stations, setStations] = useState<Station[]>([]);
  const [activeSessions, setActiveSessions] = useState<Session[]>([]);
  const [pendingRedemptions, setPendingRedemptions] = useState<Redemption[]>([]);
  const [pendingBills, setPendingBills] = useState<Bill[]>([]);
  const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>([]);
  const [pendingPurchases, setPendingPurchases] = useState<CoinPurchase[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [todayRevenue, setTodayRevenue] = useState(0);
  const [approvingPurchase, setApprovingPurchase] = useState<string | null>(null);

  // Mock chart data - in production, this would come from aggregated DB queries
  const revenueData = [
    { day: "Mon", revenue: 8500 },
    { day: "Tue", revenue: 10200 },
    { day: "Wed", revenue: 9800 },
    { day: "Thu", revenue: 12400 },
    { day: "Fri", revenue: 15600 },
    { day: "Sat", revenue: 18200 },
    { day: "Sun", revenue: 14500 },
  ];

  const usageData = [
    { hour: "10am", pc: 4, ps: 2 },
    { hour: "12pm", pc: 6, ps: 3 },
    { hour: "2pm", pc: 8, ps: 4 },
    { hour: "4pm", pc: 10, ps: 5 },
    { hour: "6pm", pc: 12, ps: 6 },
    { hour: "8pm", pc: 11, ps: 5 },
    { hour: "10pm", pc: 8, ps: 4 },
  ];

  const fetchUpcomingBookings = async () => {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from("bookings")
      .select(`
        *,
        profiles (
          display_name,
          username
        )
      `)
      .gte("booking_date", today)
      .eq("status", "pending")
      .order("booking_date", { ascending: true })
      .order("start_time", { ascending: true })
      .limit(10);

    if (error) {
      console.error("Error fetching bookings:", error);
      return [];
    }
    return data || [];
  };

  const fetchPendingPurchases = async () => {
    const { data, error } = await supabase
      .from("coin_purchases")
      .select(`
        *,
        profiles (
          display_name,
          username
        )
      `)
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .limit(10);

    if (error) {
      console.error("Error fetching coin purchases:", error);
      return [];
    }
    return data || [];
  };

  const handleApprovePurchase = async (purchaseId: string) => {
    setApprovingPurchase(purchaseId);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase.rpc("approve_coin_purchase", {
        purchase_id: purchaseId,
        approver_id: user.id,
      });

      if (error) throw error;

      toast({
        title: "Purchase Approved! 🎉",
        description: "Coins have been added to user's account.",
      });

      // Refresh data
      fetchData();
    } catch (error) {
      console.error("Error approving purchase:", error);
      toast({
        title: "Approval Failed",
        description: "Failed to approve purchase. Please try again.",
        variant: "destructive",
      });
    } finally {
      setApprovingPurchase(null);
    }
  };

  const fetchData = async () => {
    try {
      const [
        stationsData,
        redemptionsData,
        billsData,
        revenue,
        profilesData,
        bookingsData,
        purchasesData
      ] = await Promise.all([
        getAllStations(true),
        getPendingRedemptions(5),
        getPendingBills(),
        getTodayRevenue(),
        getAllProfiles(),
        fetchUpcomingBookings(),
        fetchPendingPurchases()
      ]);

      setStations(stationsData);
      setPendingRedemptions(redemptionsData);
      setPendingBills(billsData);
      setTodayRevenue(revenue);
      setTotalUsers(profilesData.length);
      setUpcomingBookings(bookingsData);
      setPendingPurchases(purchasesData);
    } catch (error) {
      console.error("Error fetching admin overview data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Subscribe to Session updates (Service Layer)
    const unsubscribeSessions = subscribeToSessions(setActiveSessions);

    // Set up realtime subscriptions for stations
    const stationsChannel = supabase
      .channel("stations-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "stations" }, () => {
        fetchData();
      })
      .subscribe();

    // Set up realtime subscriptions for bookings
    const bookingsChannel = supabase
      .channel("bookings-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "bookings" }, () => {
        fetchData();
      })
      .subscribe();

    // Set up realtime subscriptions for coin purchases
    const purchasesChannel = supabase
      .channel("purchases-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "coin_purchases" }, () => {
        fetchData();
      })
      .subscribe();

    return () => {
      unsubscribeSessions();
      supabase.removeChannel(stationsChannel);
      supabase.removeChannel(bookingsChannel);
      supabase.removeChannel(purchasesChannel);
    };
  }, []);

  const activeStationsCount = stations.filter(s => s.current_session_id).length;
  const totalStations = stations.length;
  const pendingBillsTotal = pendingBills.reduce((sum, b) => sum + Number(b.amount), 0);

  const kpis = [
    { 
      label: "Active Stations", 
      value: `${activeStationsCount}/${totalStations || 0}`, 
      icon: Monitor, 
      color: "text-green-400",
      bg: "bg-green-500/10",
      href: "/admin/stations"
    },
    { 
      label: "Today's Revenue", 
      value: `₹${todayRevenue.toLocaleString()}`, 
      icon: DollarSign, 
      color: "text-primary",
      bg: "bg-primary/10",
      href: "/admin/billing"
    },
    { 
      label: "Pending Payments", 
      value: `₹${pendingBillsTotal.toLocaleString()}`, 
      icon: Receipt, 
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
      subtext: `${pendingBills.length} bills`,
      href: "/admin/billing"
    },
    { 
      label: "Pending Redemptions", 
      value: pendingRedemptions.length.toString(), 
      icon: Gift, 
      color: "text-accent",
      bg: "bg-accent/10",
      href: "/admin/redemptions"
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Control Room</h1>
          <p className="text-muted-foreground">Real-time overview of your gaming cafe</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Users className="w-4 h-4 text-muted-foreground" />
          <span className="text-muted-foreground">{totalUsers} registered users</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {kpis.map((kpi, index) => (
          <Link key={index} to={kpi.href}>
            <Card className="glass-card border-border hover-lift cursor-pointer group">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <div className={cn("w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center", kpi.bg)}>
                    <kpi.icon className={cn("w-5 h-5 sm:w-6 sm:h-6", kpi.color)} />
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="text-xl sm:text-2xl font-bold">{kpi.value}</div>
                <div className="text-xs sm:text-sm text-muted-foreground">{kpi.label}</div>
                {kpi.subtext && (
                  <div className="text-[10px] sm:text-xs text-muted-foreground mt-1">{kpi.subtext}</div>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Station Overview */}
      <Card className="glass-card border-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Monitor className="w-5 h-5 text-primary" />
            Live Stations
          </CardTitle>
          <Link to="/admin/stations">
            <Button variant="ghost" size="sm">
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 sm:gap-3">
            {stations.slice(0, 16).map((station) => {
              const isActive = !!station.current_session_id;
              const isOnline = station.status === "online";

              return (
                <div
                  key={station.id}
                  className={cn(
                    "p-2 sm:p-3 rounded-xl border text-center transition-all",
                    isActive
                      ? "bg-green-500/10 border-green-500/30"
                      : isOnline
                        ? "bg-red-950/30 border-border"
                        : "bg-red-500/10 border-red-500/30 opacity-60"
                  )}
                >
                  <div className="text-[10px] sm:text-xs text-muted-foreground mb-1">{station.station_type}</div>
                  <div className="font-bold text-base sm:text-lg">{station.station_number}</div>
                  <div className={cn(
                    "text-[8px] sm:text-[10px] font-medium mt-1",
                    isActive ? "text-green-400" : isOnline ? "text-muted-foreground" : "text-red-400"
                  )}>
                    {isActive ? "ACTIVE" : isOnline ? "IDLE" : "OFFLINE"}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card className="glass-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              Weekly Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[150px] sm:h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10, angle: -45, textAnchor: 'end' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} tickFormatter={(value) => `₹${value/1000}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Revenue']}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    fill="url(#revenueGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Station Usage Chart */}
        <Card className="glass-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
              <Monitor className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
              Station Usage Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[150px] sm:h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={usageData}>
                  <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10, angle: -45, textAnchor: 'end' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="pc" name="PC" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="ps" name="PlayStation" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-3 sm:gap-6 mt-3 sm:mt-4">
              <div className="flex items-center gap-2 text-xs sm:text-sm">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <span className="text-muted-foreground">PC</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm">
                <div className="w-3 h-3 rounded-full bg-accent" />
                <span className="text-muted-foreground">PlayStation</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Sessions & Pending Actions */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Active Sessions */}
        <Card className="glass-card border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
              <Play className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" />
              Active Sessions
            </CardTitle>
            <Badge variant="secondary" className="text-xs">{activeSessions.length} running</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            {activeSessions.length === 0 ? (
              <div className="text-center py-6 sm:py-8 text-muted-foreground">
                <Monitor className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No active sessions</p>
              </div>
            ) : (
              activeSessions.slice(0, 5).map((session) => {
                const startTime = new Date(session.started_at);
                const duration = Math.floor((Date.now() - startTime.getTime()) / 1000 / 60);
                const station = stations.find(s => s.id === session.station_id);

                return (
                  <div
                    key={session.id}
                    className="flex items-center gap-3 sm:gap-4 p-3 rounded-lg bg-red-950/30"
                  >
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                      <Play className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">
                        {station?.name || `Station ${station?.station_number}`}
                      </div>
                      <div className="text-xs sm:text-sm text-muted-foreground">
                        {station?.station_type}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-xs sm:text-sm text-green-400">
                        {Math.floor(duration / 60)}h {duration % 60}m
                      </div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground">running</div>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Pending Redemptions */}
        <Card className="glass-card border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-accent" />
              Pending Redemptions
            </CardTitle>
            <Link to="/admin/redemptions">
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingRedemptions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p>All caught up!</p>
              </div>
            ) : (
              pendingRedemptions.map((redemption) => (
                <div
                  key={redemption.id}
                  className="flex items-center gap-4 p-3 rounded-lg bg-red-950/30"
                >
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                    <Gift className="w-5 h-5 text-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">
                      {redemption.rewards?.name || "Unknown Reward"}
                    </div>
                    <div className="text-sm text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(redemption.created_at).toLocaleTimeString()}
                    </div>
                  </div>
                  <Badge variant="outline" className="text-yellow-400 border-yellow-400/30">
                    Pending
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Bookings */}
      <Card className="glass-card border-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CalendarPlus className="w-5 h-5 text-primary" />
            Upcoming Bookings
          </CardTitle>
          <Badge variant="secondary" className="text-xs">{upcomingBookings.length} pending</Badge>
        </CardHeader>
        <CardContent className="space-y-3">
          {upcomingBookings.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CalendarPlus className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No upcoming bookings</p>
            </div>
          ) : (
            <div className="space-y-2">
              {upcomingBookings.map((booking) => {
                const bookingDate = new Date(booking.booking_date);
                const isToday = bookingDate.toDateString() === new Date().toDateString();
                const displayName = booking.profiles?.display_name || booking.profiles?.username || "Guest";

                return (
                  <div
                    key={booking.id}
                    className="flex items-center gap-4 p-3 rounded-lg bg-red-950/30 hover:bg-red-950/40 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <CalendarPlus className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{displayName}</div>
                      <div className="text-sm text-muted-foreground">
                        {booking.station_type.toUpperCase()} • {booking.player_count} {booking.player_count === 1 ? 'player' : 'players'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">
                        {isToday ? 'Today' : bookingDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {booking.start_time}
                      </div>
                    </div>
                    <Badge variant="outline" className="text-yellow-400 border-yellow-400/30">
                      Pending
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pending Coin Purchases */}
      <Card className="glass-card border-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-primary" />
            Pending Coin Purchases
          </CardTitle>
          <Badge variant="secondary" className="text-xs">{pendingPurchases.length} pending</Badge>
        </CardHeader>
        <CardContent className="space-y-3">
          {pendingPurchases.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Coins className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No pending purchases</p>
            </div>
          ) : (
            <div className="space-y-2">
              {pendingPurchases.map((purchase) => {
                const displayName = purchase.profiles?.display_name || purchase.profiles?.username || "Guest";
                const isApproving = approvingPurchase === purchase.id;

                return (
                  <div
                    key={purchase.id}
                    className="flex items-center gap-4 p-3 rounded-lg bg-red-950/30"
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Coins className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{displayName}</div>
                      <div className="text-sm text-muted-foreground flex items-center gap-2">
                        <span className="text-primary font-bold">{purchase.coins_to_add} coins</span>
                        <span>•</span>
                        <span>₹{purchase.amount}</span>
                        <span>•</span>
                        <span className="text-xs capitalize">{purchase.payment_method}</span>
                      </div>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      {new Date(purchase.created_at).toLocaleTimeString()}
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleApprovePurchase(purchase.id)}
                      disabled={isApproving}
                      className="neon-glow"
                    >
                      {isApproving ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Approving...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Approve
                        </>
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Alerts */}
      {(pendingBills.length > 3 || pendingRedemptions.length > 5) && (
        <Card className="glass-card border-yellow-500/30 bg-yellow-500/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-yellow-400" />
              <div className="flex-1">
                <div className="font-medium">Action Required</div>
                <div className="text-sm text-muted-foreground">
                  {pendingBills.length > 3 && `${pendingBills.length} pending bills need attention. `}
                  {pendingRedemptions.length > 5 && `${pendingRedemptions.length} redemptions waiting for approval.`}
                </div>
              </div>
              <div className="flex gap-2">
                {pendingBills.length > 3 && (
                  <Link to="/admin/billing">
                    <Button size="sm" variant="outline">View Bills</Button>
                  </Link>
                )}
                {pendingRedemptions.length > 5 && (
                  <Link to="/admin/redemptions">
                    <Button size="sm" variant="outline">View Redemptions</Button>
                  </Link>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminOverview;
