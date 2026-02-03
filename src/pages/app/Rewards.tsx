import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Coins, Lock, Flame, Coffee, Zap, Pizza, Clock, Gift, Shirt, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { Profile } from "@/services";

const rewards = [
  { id: 1, name: "Coffee", description: "Hot brewed coffee", coins: 100, category: "drinks", popular: true, icon: Coffee, stock: -1 },
  { id: 2, name: "Energy Drink", description: "Red Bull or Monster", coins: 150, category: "drinks", popular: true, icon: Zap, stock: 50 },
  { id: 3, name: "Sandwich", description: "Grilled chicken sandwich", coins: 200, category: "snacks", popular: false, icon: Gift, stock: 30 },
  { id: 4, name: "Pizza Slice", description: "Cheesy pepperoni slice", coins: 180, category: "snacks", popular: true, icon: Pizza, stock: 20 },
  { id: 5, name: "30 Min Bonus", description: "Extra 30 minutes playtime", coins: 300, category: "playtime", popular: true, icon: Clock, stock: -1 },
  { id: 6, name: "1 Hour Bonus", description: "Extra 1 hour playtime", coins: 500, category: "playtime", popular: false, icon: Clock, stock: -1 },
  { id: 7, name: "Gaming Mousepad", description: "RGB gaming mousepad", coins: 1000, category: "merch", popular: false, icon: Gift, stock: 10 },
  { id: 8, name: "Arcade T-Shirt", description: "Exclusive Arcade OS tee", coins: 2000, category: "merch", popular: false, icon: Shirt, stock: 5 },
];

const Rewards = () => {
  const { profile } = useOutletContext<{ profile: Profile | null }>();
  const { toast } = useToast();
  const [selectedReward, setSelectedReward] = useState<typeof rewards[0] | null>(null);
  const [activeTab, setActiveTab] = useState("all");

  const coinBalance = profile?.coin_balance || 0;

  const filteredRewards = activeTab === "all"
    ? rewards
    : rewards.filter((r) => r.category === activeTab);

  const handleRedeem = () => {
    if (!selectedReward) return;

    // This would be a real Supabase mutation
    toast({
      title: "Redemption submitted! 🎉",
      description: `Your ${selectedReward.name} request is pending approval.`,
    });
    setSelectedReward(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Rewards Store</h1>
          <p className="text-muted-foreground">Spend your hard-earned coins</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 border border-primary/20">
          <Coins className="w-5 h-5 text-primary" />
          <span className="font-bold text-primary">{coinBalance}</span>
          <span className="text-sm text-muted-foreground">coins available</span>
        </div>
      </div>

      {/* Category tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-secondary">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="drinks">Drinks</TabsTrigger>
          <TabsTrigger value="snacks">Snacks</TabsTrigger>
          <TabsTrigger value="playtime">Playtime</TabsTrigger>
          <TabsTrigger value="merch">Merch</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Rewards grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredRewards.map((reward) => {
          const canAfford = coinBalance >= reward.coins;
          const inStock = reward.stock === -1 || reward.stock > 0;

          return (
            <Card
              key={reward.id}
              className={cn(
                "relative glass-card hover-lift cursor-pointer transition-all",
                !canAfford && "opacity-60",
                selectedReward?.id === reward.id && "ring-2 ring-primary"
              )}
              onClick={() => canAfford && inStock && setSelectedReward(reward)}
            >
              {/* Popular badge */}
              {reward.popular && (
                <Badge className="absolute -top-2 -right-2 bg-primary/90 text-primary-foreground">
                  <Flame className="w-3 h-3 mr-1" />
                  Hot
                </Badge>
              )}

              <CardContent className="p-6">
                {/* Icon */}
                <div className={cn(
                  "w-14 h-14 rounded-xl flex items-center justify-center mb-4",
                  canAfford ? "bg-primary/10" : "bg-muted"
                )}>
                  <reward.icon className={cn(
                    "w-7 h-7",
                    canAfford ? "text-primary" : "text-muted-foreground"
                  )} />
                </div>

                {/* Content */}
                <h3 className="font-semibold text-lg mb-1">{reward.name}</h3>
                <p className="text-sm text-muted-foreground mb-4">{reward.description}</p>

                {/* Cost and stock */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Coins className={cn("w-5 h-5", canAfford ? "text-primary" : "text-muted-foreground")} />
                    <span className={cn("font-bold text-lg", canAfford ? "text-primary" : "text-muted-foreground")}>
                      {reward.coins}
                    </span>
                  </div>
                  {!inStock ? (
                    <Badge variant="destructive">Out of stock</Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      {reward.stock === -1 ? "Unlimited" : `${reward.stock} left`}
                    </span>
                  )}
                </div>

                {/* Locked state */}
                {!canAfford && (
                  <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                    <Lock className="w-4 h-4" />
                    <span>Need {reward.coins - coinBalance} more coins</span>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={!!selectedReward} onOpenChange={() => setSelectedReward(null)}>
        <DialogContent className="glass-card">
          <DialogHeader>
            <DialogTitle>Confirm Redemption</DialogTitle>
          </DialogHeader>
          {selectedReward && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-secondary/30">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <selectedReward.icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <div className="font-semibold">{selectedReward.name}</div>
                  <div className="text-sm text-muted-foreground">{selectedReward.description}</div>
                </div>
              </div>

              <div className="flex justify-between items-center p-4 rounded-xl bg-muted">
                <span className="text-muted-foreground">Cost</span>
                <div className="flex items-center gap-2">
                  <Coins className="w-5 h-5 text-primary" />
                  <span className="font-bold text-primary">{selectedReward.coins}</span>
                </div>
              </div>

              <div className="flex justify-between items-center p-4 rounded-xl bg-muted">
                <span className="text-muted-foreground">Balance after</span>
                <span className="font-bold">{coinBalance - selectedReward.coins} coins</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedReward(null)}>
              Cancel
            </Button>
            <Button onClick={handleRedeem} className="neon-glow">
              <Check className="w-4 h-4 mr-2" />
              Confirm Redemption
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Rewards;
