import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { 
  Monitor, Power, Play, Pause, StopCircle, ArrowRightLeft, 
  User, Clock, DollarSign, Wifi, WifiOff, AlertTriangle, Zap, Loader2, Search, RefreshCw
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface Station {
  id: string;
  name: string;
  station_number: number;
  station_type: string;
  status: "online" | "offline" | "maintenance";
  current_session_id: string | null;
  hourly_rate: number;
  device_id: string | null;
}

interface Session {
  id: string;
  user_id: string;
  station_id: string;
  started_at: string;
  status: "running" | "paused" | "completed";
  paused_at: string | null;
  ended_at: string | null;
  bill_amount: number;
  coins_earned: number;
}

interface Profile {
  id: string;
  user_id: string;
  username: string | null;
  display_name: string | null;
  coin_balance: number;
}

const AdminStations = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stations, setStations] = useState<Station[]>([]);
  const [sessions, setSessions] = useState<Record<string, Session>>({});
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [actionDialog, setActionDialog] = useState<{ type: string; station: Station } | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [countdownInterval, setCountdownInterval] = useState<NodeJS.Timeout | null>(null);

  const fetchData = async () => {
    // Fetch stations
    const { data: stationsData } = await supabase
      .from("stations")
      .select("*")
      .order("station_type")
      .order("station_number");

    // Fetch active sessions
    const { data: sessionsData } = await supabase
      .from("sessions")
      .select("*")
      .in("status", ["running", "paused"]);

    // Fetch all user profiles for customer selection
    const { data: profilesData } = await supabase
      .from("profiles")
      .select("*")
      .order("display_name");

    if (stationsData) setStations(stationsData);
    if (sessionsData) {
      const sessionsMap: Record<string, Session> = {};
      sessionsData.forEach(s => {
        sessionsMap[s.station_id] = s;
      });
      setSessions(sessionsMap);
    }
    if (profilesData) setProfiles(profilesData);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();

    // Realtime subscriptions
    const stationsChannel = supabase
      .channel("admin-stations")
      .on("postgres_changes", { event: "*", schema: "public", table: "stations" }, fetchData)
      .on("postgres_changes", { event: "*", schema: "public", table: "sessions" }, fetchData)
      .subscribe();

    return () => {
      supabase.removeChannel(stationsChannel);
    };
  }, []);

  const getSessionDuration = (startedAt: string, pausedAt: string | null) => {
    const start = new Date(startedAt);
    const now = pausedAt ? new Date(pausedAt) : new Date();
    const diffMs = now.getTime() - start.getTime();
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return { hours, mins, totalMins: hours * 60 + mins };
  };

  const calculateBill = (startedAt: string, hourlyRate: number) => {
    const { totalMins } = getSessionDuration(startedAt, null);
    return Math.round((totalMins / 60) * hourlyRate);
  };

  const handleStartSession = async () => {
    if (!actionDialog || !selectedUserId) return;
    
    try {
      // Create new session
      const { data: session, error: sessionError } = await supabase
        .from("sessions")
        .insert({
          user_id: selectedUserId,
          station_id: actionDialog.station.id,
          status: "running",
          started_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (sessionError) throw sessionError;

      // Update station with current session
      const { error: stationError } = await supabase
        .from("stations")
        .update({ 
          current_session_id: session.id,
          status: "online"
        })
        .eq("id", actionDialog.station.id);

      if (stationError) throw stationError;

      toast({
        title: "Session started! 🎮",
        description: `${actionDialog.station.name} ${actionDialog.station.station_number} - Power ON`,
      });

      setActionDialog(null);
      setSelectedUserId("");
      fetchData();
    } catch (error: any) {
      toast({
        title: "Failed to start session",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handlePauseSession = async (station: Station) => {
    const session = sessions[station.id];
    if (!session) return;

    try {
      const newStatus = session.status === "paused" ? "running" : "paused";
      await supabase
        .from("sessions")
        .update({ 
          status: newStatus,
          paused_at: newStatus === "paused" ? new Date().toISOString() : null 
        })
        .eq("id", session.id);

      toast({
        title: newStatus === "paused" ? "Session paused" : "Session resumed",
      });
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const confirmEndSession = () => {
    if (!actionDialog) return;
    
    let count = 10;
    setCountdown(count);
    
    const interval = setInterval(() => {
      count--;
      setCountdown(count);
      
      if (count === 0) {
        clearInterval(interval);
        completeEndSession();
      }
    }, 1000);
    
    setCountdownInterval(interval);
  };

  const completeEndSession = async () => {
    if (!actionDialog) return;
    const session = sessions[actionDialog.station.id];
    if (!session) return;

    try {
      const billAmount = calculateBill(session.started_at, actionDialog.station.hourly_rate);
      const coinsEarned = Math.floor(getSessionDuration(session.started_at, null).totalMins);

      // End the session
      await supabase
        .from("sessions")
        .update({
          status: "completed",
          ended_at: new Date().toISOString(),
          bill_amount: billAmount,
          coins_earned: coinsEarned,
        })
        .eq("id", session.id);

      // Clear station's current session
      await supabase
        .from("stations")
        .update({ current_session_id: null })
        .eq("id", actionDialog.station.id);

      // Create pending bill
      await supabase
        .from("bills")
        .insert({
          user_id: session.user_id,
          session_id: session.id,
          amount: billAmount,
          status: "pending",
        });

      // Add coins to user
      const { data: profile } = await supabase
        .from("profiles")
        .select("coin_balance")
        .eq("user_id", session.user_id)
        .single();

      if (profile) {
        await supabase
          .from("profiles")
          .update({ coin_balance: (profile.coin_balance || 0) + coinsEarned })
          .eq("user_id", session.user_id);

        // Log transaction
        await supabase
          .from("transactions")
          .insert({
            user_id: session.user_id,
            type: "earn",
            amount: coinsEarned,
            balance_after: (profile.coin_balance || 0) + coinsEarned,
            reference_type: "session",
            reference_id: session.id,
            description: `Earned from gaming session`,
          });
      }

      toast({
        title: "Session ended",
        description: `Bill: ₹${billAmount} | Coins earned: ${coinsEarned}`,
      });

      setCountdown(null);
      setActionDialog(null);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Error ending session",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const cancelEndSession = () => {
    if (countdownInterval) {
      clearInterval(countdownInterval);
      setCountdownInterval(null);
    }
    setCountdown(null);
    setActionDialog(null);
  };

  const filteredProfiles = profiles.filter(p => 
    (p.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.username?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const onlineCount = stations.filter(s => s.status === "online").length;
  const runningCount = Object.values(sessions).filter(s => s.status === "running").length;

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
          <h1 className="text-3xl font-bold">Station Manager</h1>
          <p className="text-muted-foreground">Control gaming stations and sessions in real-time</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchData}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
            {onlineCount} Online
          </Badge>
          <Badge className="bg-cyan-500/20 text-cyan-400 border-cyan-500/30">
            {runningCount} Running
          </Badge>
        </div>
      </div>

      {/* Stations Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {stations.map((station) => {
          const session = sessions[station.id];
          const isActive = !!session;
          const isRunning = session?.status === "running";
          const isPaused = session?.status === "paused";
          const isOnline = station.status === "online";

          let duration = { hours: 0, mins: 0, totalMins: 0 };
          let billEstimate = 0;
          if (session) {
            duration = getSessionDuration(session.started_at, session.paused_at);
            billEstimate = calculateBill(session.started_at, station.hourly_rate);
          }

          const isOvertime = duration.totalMins > 180; // 3 hours

          return (
            <Card
              key={station.id}
              className={cn(
                "glass-card transition-all",
                isOvertime && "border-red-500/50",
                !isOnline && "opacity-60"
              )}
            >
              <CardContent className="p-4">
                {/* Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Monitor className={cn(
                      "w-5 h-5",
                      isOnline ? "text-green-400" : "text-red-400"
                    )} />
                    <span className="font-semibold">
                      {station.station_type} {station.station_number}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {isOnline ? (
                      <Wifi className="w-4 h-4 text-green-400" />
                    ) : (
                      <WifiOff className="w-4 h-4 text-red-400" />
                    )}
                    <Power className={cn(
                      "w-4 h-4",
                      isActive ? "text-green-400" : "text-muted-foreground"
                    )} />
                  </div>
                </div>

                {/* Status Badge */}
                <Badge
                  variant="outline"
                  className={cn(
                    "mb-3 uppercase text-xs",
                    isOvertime && "bg-red-500/20 text-red-400 border-red-500/30 animate-pulse",
                    isRunning && !isOvertime && "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
                    isPaused && "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
                    !isActive && "bg-muted text-muted-foreground"
                  )}
                >
                  {isOvertime ? "OVERTIME" : isRunning ? "RUNNING" : isPaused ? "PAUSED" : "IDLE"}
                </Badge>

                {/* Session Info */}
                {isActive ? (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <span className="truncate">Session Active</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className={cn(isOvertime && "text-red-400")}>
                        {duration.hours}h {duration.mins}m
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-primary">
                      <DollarSign className="w-4 h-4" />
                      <span className="font-semibold">₹{billEstimate}</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground py-4 text-center">
                    Available
                  </div>
                )}

                {/* Quick Actions */}
                <div className="flex gap-2 mt-4">
                  {!isActive && isOnline && (
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => setActionDialog({ type: "start", station })}
                    >
                      <Play className="w-4 h-4 mr-1" />
                      Start
                    </Button>
                  )}
                  {isActive && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handlePauseSession(station)}
                      >
                        {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className={cn("flex-1", isOvertime && "animate-pulse")}
                        onClick={() => setActionDialog({ type: "end", station })}
                      >
                        <StopCircle className="w-4 h-4 mr-1" />
                        End
                      </Button>
                    </>
                  )}
                  {!isOnline && (
                    <Button size="sm" variant="outline" className="flex-1" disabled>
                      Device Offline
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Start Session Dialog */}
      <Dialog open={actionDialog?.type === "start"} onOpenChange={() => setActionDialog(null)}>
        <DialogContent className="glass-card">
          <DialogHeader>
            <DialogTitle>Start Session</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-secondary/30">
              <div className="font-medium">
                {actionDialog?.station.station_type} {actionDialog?.station.station_number}
              </div>
              <div className="text-sm text-muted-foreground">
                Rate: ₹{actionDialog?.station.hourly_rate}/hour
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Search customer</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
              <SelectTrigger>
                <SelectValue placeholder="Select customer" />
              </SelectTrigger>
              <SelectContent className="bg-popover max-h-[200px]">
                {filteredProfiles.map((profile) => (
                  <SelectItem key={profile.user_id} value={profile.user_id}>
                    {profile.display_name || profile.username || "Unknown User"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog(null)}>Cancel</Button>
            <Button onClick={handleStartSession} disabled={!selectedUserId}>
              <Zap className="w-4 h-4 mr-2" />
              Start Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* End Session Dialog with Countdown */}
      <Dialog open={actionDialog?.type === "end"} onOpenChange={cancelEndSession}>
        <DialogContent className="glass-card">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              End Session
            </DialogTitle>
          </DialogHeader>
          
          {countdown === null ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20">
                <div className="font-medium text-destructive">⚠️ Warning</div>
                <div className="text-sm text-muted-foreground mt-1">
                  Session will end in 10 seconds. Customer should save their game!
                </div>
              </div>
              <div className="p-4 rounded-xl bg-secondary/30 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Station</span>
                  <span className="font-medium">
                    {actionDialog?.station.station_type} {actionDialog?.station.station_number}
                  </span>
                </div>
                {actionDialog && sessions[actionDialog.station.id] && (
                  <>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Duration</span>
                      <span className="font-medium">
                        {getSessionDuration(sessions[actionDialog.station.id].started_at, null).hours}h{" "}
                        {getSessionDuration(sessions[actionDialog.station.id].started_at, null).mins}m
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Bill Amount</span>
                      <span className="font-bold text-primary">
                        ₹{calculateBill(sessions[actionDialog.station.id].started_at, actionDialog.station.hourly_rate)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Coins Earned</span>
                      <span className="font-bold text-accent">
                        +{Math.floor(getSessionDuration(sessions[actionDialog.station.id].started_at, null).totalMins)} coins
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="py-8 text-center">
              <div className="text-6xl font-black text-destructive mb-4">{countdown}</div>
              <div className="text-muted-foreground">Ending session...</div>
              <div className="text-sm text-muted-foreground mt-2">Power will be turned OFF</div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={cancelEndSession}>
              Cancel
            </Button>
            {countdown === null && (
              <Button variant="destructive" onClick={confirmEndSession}>
                <StopCircle className="w-4 h-4 mr-2" />
                End Session
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminStations;
