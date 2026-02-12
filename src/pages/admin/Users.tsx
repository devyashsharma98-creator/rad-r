import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { 
  Users, Search, Coins, Clock, Trophy, Gift, Plus, Minus, 
  Ban, Eye, Crown, Star, Medal, Loader2, RefreshCw
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  getAdminUsers,
  adjustCoins,
  type AdminUser
} from "@/services";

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
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [coinAdjustment, setCoinAdjustment] = useState({ amount: 0, reason: "" });
  const [adjusting, setAdjusting] = useState(false);

  const fetchUsersData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAdminUsers();
      setUsers(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load users.";
      toast({ title: "Error loading users", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchUsersData();
  }, [fetchUsersData]);

  const filteredUsers = users.filter(
    (u) =>
      (u.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.username?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleAdjustCoins = async (type: "add" | "subtract") => {
    if (!selectedUser || !coinAdjustment.amount || !coinAdjustment.reason) {
      toast({ title: "Please fill all fields", variant: "destructive" });
      return;
    }
    
    setAdjusting(true);
    const amount = type === "add" ? coinAdjustment.amount : -coinAdjustment.amount;
    
    try {
      const newBalance = await adjustCoins(selectedUser.user_id, amount, coinAdjustment.reason);

      toast({
        title: `Coins ${type === "add" ? "added" : "removed"}`,
        description: `${selectedUser.display_name || selectedUser.username}'s new balance: ${newBalance} coins`,
      });
      
      setSelectedUser(null);
      setCoinAdjustment({ amount: 0, reason: "" });
      fetchUsersData();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to adjust coins.";
      toast({
        title: "Error adjusting coins",
        description: message,
        variant: "destructive",
      });
    } finally {
      setAdjusting(false);
    }
  };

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
          <h1 className="text-3xl font-bold">Customer Management</h1>
          <p className="text-muted-foreground">Manage registered users and their balances</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={fetchUsersData}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <div className="flex items-center gap-2 text-sm bg-secondary/30 px-3 py-1.5 rounded-lg">
            <Users className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">{users.length} total users</span>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <label htmlFor="admin-users-search" className="sr-only">
          Search users
        </label>
        <Input
          id="admin-users-search"
          name="adminUsersSearch"
          placeholder="Search by name or username..."
          className="pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-2xl font-bold">{users.length}</div>
                <div className="text-xs text-muted-foreground">Total Users</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {users.filter(u => u.tier === "gold" || u.tier === "diamond").length}
                </div>
                <div className="text-xs text-muted-foreground">Premium Members</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <Coins className="w-5 h-5 text-accent" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {users.reduce((sum, u) => sum + u.coin_balance, 0).toLocaleString()}
                </div>
                <div className="text-xs text-muted-foreground">Total Coins</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {Math.floor(users.reduce((sum, u) => sum + u.total_playtime_minutes, 0) / 60)}h
                </div>
                <div className="text-xs text-muted-foreground">Total Playtime</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users List */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle>Registered Users</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {filteredUsers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p>No users found</p>
            </div>
          ) : (
            filteredUsers.map((user) => {
              const TierIcon = tierIcons[user.tier || "bronze"];
              const isStaff = user.roles.some(r => r.role === "admin" || r.role === "staff");
              
              return (
                <div
                  key={user.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-secondary/30"
                >
                  {/* Avatar & Info */}
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-xl">
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt={`${user.display_name || user.username || "User"}'s avatar`} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        "🎮"
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{user.display_name || user.username || "Unknown"}</span>
                        <TierIcon className={cn("w-4 h-4", tierColors[user.tier || "bronze"])} />
                        {isStaff && (
                          <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                            Staff
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        @{user.username || "user"} • Joined {new Date(user.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex gap-6 text-sm">
                    <div className="flex items-center gap-1">
                      <Coins className="w-4 h-4 text-primary" />
                      <span className="font-semibold">{user.coin_balance}</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{Math.floor(user.total_playtime_minutes / 60)}h</span>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Gift className="w-4 h-4" />
                      <span>{user.redemption_count}</span>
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
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Coin Adjustment Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="glass-card">
          <DialogHeader>
            <DialogTitle>
              Adjust Coins - {selectedUser?.display_name || selectedUser?.username}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-secondary/30 text-center">
              <div className="text-sm text-muted-foreground">Current Balance</div>
              <div className="text-3xl font-bold text-primary">{selectedUser?.coin_balance}</div>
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
              <label className="text-sm text-muted-foreground">Reason (required)</label>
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
              disabled={adjusting || !coinAdjustment.amount || !coinAdjustment.reason}
            >
              <Minus className="w-4 h-4 mr-1" />
              Remove
            </Button>
            <Button 
              onClick={() => handleAdjustCoins("add")}
              disabled={adjusting || !coinAdjustment.amount || !coinAdjustment.reason}
            >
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
