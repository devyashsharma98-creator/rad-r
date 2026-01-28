import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Cpu, Plus, Wifi, WifiOff, Power, RefreshCw, Unplug, 
  Signal, Clock, QrCode, Zap
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const devices = [
  { id: 1, code: "DEV-001", name: "Smart Plug 1", station: "Gaming PC 1", status: "online", power: true, lastPing: "2 sec ago", signal: 95 },
  { id: 2, code: "DEV-002", name: "Smart Plug 2", station: "Gaming PC 2", status: "online", power: false, lastPing: "5 sec ago", signal: 88 },
  { id: 3, code: "DEV-003", name: "Smart Plug 3", station: "Gaming PC 3", status: "offline", power: false, lastPing: "5 min ago", signal: 0 },
  { id: 4, code: "DEV-004", name: "Smart Plug 4", station: "Gaming PC 4", status: "online", power: true, lastPing: "1 sec ago", signal: 92 },
  { id: 5, code: "DEV-005", name: "PS5 Controller 1", station: "PlayStation 1", status: "online", power: true, lastPing: "3 sec ago", signal: 85 },
  { id: 6, code: "DEV-006", name: "PS5 Controller 2", station: "PlayStation 2", status: "online", power: false, lastPing: "2 sec ago", signal: 90 },
];

const AdminDevices = () => {
  const { toast } = useToast();
  const [addDeviceOpen, setAddDeviceOpen] = useState(false);
  const [deviceCode, setDeviceCode] = useState("");
  const [selectedStation, setSelectedStation] = useState("");

  const handleTestPower = (device: typeof devices[0]) => {
    toast({
      title: "Testing power...",
      description: `${device.name} - Power ON for 2 seconds`,
    });
  };

  const handleUnpair = (device: typeof devices[0]) => {
    toast({
      title: "Device unpaired",
      description: `${device.name} has been removed`,
      variant: "destructive",
    });
  };

  const handleAddDevice = () => {
    if (!deviceCode || !selectedStation) return;
    
    toast({
      title: "Device paired!",
      description: `Device ${deviceCode} assigned to ${selectedStation}`,
    });
    setAddDeviceOpen(false);
    setDeviceCode("");
    setSelectedStation("");
  };

  const onlineCount = devices.filter(d => d.status === "online").length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Devices Management</h1>
          <p className="text-muted-foreground">Manage IoT power control devices</p>
        </div>
        <Button onClick={() => setAddDeviceOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Device
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="glass-card border-border">
          <CardContent className="p-4 text-center">
            <Cpu className="w-8 h-8 mx-auto mb-2 text-primary" />
            <div className="text-2xl font-bold">{devices.length}</div>
            <div className="text-sm text-muted-foreground">Total Devices</div>
          </CardContent>
        </Card>
        <Card className="glass-card border-border">
          <CardContent className="p-4 text-center">
            <Wifi className="w-8 h-8 mx-auto mb-2 text-green-400" />
            <div className="text-2xl font-bold">{onlineCount}</div>
            <div className="text-sm text-muted-foreground">Online</div>
          </CardContent>
        </Card>
        <Card className="glass-card border-border">
          <CardContent className="p-4 text-center">
            <WifiOff className="w-8 h-8 mx-auto mb-2 text-red-400" />
            <div className="text-2xl font-bold">{devices.length - onlineCount}</div>
            <div className="text-sm text-muted-foreground">Offline</div>
          </CardContent>
        </Card>
      </div>

      {/* Devices Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {devices.map((device) => (
          <Card
            key={device.id}
            className={cn(
              "glass-card transition-all",
              device.status === "offline" && "border-red-500/30 opacity-70"
            )}
          >
            <CardContent className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Cpu className={cn(
                    "w-5 h-5",
                    device.status === "online" ? "text-green-400" : "text-red-400"
                  )} />
                  <span className="font-semibold">{device.name}</span>
                </div>
                <Badge
                  variant="outline"
                  className={cn(
                    "uppercase text-xs",
                    device.status === "online"
                      ? "text-green-400 border-green-500/30"
                      : "text-red-400 border-red-500/30"
                  )}
                >
                  {device.status}
                </Badge>
              </div>

              {/* Info */}
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Device Code</span>
                  <span className="font-mono">{device.code}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Station</span>
                  <span>{device.station}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Power</span>
                  <Power className={cn(
                    "w-4 h-4",
                    device.power ? "text-green-400" : "text-muted-foreground"
                  )} />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Last Ping</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {device.lastPing}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Signal</span>
                  <span className="flex items-center gap-1">
                    <Signal className={cn(
                      "w-3 h-3",
                      device.signal > 80 ? "text-green-400" :
                      device.signal > 50 ? "text-yellow-400" : "text-red-400"
                    )} />
                    {device.signal}%
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleTestPower(device)}
                  disabled={device.status === "offline"}
                >
                  <Zap className="w-4 h-4 mr-1" />
                  Test
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleUnpair(device)}
                >
                  <Unplug className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add Device Dialog */}
      <Dialog open={addDeviceOpen} onOpenChange={setAddDeviceOpen}>
        <DialogContent className="glass-card">
          <DialogHeader>
            <DialogTitle>Add New Device</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-8 rounded-xl bg-secondary/30 text-center">
              <QrCode className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Scan QR code on device or enter code manually
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Device Code</label>
              <Input
                placeholder="e.g., DEV-007"
                value={deviceCode}
                onChange={(e) => setDeviceCode(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Assign to Station</label>
              <Select value={selectedStation} onValueChange={setSelectedStation}>
                <SelectTrigger>
                  <SelectValue placeholder="Select station" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="Gaming PC 5">Gaming PC 5</SelectItem>
                  <SelectItem value="Gaming PC 6">Gaming PC 6</SelectItem>
                  <SelectItem value="Xbox 1">Xbox 1</SelectItem>
                  <SelectItem value="VR Station">VR Station</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDeviceOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddDevice}>
              <Zap className="w-4 h-4 mr-2" />
              Test & Pair
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDevices;
