import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Monitor, Power, Play, Pause, StopCircle, Plus, ArrowRightLeft, 
  User, Clock, DollarSign, Wifi, WifiOff, AlertTriangle, Zap
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

type StationStatus = "online" | "offline" | "maintenance";
type SessionStatus = "idle" | "running" | "paused" | "overtime";

interface Station {
  id: number;
  name: string;
  number: number;
  type: string;
  deviceStatus: StationStatus;
  sessionStatus: SessionStatus;
  currentUser?: string;
  startTime?: string;
  duration?: string;
  estimatedBill?: number;
  powerState: boolean;
}

const stations: Station[] = [
  { id: 1, name: "Gaming PC", number: 1, type: "PC", deviceStatus: "online", sessionStatus: "running", currentUser: "ProGamer420", startTime: "14:30", duration: "2h 15m", estimatedBill: 135, powerState: true },
  { id: 2, name: "Gaming PC", number: 2, type: "PC", deviceStatus: "online", sessionStatus: "idle", powerState: false },
  { id: 3, name: "Gaming PC", number: 3, type: "PC", deviceStatus: "offline", sessionStatus: "idle", powerState: false },
  { id: 4, name: "Gaming PC", number: 4, type: "PC", deviceStatus: "online", sessionStatus: "running", currentUser: "NightOwl", startTime: "15:00", duration: "1h 45m", estimatedBill: 105, powerState: true },
  { id: 5, name: "PlayStation", number: 1, type: "PS5", deviceStatus: "online", sessionStatus: "paused", currentUser: "SpeedRunner", duration: "45m", estimatedBill: 45, powerState: true },
  { id: 6, name: "PlayStation", number: 2, type: "PS5", deviceStatus: "online", sessionStatus: "idle", powerState: false },
  { id: 7, name: "Xbox", number: 1, type: "Xbox", deviceStatus: "offline", sessionStatus: "idle", powerState: false },
  { id: 8, name: "VR Station", number: 1, type: "VR", deviceStatus: "online", sessionStatus: "overtime", currentUser: "CasualKing", duration: "3h 30m", estimatedBill: 280, powerState: true },
];

const statusColors = {
  idle: "bg-muted text-muted-foreground",
  running: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  paused: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  overtime: "bg-red-500/20 text-red-400 border-red-500/30 animate-pulse",
};

const AdminStations = () => {
  const { toast } = useToast();
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [actionDialog, setActionDialog] = useState<{ type: string; station: Station } | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);

  const handleStartSession = (station: Station) => {
    setActionDialog({ type: "start", station });
  };

  const handleEndSession = (station: Station) => {
    setActionDialog({ type: "end", station });
  };

  const confirmEndSession = () => {
    if (!actionDialog) return;
    
    // Start countdown
    let count = 10;
    setCountdown(count);
    
    const interval = setInterval(() => {
      count--;
      setCountdown(count);
      
      if (count === 0) {
        clearInterval(interval);
        setCountdown(null);
        setActionDialog(null);
        toast({
          title: "Session ended",
          description: `${actionDialog.station.name} ${actionDialog.station.number} - Bill generated: ₹${actionDialog.station.estimatedBill}`,
        });
      }
    }, 1000);
  };

  const cancelEndSession = () => {
    setCountdown(null);
    setActionDialog(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Stations Grid</h1>
          <p className="text-muted-foreground">Manage gaming stations and sessions</p>
        </div>
        <div className="flex gap-2">
          <Badge className="status-online">
            {stations.filter(s => s.deviceStatus === "online").length} Online
          </Badge>
          <Badge className="status-running">
            {stations.filter(s => s.sessionStatus === "running").length} Running
          </Badge>
        </div>
      </div>

      {/* Stations Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {stations.map((station) => (
          <Card
            key={station.id}
            className={cn(
              "glass-card hover-lift cursor-pointer transition-all",
              station.sessionStatus === "overtime" && "border-red-500/50",
              station.deviceStatus === "offline" && "opacity-60"
            )}
            onClick={() => setSelectedStation(station)}
          >
            <CardContent className="p-4">
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Monitor className={cn(
                    "w-5 h-5",
                    station.deviceStatus === "online" ? "text-green-400" : "text-red-400"
                  )} />
                  <span className="font-semibold">
                    {station.name} {station.number}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {station.deviceStatus === "online" ? (
                    <Wifi className="w-4 h-4 text-green-400" />
                  ) : (
                    <WifiOff className="w-4 h-4 text-red-400" />
                  )}
                  <Power className={cn(
                    "w-4 h-4",
                    station.powerState ? "text-green-400" : "text-muted-foreground"
                  )} />
                </div>
              </div>

              {/* Status */}
              <Badge
                variant="outline"
                className={cn("mb-3 uppercase text-xs", statusColors[station.sessionStatus])}
              >
                {station.sessionStatus}
              </Badge>

              {/* Session Info */}
              {station.currentUser ? (
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span>{station.currentUser}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span>{station.duration}</span>
                  </div>
                  <div className="flex items-center gap-2 text-primary">
                    <DollarSign className="w-4 h-4" />
                    <span className="font-semibold">₹{station.estimatedBill}</span>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-muted-foreground py-4 text-center">
                  Available
                </div>
              )}

              {/* Quick Actions */}
              <div className="flex gap-2 mt-4">
                {station.sessionStatus === "idle" && station.deviceStatus === "online" && (
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartSession(station);
                    }}
                  >
                    <Play className="w-4 h-4 mr-1" />
                    Start
                  </Button>
                )}
                {station.sessionStatus === "running" && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        toast({ title: "Session paused" });
                      }}
                    >
                      <Pause className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEndSession(station);
                      }}
                    >
                      <StopCircle className="w-4 h-4 mr-1" />
                      End
                    </Button>
                  </>
                )}
                {station.sessionStatus === "overtime" && (
                  <Button
                    size="sm"
                    variant="destructive"
                    className="flex-1 animate-pulse"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEndSession(station);
                    }}
                  >
                    <AlertTriangle className="w-4 h-4 mr-1" />
                    End Now
                  </Button>
                )}
                {station.deviceStatus === "offline" && (
                  <Button size="sm" variant="outline" className="flex-1" disabled>
                    Device Offline
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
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
                {actionDialog?.station.name} {actionDialog?.station.number}
              </div>
              <div className="text-sm text-muted-foreground">Select customer to start session</div>
            </div>
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Select customer" />
              </SelectTrigger>
              <SelectContent className="bg-popover">
                <SelectItem value="progamer">ProGamer420</SelectItem>
                <SelectItem value="nightowl">NightOwl</SelectItem>
                <SelectItem value="speedrunner">SpeedRunner</SelectItem>
                <SelectItem value="walk-in">Walk-in Customer</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialog(null)}>Cancel</Button>
            <Button onClick={() => {
              setActionDialog(null);
              toast({ title: "Session started", description: "Power ON and timer started" });
            }}>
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
              <div className="p-4 rounded-xl bg-secondary/30">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Station</span>
                  <span className="font-medium">{actionDialog?.station.name} {actionDialog?.station.number}</span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-muted-foreground">Customer</span>
                  <span className="font-medium">{actionDialog?.station.currentUser}</span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-muted-foreground">Bill Amount</span>
                  <span className="font-bold text-primary">₹{actionDialog?.station.estimatedBill}</span>
                </div>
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
