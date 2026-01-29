import { useState, useEffect } from "react";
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
import { supabase } from "@/integrations/supabase/client";

interface Profile {
  id: string;
  user_id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  tier: "bronze" | "silver" | "gold" | "diamond";
  coin_balance: number;
  total_playtime_minutes: number;
  total_xp: number;
  created_at: string;
}

interface UserRole {
  role: "admin" | "staff" | "customer";
}

interface UserWithRole extends Profile {
  roles: UserRole[];
  redemption_count: number;
}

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
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserWithRole | null>(null);
  const [coinAdjustment, setCoinAdjustment] = useState({ amount: 0, reason: "" });
  const [adjusting, setAdjusting] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);

    // Fetch all profiles
    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast({ title: "Error loading users", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    // Fetch roles for all users
    const { data: roles } = await supabase
      .from("user_roles")
      .select("user_id, role");

    // Fetch redemption counts
    const { data: redemptions } = await supabase
      .from("redemptions")
      .select("user_id");

    // Map roles and redemption counts to users
    const usersWithRoles: UserWithRole[] = (profiles || []).map(profile => {
      const userRoles = roles?.filter(r => r.user_id === profile.user_id) || [];
      const redemptionCount = redemptions?.filter(r => r.user_id === profile.user_id).length || 0;
      
      return {
        ...profile,
        roles: userRoles,
        redemption_count: redemptionCount,
      };
    });

    setUsers(usersWithRoles);
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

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
    
    const newBalance = type === "add" 
      ? selectedUser.coin_balance + coinAdjustment.amount
      : Math.max(0, selectedUser.coin_balance - coinAdjustment.amount);
    
    try {
      // Update profile balance
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ coin_balance: newBalance })
        .eq("user_id", selectedUser.user_id);

      if (profileError) throw profileError;

      // Create transaction record
      const { error: txError } = await supabase
        .from("transactions")
        .insert({
          user_id: selectedUser.user_id,
          type: "adjustment",
          amount: type === "add" ? coinAdjustment.amount : -coinAdjustment.amount,
          balance_after: newBalance,
          reference_type: "manual_adjustment",
          description: coinAdjustment.reason,
        });

      if (txError) throw txError;

      toast({
        title: `Coins ${type === "add" ? "added" : "removed"}`,
        description: `${selectedUser.display_name || selectedUser.username}'s new balance: ${newBalance} coins`,
      });
      
      setSelectedUser(null);
      setCoinAdjustment({ amount: 0, reason: "" });
      fetchUsers();
    } catch (error: any) {
      toast({
        title: "Error adjusting coins",
        description: error.message,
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
          <Button variant="outline" size="sm" onClick={fetchUsers}>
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
        <Input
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
                        <img src={user.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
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
