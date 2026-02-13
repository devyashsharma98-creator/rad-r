import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Gift, Plus, Edit, Trash2, Coins, Flame, Package, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  getAllRewardsForAdmin,
  saveReward,
  deleteReward,
  toggleRewardStatus,
  type Reward
} from "@/services";

const AdminRewards = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [togglingById, setTogglingById] = useState<Record<string, boolean>>({});
  const [editReward, setEditReward] = useState<Partial<Reward> | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchRewardsData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllRewardsForAdmin();
      setRewards(data);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to load rewards.";
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchRewardsData();
  }, [fetchRewardsData]);

  const handleSave = async () => {
    if (!editReward?.name || !editReward.category) return;
    
    setSaving(true);
    try {
      await saveReward(editReward);
      toast({
        title: isCreating ? "Reward created" : "Reward updated",
        description: `${editReward.name} has been saved`,
      });
      setEditReward(null);
      setIsCreating(false);
      fetchRewardsData();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to save reward.";
      toast({ title: "Error saving reward", description: message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (reward: Reward) => {
    if (!confirm(`Are you sure you want to delete ${reward.name}?`)) return;
    
    try {
      await deleteReward(reward.id);
      toast({
        title: "Reward deleted",
        description: `${reward.name} has been removed`,
        variant: "destructive",
      });
      fetchRewardsData();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete reward.";
      toast({ title: "Error deleting reward", description: message, variant: "destructive" });
    }
  };

  const handleToggleStatus = async (id: string, enabled: boolean) => {
    if (togglingById[id]) return;

    // Optimistic UI: keep the grid stable (no full refetch/loading flash) and update the one card.
    setRewards((prev) => prev.map((r) => (r.id === id ? { ...r, is_enabled: enabled } : r)));
    setTogglingById((prev) => ({ ...prev, [id]: true }));

    try {
      await toggleRewardStatus(id, enabled);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update reward.";
      toast({ title: "Error", description: message, variant: "destructive" });
      // Revert optimistic change on failure.
      setRewards((prev) => prev.map((r) => (r.id === id ? { ...r, is_enabled: !enabled } : r)));
    } finally {
      setTogglingById((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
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
          <h1 className="text-3xl font-bold">Rewards Management</h1>
          <p className="text-muted-foreground">Manage your rewards catalog</p>
        </div>
        <Button onClick={() => { setIsCreating(true); setEditReward({ name: "", description: "", category: "snacks", coin_cost: 100, stock_count: -1, is_popular: false, is_enabled: true }); }}>
          <Plus className="w-4 h-4 mr-2" />
          Add Reward
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="glass-card border-border">
          <CardContent className="p-4 text-center">
            <Gift className="w-8 h-8 mx-auto mb-2 text-primary" />
            <div className="text-2xl font-bold">{rewards.length}</div>
            <div className="text-sm text-muted-foreground">Total Rewards</div>
          </CardContent>
        </Card>
        <Card className="glass-card border-border">
          <CardContent className="p-4 text-center">
            <Flame className="w-8 h-8 mx-auto mb-2 text-orange-400" />
            <div className="text-2xl font-bold">{rewards.filter(r => r.is_popular).length}</div>
            <div className="text-sm text-muted-foreground">Popular Items</div>
          </CardContent>
        </Card>
        <Card className="glass-card border-border">
          <CardContent className="p-4 text-center">
            <Package className="w-8 h-8 mx-auto mb-2 text-accent" />
            <div className="text-2xl font-bold">{rewards.filter(r => r.is_enabled).length}</div>
            <div className="text-sm text-muted-foreground">Active</div>
          </CardContent>
        </Card>
      </div>

      {/* Rewards Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {rewards.map((reward) => (
          <Card
            key={reward.id}
            className={cn(
              "glass-card transition-all",
              !reward.is_enabled && "opacity-50"
            )}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Gift className="w-6 h-6 text-primary" />
                </div>
                <div className="flex gap-1">
                  {reward.is_popular && (
                    <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">
                      <Flame className="w-3 h-3 mr-1" />
                      Hot
                    </Badge>
                  )}
                </div>
              </div>

              <h3 className="font-semibold text-lg mb-1">{reward.name}</h3>
              <p className="text-sm text-muted-foreground mb-4">{reward.description}</p>

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1 text-primary">
                  <Coins className="w-5 h-5" />
                  <span className="font-bold text-lg">{reward.coin_cost}</span>
                </div>
                <Badge variant="outline" className="capitalize">{reward.category}</Badge>
              </div>

                <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                  <span>Stock: {reward.stock_count === -1 ? "Unlimited" : reward.stock_count}</span>
                  <div className="flex items-center gap-2">
                    <span className="w-20 text-right">{reward.is_enabled ? "Active" : "Disabled"}</span>
                    <span className="inline-flex w-4 justify-center" aria-hidden="true">
                      <Loader2
                        className={cn(
                          "w-4 h-4 text-muted-foreground",
                          togglingById[reward.id] ? "animate-spin opacity-100" : "opacity-0"
                        )}
                      />
                    </span>
                    <Switch 
                      checked={reward.is_enabled} 
                      onCheckedChange={(v) => handleToggleStatus(reward.id, v)}
                      disabled={!!togglingById[reward.id]}
                    />
                  </div>
                </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => { setEditReward(reward); setIsCreating(false); }}
                >
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => handleDelete(reward)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editReward} onOpenChange={() => { setEditReward(null); setIsCreating(false); }}>
        <DialogContent className="glass-card">
          <DialogHeader>
            <DialogTitle>{isCreating ? "Create Reward" : "Edit Reward"}</DialogTitle>
          </DialogHeader>
          {editReward && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground">Name</label>
                <Input
                  value={editReward.name}
                  onChange={(e) => setEditReward({ ...editReward, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-muted-foreground">Description</label>
                <Input
                  value={editReward.description}
                  onChange={(e) => setEditReward({ ...editReward, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground">Category</label>
                  <Select value={editReward.category} onValueChange={(value) => setEditReward({ ...editReward, category: value as Reward["category"] })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover">
                      <SelectItem value="drinks">Drinks</SelectItem>
                      <SelectItem value="snacks">Snacks</SelectItem>
                      <SelectItem value="playtime">Playtime</SelectItem>
                      <SelectItem value="merch">Merch</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground">Coin Cost</label>
                  <Input
                    type="number"
                    value={editReward.coin_cost}
                    onChange={(e) => setEditReward({ ...editReward, coin_cost: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm text-muted-foreground">Stock (-1 for Unlimited)</label>
                  <Input
                    type="number"
                    value={editReward.stock_count}
                    onChange={(e) => setEditReward({ ...editReward, stock_count: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={editReward.is_popular}
                    onCheckedChange={(v) => setEditReward({ ...editReward, is_popular: v })}
                  />
                  <label className="text-sm">Mark as Popular</label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={editReward.is_enabled}
                    onCheckedChange={(v) => setEditReward({ ...editReward, is_enabled: v })}
                  />
                  <label className="text-sm">Enabled</label>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditReward(null); setIsCreating(false); }} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Save Reward
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminRewards;
