import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Monitor, Power, Play, Pause, StopCircle,
  User, Clock, DollarSign, Wifi, WifiOff, AlertTriangle, Zap, Loader2, Search, RefreshCw, Cpu
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  iotService,
  startSession,
  endSession,
  calculateBill,
  getDurationMinutes,
  type DeviceState
} from "@/services";

interface Station {
  id: string;
  name: string;
  station_number: number;
  station_type: string;
  status: "online" | "offline" | "maintenance";
  current_session_id: string | null;
  hourly_rate: number;
}

interface Session {
  id: string;
  user_id: string;
  station_id: string;
  started_at: string;
  status: "running" | "paused" | "completed";
  paused_at: string | null;
}

interface Profile {
  user_id: string;
  username: string | null;
  display_name: string | null;
}

const AdminStations = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stations, setStations] = useState<Station[]>([]);
  const [sessions, setSessions] = useState<Record<string, Session>>({});
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [deviceStates, setDeviceStates] = useState<DeviceState[]>([]);

  const [actionDialog, setActionDialog] = useState<{ type: string; station: Station } | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [processing, setProcessing] = useState(false);

  // Initial Data Fetch
  const fetchData = async () => {
    try {
      const [stationsRes, sessionsRes, profilesRes] = await Promise.all([
        supabase.from("stations").select("*").order("station_type").order("station_number"),
        supabase.from("sessions").select("*").in("status", ["running", "paused"]),
        supabase.from("profiles").select("user_id, username, display_name").order("display_name")
      ]);

      if (stationsRes.data) {
        setStations(stationsRes.data);
        // Register devices in IoT service for each station
        stationsRes.data.forEach(s => iotService.registerDevice(s.id));
      }

      if (sessionsRes.data) {
        const sessionsMap: Record<string, Session> = {};
        sessionsRes.data.forEach(s => {
          sessionsMap[s.station_id] = s;
        });
        setSessions(sessionsMap);
      }

      if (profilesRes.data) setProfiles(profilesRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // Subscribe to IoT updates
    const unsubscribeIot = iotService.subscribe(setDeviceStates);

    // Subscribe to Database updates
    const channel = supabase
      .channel("admin-stations-v2")
      .on("postgres_changes", { event: "*", schema: "public", table: "stations" }, fetchData)
      .on("postgres_changes", { event: "*", schema: "public", table: "sessions" }, fetchData)
      .subscribe();

    return () => {
      unsubscribeIot();
      supabase.removeChannel(channel);
    };
  }, []);

  // Handlers
  const handleStartSession = async () => {
    if (!actionDialog || !selectedUserId) return;
    setProcessing(true);

    try {
      const station = actionDialog.station;
      const user = profiles.find(p => p.user_id === selectedUserId);
      const deviceId = deviceStates.find(d => d.stationId === station.id)?.deviceId;

      if (deviceId) {
        // 1. Send Wake-on-LAN command via IoT Service
        await iotService.sendCommand(deviceId, "POWER_ON");
      }

      // 2. Start Session in DB
      await startSession(
        station.id,
        selectedUserId,
        user?.display_name || user?.username || "Guest"
      );

      // 3. Update local state (Optimistic update happened in startSession service, but we refetch to be sure)
      toast({
        title: "Session Started",
        description: `${station.station_type} ${station.station_number} is now active.`,
      });
      setActionDialog(null);
      setSelectedUserId("");
    } catch (error: any) {
      toast({ title: "Failed to start", description: error.message, variant: "destructive" });
    } finally {
      setProcessing(false);
    }
  };

  const handleEndSession = async () => {
    if (!actionDialog) return;
    setProcessing(true);

    try {
      const station = actionDialog.station;
      const session = sessions[station.id];
      const deviceId = deviceStates.find(d => d.stationId === station.id)?.deviceId;

      if (!session) return;

      if (deviceId) {
        // 1. Send Shutdown command
        await iotService.sendCommand(deviceId, "POWER_OFF");
      }

      // 2. End Session in DB
      await endSession(session.id, station.station_type);

      toast({
        title: "Session Ended",
        description: "Bill generated and device shutting down.",
      });
      setActionDialog(null);
    } catch (error: any) {
      toast({ title: "Failed to end", description: error.message, variant: "destructive" });
    } finally {
      setProcessing(false);
    }
  };

  // Helper Calculations
  const getSessionInfo = (session: Session, rate: number) => {
    if (!session) return { time: "0h 0m", bill: 0, coins: 0 };

    // Parse the started_at string to a Date object
    const startTime = new Date(session.started_at);
    // Use getDurationMinutes with correct types
    const minutes = getDurationMinutes(startTime);
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    const { bill, coins } = calculateBill(actionDialog?.station.station_type || "PC", minutes);

    return {
      time: `${hours}h ${mins}m`,
      bill,
      coins
    };
  };

  const filteredProfiles = profiles.filter(p =>
  (p.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.username?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Station Manager</h1>
          <p className="text-muted-foreground">Real-time IoT control & Session management</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="gap-1">
            <Wifi className="w-3 h-3 text-green-400" />
            IoT Online
          </Badge>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {stations.map(station => {
          const session = sessions[station.id];
          const device = deviceStates.find(d => d.stationId === station.id);
          const isOnline = device?.status === "ONLINE" || device?.status === "POWER_ON";

          return (
            <Card key={station.id} className={cn(
              "glass-card border-l-4",
              session ? "border-l-green-500" : "border-l-muted",
              !isOnline && "opacity-70 border-l-red-500"
            )}>
              <CardContent className="p-4 pt-5">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Monitor className="w-5 h-5 text-primary" />
                      <span className="font-bold text-lg">{station.name}</span>
                    </div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">
                      {station.station_type} • ₹{station.hourly_rate}/hr
                    </div>
                  </div>
                  {device && (
                    <div className="flex flex-col items-end">
                      <div className={cn("w-2 h-2 rounded-full mb-1", isOnline ? "bg-green-500 shadow-[0_0_8px_#22c55e]" : "bg-red-500")} />
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Cpu className="w-3 h-3" />
                        {Math.round(device.temperature)}°C
                      </div>
                    </div>
                  )}
                </div>

                {session ? (
                  <div className="space-y-3">
                    <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
                      <div className="flex items-center gap-2 mb-2">
                        <User className="w-4 h-4 text-primary" />
                        <span className="font-medium text-sm">Active User</span>
                      </div>
                      <div className="text-xs text-muted-foreground flex justify-between">
                        <span>Started</span>
                        <span>{new Date(session.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                    <Button
                      variant="destructive"
                      className="w-full"
                      onClick={() => setActionDialog({ type: "end", station })}
                    >
                      <StopCircle className="w-4 h-4 mr-2" /> End Session
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    className="w-full border-dashed"
                    onClick={() => setActionDialog({ type: "start", station })}
                    disabled={!isOnline}
                  >
                    <Play className="w-4 h-4 mr-2" /> Start Session
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Start Dialog */}
      <Dialog open={actionDialog?.type === "start"} onOpenChange={() => setActionDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Start Session - {actionDialog?.station.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-2 p-3 bg-yellow-500/10 text-yellow-500 rounded-lg text-sm border border-yellow-500/20">
              <Zap className="w-4 h-4" />
              <span>This will send a Wake-on-LAN command to the device.</span>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Customer</label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search user..." className="pl-8" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              </div>
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger><SelectValue placeholder="Select from list" /></SelectTrigger>
                <SelectContent>
                  {filteredProfiles.map(p => (
                    <SelectItem key={p.user_id} value={p.user_id}>{p.display_name || p.username}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setActionDialog(null)}>Cancel</Button>
            <Button onClick={handleStartSession} disabled={!selectedUserId || processing}>
              {processing ? <Loader2 className="animate-spin w-4 h-4" /> : <Power className="w-4 h-4 mr-2" />}
              Power On & Start
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* End Dialog */}
      <Dialog open={actionDialog?.type === "end"} onOpenChange={() => setActionDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>End Session - {actionDialog?.station.name}</DialogTitle>
          </DialogHeader>
          {actionDialog?.station && sessions[actionDialog.station.id] && (() => {
            const info = getSessionInfo(sessions[actionDialog.station.id], actionDialog.station.hourly_rate);
            return (
              <div className="grid grid-cols-3 gap-2 py-4">
                <div className="text-center p-3 bg-secondary rounded-lg">
                  <Clock className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
                  <div className="font-bold">{info.time}</div>
                </div>
                <div className="text-center p-3 bg-secondary rounded-lg">
                  <DollarSign className="w-5 h-5 mx-auto mb-1 text-green-400" />
                  <div className="font-bold">₹{info.bill}</div>
                </div>
                <div className="text-center p-3 bg-secondary rounded-lg">
                  <Monitor className="w-5 h-5 mx-auto mb-1 text-red-400" />
                  <div className="text-xs font-medium">Shutdown</div>
                </div>
              </div>
            );
          })()}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setActionDialog(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleEndSession} disabled={processing}>
              {processing ? <Loader2 className="animate-spin w-4 h-4" /> : <Power className="w-4 h-4 mr-2" />}
              Stop & Power Off
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminStations;
