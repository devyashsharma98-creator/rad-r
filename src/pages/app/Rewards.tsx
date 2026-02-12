import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Coins, Lock, Flame, Coffee, Zap, Pizza, Clock, Gift, Shirt, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useRewards } from "@/hooks/useRewards";
import { supabase } from "@/integrations/supabase/client";
import type { Profile } from "@/services";
import type { Reward } from "@/services/rewardsService";
import { redeemReward, validateRedemption } from "@/services/redemptionService";
import type { User } from "@supabase/supabase-js";

// Icon mapping for reward categories
const categoryIcons: Record<string, React.ElementType> = {
  drinks: Coffee,
  snacks: Pizza,
  playtime: Clock,
  merch: Shirt,
};

const getRewardIcon = (category: string): React.ElementType => {
  return categoryIcons[category] || Gift;
};

const Rewards = () => {
  const { profile, user } = useOutletContext<{ profile: Profile | null; user: User | null }>();
  const { toast } = useToast();
  const { data: dbRewards, isLoading: rewardsLoading, isError: rewardsError, refetch } = useRewards();
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const [activeTab, setActiveTab] = useState("all");
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [optimisticBalance, setOptimisticBalance] = useState<number | null>(null);

  useEffect(() => {
    setOptimisticBalance(null);
  }, [profile?.coin_balance]);

  const coinBalance = optimisticBalance ?? profile?.coin_balance ?? 0;

  const filteredRewards = activeTab === "all"
    ? (dbRewards || [])
    : (dbRewards || []).filter((r) => r.category === activeTab);

  const handleRedeem = async () => {
    if (!selectedReward || !user || !profile) return;

    // Pre-validation check before attempting redemption
    const validation = validateRedemption(selectedReward, coinBalance);
    if (validation.valid === false) {
      toast({
        title: "Cannot redeem",
        description: validation.error,
        variant: "destructive",
      });
      return;
    }

    setIsRedeeming(true);

    try {
      // Use the new redemption service with transaction safety
      const result = await redeemReward(selectedReward.id, user.id);

      if (result.success === false) {
        // Handle specific error codes with user-friendly messages
        let errorMessage = result.error;
        if (result.code === "CONCURRENT_MODIFICATION") {
          errorMessage = "Someone else just redeemed this reward. Please refresh and try again.";
        } else if (result.code === "OUT_OF_STOCK") {
          errorMessage = "This reward just went out of stock.";
        } else if (result.code === "INSUFFICIENT_COINS") {
          errorMessage = "You don't have enough coins for this reward.";
        }

        toast({
          title: "Redemption failed",
          description: errorMessage,
          variant: "destructive",
        });
        return;
      }

      // Success! Update UI optimistically
      setOptimisticBalance(result.newBalance);
      window.dispatchEvent(
        new CustomEvent("profile:coin-balance-updated", { detail: result.newBalance })
      );

      toast({
        title: "Redemption submitted! 🎉",
        description: `Your ${selectedReward.name} request is pending approval. ${selectedReward.coin_cost} coins deducted.`,
      });

      setSelectedReward(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong";
      toast({
        title: "Redemption failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsRedeeming(false);
    }
  };

  if (rewardsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (rewardsError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4 text-center">
        <Gift className="w-10 h-10 text-muted-foreground/50" />
        <div>
          <p className="font-medium">Could not load rewards right now</p>
          <p className="text-sm text-muted-foreground">Please retry.</p>
        </div>
        <Button variant="outline" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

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

      {/* Empty state */}
      {filteredRewards.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <Gift className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p>No rewards available in this category</p>
        </div>
      )}

      {/* Rewards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
        {filteredRewards.map((reward) => {
          const canAfford = coinBalance >= reward.coin_cost;
          const inStock = reward.stock_count === -1 || reward.stock_count > 0;
          const RewardIcon = getRewardIcon(reward.category);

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
              {reward.is_popular && (
                <Badge className="absolute -top-2 -right-2 bg-primary/90 text-primary-foreground text-xs">
                  <Flame className="w-3 h-3 mr-1" />
                  Hot
                </Badge>
              )}

              <CardContent className="p-4 sm:p-6">
                {/* Icon */}
                <div className={cn(
                  "w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center mb-3 sm:mb-4",
                  canAfford ? "bg-primary/10" : "bg-muted"
                )}>
                  <RewardIcon className={cn(
                    "w-6 h-6 sm:w-7 sm:h-7",
                    canAfford ? "text-primary" : "text-muted-foreground"
                  )} />
                </div>

                {/* Content */}
                <h3 className="font-semibold text-base sm:text-lg mb-1">{reward.name}</h3>
                <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">{reward.description}</p>

                {/* Cost and stock */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Coins className={cn("w-4 h-4 sm:w-5 sm:h-5", canAfford ? "text-primary" : "text-muted-foreground")} />
                    <span className={cn("font-bold text-base sm:text-lg", canAfford ? "text-primary" : "text-muted-foreground")}>
                      {reward.coin_cost}
                    </span>
                  </div>
                  {!inStock ? (
                    <Badge variant="destructive" className="text-xs">Out of stock</Badge>
                  ) : (
                    <span className="text-[10px] sm:text-xs text-muted-foreground">
                      {reward.stock_count === -1 ? "Unlimited" : `${reward.stock_count} left`}
                    </span>
                  )}
                </div>

                {/* Locked state */}
                {!canAfford && (
                  <div className="mt-3 sm:mt-4 flex items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                    <Lock className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span>Need {reward.coin_cost - coinBalance} more coins</span>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={!!selectedReward} onOpenChange={() => !isRedeeming && setSelectedReward(null)}>
        <DialogContent className="glass-card">
          <DialogHeader>
            <DialogTitle>Confirm Redemption</DialogTitle>
          </DialogHeader>
          {selectedReward && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-secondary/30">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  {(() => {
                    const Icon = getRewardIcon(selectedReward.category);
                    return <Icon className="w-6 h-6 text-primary" />;
                  })()}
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
                  <span className="font-bold text-primary">{selectedReward.coin_cost}</span>
                </div>
              </div>

              <div className="flex justify-between items-center p-4 rounded-xl bg-muted">
                <span className="text-muted-foreground">Balance after</span>
                <span className="font-bold">{coinBalance - selectedReward.coin_cost} coins</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedReward(null)} disabled={isRedeeming}>
              Cancel
            </Button>
            <Button onClick={handleRedeem} className="neon-glow" disabled={isRedeeming}>
              {isRedeeming ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Confirm Redemption
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Rewards;
