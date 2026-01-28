import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Gift, Plus, Edit, Trash2, Coins, Flame, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const rewards = [
  { id: 1, name: "Coffee", description: "Hot brewed coffee", category: "drinks", coins: 100, stock: -1, popular: true, enabled: true },
  { id: 2, name: "Energy Drink", description: "Red Bull or Monster", category: "drinks", coins: 150, stock: 50, popular: true, enabled: true },
  { id: 3, name: "Sandwich", description: "Grilled chicken sandwich", category: "snacks", coins: 200, stock: 30, popular: false, enabled: true },
  { id: 4, name: "Pizza Slice", description: "Cheesy pepperoni slice", category: "snacks", coins: 180, stock: 20, popular: true, enabled: true },
  { id: 5, name: "30 Min Bonus", description: "Extra 30 minutes playtime", category: "playtime", coins: 300, stock: -1, popular: true, enabled: true },
  { id: 6, name: "Gaming Mousepad", description: "RGB gaming mousepad", category: "merch", coins: 1000, stock: 10, popular: false, enabled: false },
];

const AdminRewards = () => {
  const { toast } = useToast();
  const [editReward, setEditReward] = useState<typeof rewards[0] | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const handleSave = () => {
    toast({
      title: isCreating ? "Reward created" : "Reward updated",
      description: `${editReward?.name} has been saved`,
    });
    setEditReward(null);
    setIsCreating(false);
  };

  const handleDelete = (reward: typeof rewards[0]) => {
    toast({
      title: "Reward deleted",
      description: `${reward.name} has been removed`,
      variant: "destructive",
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Rewards Management</h1>
          <p className="text-muted-foreground">Manage your rewards catalog</p>
        </div>
        <Button onClick={() => { setIsCreating(true); setEditReward({ id: 0, name: "", description: "", category: "snacks", coins: 100, stock: -1, popular: false, enabled: true }); }}>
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
            <div className="text-2xl font-bold">{rewards.filter(r => r.popular).length}</div>
            <div className="text-sm text-muted-foreground">Popular Items</div>
          </CardContent>
        </Card>
        <Card className="glass-card border-border">
          <CardContent className="p-4 text-center">
            <Package className="w-8 h-8 mx-auto mb-2 text-accent" />
            <div className="text-2xl font-bold">{rewards.filter(r => r.enabled).length}</div>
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
              !reward.enabled && "opacity-50"
            )}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Gift className="w-6 h-6 text-primary" />
                </div>
                <div className="flex gap-1">
                  {reward.popular && (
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
                  <span className="font-bold text-lg">{reward.coins}</span>
                </div>
                <Badge variant="outline" className="capitalize">{reward.category}</Badge>
              </div>

              <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                <span>Stock: {reward.stock === -1 ? "Unlimited" : reward.stock}</span>
                <div className="flex items-center gap-2">
                  <span>Active</span>
                  <Switch checked={reward.enabled} />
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
                  <Select value={editReward.category} onValueChange={(v) => setEditReward({ ...editReward, category: v })}>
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
                    value={editReward.coins}
                    onChange={(e) => setEditReward({ ...editReward, coins: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={editReward.popular}
                    onCheckedChange={(v) => setEditReward({ ...editReward, popular: v })}
                  />
                  <label className="text-sm">Mark as Popular</label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={editReward.enabled}
                    onCheckedChange={(v) => setEditReward({ ...editReward, enabled: v })}
                  />
                  <label className="text-sm">Enabled</label>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditReward(null); setIsCreating(false); }}>
              Cancel
            </Button>
            <Button onClick={handleSave}>Save Reward</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminRewards;
