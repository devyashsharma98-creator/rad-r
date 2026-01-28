import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { 
  Users, Search, Coins, Clock, Trophy, Gift, Plus, Minus, 
  Ban, Eye, Crown, Star, Medal
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const users = [
  { id: 1, name: "ProGamer420", email: "pro@gamer.com", tier: "gold", coins: 2450, playtime: 1840, redemptions: 12, status: "active" },
  { id: 2, name: "NightOwl", email: "night@owl.com", tier: "diamond", coins: 5180, playtime: 3650, redemptions: 28, status: "active" },
  { id: 3, name: "SpeedRunner", email: "speed@runner.com", tier: "silver", coins: 950, playtime: 720, redemptions: 5, status: "active" },
  { id: 4, name: "CasualKing", email: "casual@king.com", tier: "bronze", coins: 280, playtime: 180, redemptions: 2, status: "active" },
  { id: 5, name: "BannedUser", email: "banned@user.com", tier: "bronze", coins: 0, playtime: 45, redemptions: 0, status: "banned" },
];

const tierIcons = {
  bronze: Medal,
  silver: Star,
  gold: Trophy,
  diamond: Crown,
};

const tierColors = {
  bronze: "text-orange-400",
  silver: "text-gray-400",
  gold: "text-yellow-400",
  diamond: "text-cyan-400",
};

const AdminUsers = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<typeof users[0] | null>(null);
  const [coinAdjustment, setCoinAdjustment] = useState({ amount: 0, reason: "" });

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdjustCoins = (type: "add" | "subtract") => {
    if (!selectedUser || !coinAdjustment.amount) return;
    
    const newBalance = type === "add" 
      ? selectedUser.coins + coinAdjustment.amount
      : Math.max(0, selectedUser.coins - coinAdjustment.amount);
    
    toast({
      title: `Coins ${type === "add" ? "added" : "removed"}`,
      description: `${selectedUser.name}'s balance: ${newBalance} coins`,
    });
    
    setSelectedUser(null);
    setCoinAdjustment({ amount: 0, reason: "" });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">User Management</h1>
          <p className="text-muted-foreground">Manage registered customers</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Users className="w-4 h-4 text-muted-foreground" />
          <span className="text-muted-foreground">{users.length} total users</span>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by name or email..."
          className="pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Users List */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle>Registered Users</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {filteredUsers.map((user) => {
            const TierIcon = tierIcons[user.tier as keyof typeof tierIcons];
            return (
              <div
                key={user.id}
                className={cn(
                  "flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-secondary/30",
                  user.status === "banned" && "opacity-50"
                )}
              >
                {/* Avatar & Info */}
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-xl">
                    🎮
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{user.name}</span>
                      <TierIcon className={cn("w-4 h-4", tierColors[user.tier as keyof typeof tierColors])} />
                      {user.status === "banned" && (
                        <Badge variant="destructive" className="text-xs">Banned</Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground">{user.email}</div>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex gap-6 text-sm">
                  <div className="flex items-center gap-1">
                    <Coins className="w-4 h-4 text-primary" />
                    <span className="font-semibold">{user.coins}</span>
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>{Math.floor(user.playtime / 60)}h</span>
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Gift className="w-4 h-4" />
                    <span>{user.redemptions}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedUser(user)}
                  >
                    <Coins className="w-4 h-4 mr-1" />
                    Adjust
                  </Button>
                  <Button size="sm" variant="ghost">
                    <Eye className="w-4 h-4" />
                  </Button>
                  {user.status !== "banned" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => toast({ title: "User banned" })}
                    >
                      <Ban className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Coin Adjustment Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="glass-card">
          <DialogHeader>
            <DialogTitle>Adjust Coins - {selectedUser?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-secondary/30 text-center">
              <div className="text-sm text-muted-foreground">Current Balance</div>
              <div className="text-3xl font-bold text-primary">{selectedUser?.coins}</div>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Amount</label>
              <Input
                type="number"
                placeholder="Enter amount"
                value={coinAdjustment.amount || ""}
                onChange={(e) => setCoinAdjustment({ ...coinAdjustment, amount: parseInt(e.target.value) || 0 })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Reason</label>
              <Input
                placeholder="Enter reason for adjustment"
                value={coinAdjustment.reason}
                onChange={(e) => setCoinAdjustment({ ...coinAdjustment, reason: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              className="text-red-400"
              onClick={() => handleAdjustCoins("subtract")}
            >
              <Minus className="w-4 h-4 mr-1" />
              Remove
            </Button>
            <Button onClick={() => handleAdjustCoins("add")}>
              <Plus className="w-4 h-4 mr-1" />
              Add Coins
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUsers;
