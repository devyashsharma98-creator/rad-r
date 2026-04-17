import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Coins, Coffee, Loader2, Minus, Pizza, Plus, ShoppingCart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { BuyCoinsDialog } from "@/components/customer/BuyCoinsDialog";
import { useRewards } from "@/hooks/useRewards";
import { redeemReward } from "@/services/redemptionService";
import type { Profile } from "@/integrations/appwrite/types";

type OutletContext = {
  profile: Profile | null;
};

const categoryIcons = {
  drinks: Coffee,
  snacks: Pizza,
} as const;

const categoryEmojis: Record<string, string> = {
  drinks: "DR",
  snacks: "SN",
};

const Redeem = () => {
  const { profile } = useOutletContext<OutletContext>();
  const { toast } = useToast();
  const { data: rewards, isLoading } = useRewards();
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [buyCoinsOpen, setBuyCoinsOpen] = useState(false);
  const [optimisticBalance, setOptimisticBalance] = useState<number | null>(null);

  const menuRewards = useMemo(
    () => (rewards || []).filter((reward) => reward.category === "drinks" || reward.category === "snacks"),
    [rewards]
  );

  const coinBalance = optimisticBalance ?? profile?.coin_balance ?? 0;
  const getRewardById = (rewardId: string) => menuRewards.find((reward) => reward.id === rewardId);

  const addToCart = (rewardId: string) => {
    setCart((previous) => ({
      ...previous,
      [rewardId]: (previous[rewardId] || 0) + 1,
    }));
  };

  const removeFromCart = (rewardId: string) => {
    setCart((previous) => {
      const next = { ...previous };
      if ((next[rewardId] || 0) > 1) {
        next[rewardId] -= 1;
      } else {
        delete next[rewardId];
      }
      return next;
    });
  };

  const getTotalCoins = () =>
    Object.entries(cart).reduce((sum, [rewardId, quantity]) => {
      const reward = getRewardById(rewardId);
      return sum + (reward?.coin_cost || 0) * quantity;
    }, 0);

  const getTotalItems = () => Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);

  const handleCheckout = async () => {
    if (!profile) return;

    const totalCoins = getTotalCoins();
    if (totalCoins > coinBalance) {
      toast({
        title: "Insufficient coins",
        description: `You need ${totalCoins - coinBalance} more coins.`,
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    try {
      let newBalance = coinBalance;

      for (const [rewardId, quantity] of Object.entries(cart)) {
        for (let index = 0; index < quantity; index += 1) {
          const result = await redeemReward(rewardId, profile.user_id);
          if (result.success === false) {
            throw new Error(result.error);
          }
          newBalance = result.newBalance;
        }
      }

      setOptimisticBalance(newBalance);
      window.dispatchEvent(new CustomEvent("profile:coin-balance-updated", { detail: newBalance }));
      setCart({});

      toast({
        title: "Order placed!",
        description: `Your order has been submitted and ${totalCoins} coins were deducted.`,
      });
    } catch (error) {
      console.error("Checkout error:", error);
      toast({
        title: "Order failed",
        description: error instanceof Error ? error.message : "Failed to place order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const renderReward = (reward: NonNullable<typeof menuRewards>[number]) => {
    const quantity = cart[reward.id] || 0;
    const canAfford = coinBalance >= reward.coin_cost;
    const isInStock = reward.stock_count === -1 || (reward.stock_count || 0) > 0;
    const CategoryIcon = categoryIcons[reward.category as keyof typeof categoryIcons] || Coffee;

    return (
      <div
        key={reward.id}
        className={cn(
          "group relative p-6 rounded-xl bg-white dark:bg-red-950/30 border border-red-500/40 dark:border-red-900/30 hover:border-red-500/60 transition-all duration-300",
          (!canAfford || !isInStock) && "opacity-60"
        )}
      >
        <div className="flex flex-col items-center text-center">
          <div className="text-5xl mb-3">{categoryEmojis[reward.category || ""] || "RW"}</div>
          <h3 className="font-display font-bold text-white mb-1">{reward.name}</h3>
          <p className="text-xs text-muted-foreground mb-3">{reward.description}</p>

          <div className="flex items-center gap-1 text-primary mb-4">
            <Coins className="w-4 h-4" />
            <span className="font-bold">{reward.coin_cost}</span>
          </div>

          <div className="text-xs text-muted-foreground mb-4">
            {reward.stock_count === -1 ? "Unlimited" : `${reward.stock_count || 0} left`}
          </div>

          {quantity > 0 ? (
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => removeFromCart(reward.id)} className="h-8 w-8 p-0">
                <Minus className="w-4 h-4" />
              </Button>
              <Badge variant="default" className="text-sm px-3">
                {quantity}
              </Badge>
              <Button
                size="sm"
                variant="outline"
                onClick={() => addToCart(reward.id)}
                className="h-8 w-8 p-0"
                disabled={!canAfford || !isInStock}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              onClick={() => addToCart(reward.id)}
              disabled={!canAfford || !isInStock}
              className="neon-glow"
            >
              <CategoryIcon className="w-4 h-4 mr-2" />
              Add to Cart
            </Button>
          )}

          {!canAfford && <p className="text-xs text-red-500 mt-2">Not enough coins</p>}
          {!isInStock && <p className="text-xs text-red-500 mt-2">Out of stock</p>}
        </div>
      </div>
    );
  };

  const drinkRewards = menuRewards.filter((reward) => reward.category === "drinks");
  const snackRewards = menuRewards.filter((reward) => reward.category === "snacks");

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 pr-12 lg:pr-14">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-black dark:text-white mb-2">
            REDEEM <span className="text-primary">MENU</span>
          </h1>
          <p className="text-muted-foreground">Use your coins to redeem snacks and drinks from the rewards catalog.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-primary">
            <Coins className="w-5 h-5" />
            <span className="font-display font-bold text-xl">{coinBalance}</span>
            <span className="text-sm text-muted-foreground">coins</span>
          </div>
          <Button size="sm" className="neon-glow" onClick={() => setBuyCoinsOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Add Coins
          </Button>
        </div>
      </div>

      {getTotalItems() > 0 && (
        <div className="mb-6 p-4 rounded-xl bg-white dark:bg-red-950/50 border border-red-500/40 dark:border-red-900/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-5 h-5 text-primary" />
              <div>
                <p className="font-display font-bold text-white">
                  {getTotalItems()} {getTotalItems() === 1 ? "item" : "items"} in cart
                </p>
                <div className="flex items-center gap-2 text-primary text-sm">
                  <Coins className="w-4 h-4" />
                  <span className="font-bold">{getTotalCoins()}</span>
                  <span className="text-muted-foreground">coins total</span>
                </div>
              </div>
            </div>
            <Button
              onClick={handleCheckout}
              disabled={isProcessing || getTotalCoins() > coinBalance}
              className="neon-glow"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                "Place Order"
              )}
            </Button>
          </div>
        </div>
      )}

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="bg-red-950/50 mb-6">
          <TabsTrigger value="all">All Items</TabsTrigger>
          <TabsTrigger value="food">
            <Pizza className="w-4 h-4 mr-2" />
            Food
          </TabsTrigger>
          <TabsTrigger value="drinks">
            <Coffee className="w-4 h-4 mr-2" />
            Drinks
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          <div>
            <h2 className="text-xl font-display font-bold text-white mb-4 flex items-center gap-2">
              <Coffee className="w-5 h-5 text-primary" />
              DRINKS
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">{drinkRewards.map(renderReward)}</div>
          </div>

          <div>
            <h2 className="text-xl font-display font-bold text-white mb-4 flex items-center gap-2">
              <Pizza className="w-5 h-5 text-primary" />
              FOOD
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">{snackRewards.map(renderReward)}</div>
          </div>
        </TabsContent>

        <TabsContent value="drinks">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">{drinkRewards.map(renderReward)}</div>
        </TabsContent>

        <TabsContent value="food">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">{snackRewards.map(renderReward)}</div>
        </TabsContent>
      </Tabs>

      <BuyCoinsDialog open={buyCoinsOpen} onOpenChange={setBuyCoinsOpen} />
    </div>
  );
};

export default Redeem;
