import { useState, useEffect, useCallback } from "react";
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
  getAllStations,
  getAllProfiles,
  subscribeToSessions,
  type DeviceState,
  type Station,
  type Session,
  type Profile
} from "@/services";

const AdminStations = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stations, setStations] = useState<Station[]>([]);
  const [activeSessions, setActiveSessions] = useState<Session[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [deviceStates, setDeviceStates] = useState<DeviceState[]>([]);

  const [actionDialog, setActionDialog] = useState<{ type: string; station: Station } | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [processing, setProcessing] = useState(false);

  // Initial Data Fetch
  const fetchData = useCallback(async () => {
    try {
      const [stationsData, profilesData] = await Promise.all([
        getAllStations(true),
        getAllProfiles()
      ]);

      setStations(stationsData);
      setProfiles(profilesData);
      
      // Register devices in IoT service for each station
      stationsData.forEach(s => iotService.registerDevice(s.id));
    } catch (error) {
      console.error("Error fetching data:", error);
      toast({ title: "Error", description: "Failed to load admin data", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData();
    
    // Subscribe to Session updates (Service Layer)
    const unsubscribeSessions = subscribeToSessions(setActiveSessions);

    // Subscribe to IoT updates
    const unsubscribeIot = iotService.subscribe(setDeviceStates);

    // Subscribe to Database updates for stations
    const channel = supabase
      .channel("admin-stations-v2")
      .on("postgres_changes", { event: "*", schema: "public", table: "stations" }, () => fetchData())
      .subscribe();

    return () => {
      unsubscribeSessions();
      unsubscribeIot();
      supabase.removeChannel(channel);
    };
  }, [fetchData]);

  // Map sessions for easy lookup by station_id
  const sessionsMap = activeSessions.reduce((acc, s) => {
    acc[s.station_id] = s;
    return acc;
  }, {} as Record<string, Session>);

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
        await iotService.sendCommand(deviceId, "power_on");
      }

      // 2. Start Session via Service Layer
      await startSession(
        station.id,
        selectedUserId,
        user?.display_name || user?.username || "Guest"
      );

      toast({
        title: "Session Started",
        description: `${station.station_type} ${station.station_number} is now active.`,
      });
      setActionDialog(null);
      setSelectedUserId("");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to start session.";
      toast({ title: "Failed to start", description: message, variant: "destructive" });
    } finally {
      setProcessing(false);
    }
  };

  const handleEndSession = async () => {
    if (!actionDialog) return;
    setProcessing(true);

    try {
      const station = actionDialog.station;
      const session = sessionsMap[station.id];
      const deviceId = deviceStates.find(d => d.stationId === station.id)?.deviceId;

      if (!session) return;

      if (deviceId) {
        // 1. Send Shutdown command
        await iotService.sendCommand(deviceId, "power_off");
      }

      // 2. End Session via Service Layer
      await endSession(session.id, station.station_type);

      toast({
        title: "Session Ended",
        description: "Bill generated and device shutting down.",
      });
      setActionDialog(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to end session.";
      toast({ title: "Failed to end", description: message, variant: "destructive" });
    } finally {
      setProcessing(false);
    }
  };

  // Helper Calculations
  const getSessionInfo = (session: Session) => {
    if (!session) return { time: "0h 0m", bill: 0, coins: 0 };

    const startTime = new Date(session.started_at);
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
          const session = sessionsMap[station.id];
          const device = deviceStates.find(d => d.stationId === station.id);
          const isOnline = device?.status === "online" || device?.status === "power_on";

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
          {actionDialog?.station && sessionsMap[actionDialog.station.id] && (() => {
            const info = getSessionInfo(sessionsMap[actionDialog.station.id]);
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
