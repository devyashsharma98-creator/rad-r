import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Coins, Coffee, UtensilsCrossed, Plus, Minus, ShoppingCart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import type { Profile } from "@/services";
import { BuyCoinsDialog } from "@/components/customer/BuyCoinsDialog";

type OutletContext = {
  profile: Profile | null;
};

type MenuItem = {
  id: string;
  name: string;
  description: string;
  coins: number;
  category: "food" | "drinks";
  emoji: string;
  available: boolean;
};

const menuItems: MenuItem[] = [
  // Drinks
  { id: "coffee", name: "Coffee", description: "Hot brewed coffee", coins: 100, category: "drinks", emoji: "☕", available: true },
  { id: "energy", name: "Energy Drink", description: "Boost your game", coins: 150, category: "drinks", emoji: "⚡", available: true },
  { id: "soda", name: "Soda", description: "Refreshing cold soda", coins: 80, category: "drinks", emoji: "🥤", available: true },
  { id: "juice", name: "Fruit Juice", description: "Fresh fruit juice", coins: 120, category: "drinks", emoji: "🧃", available: true },
  { id: "water", name: "Water", description: "Bottled water", coins: 50, category: "drinks", emoji: "💧", available: true },

  // Food
  { id: "sandwich", name: "Sandwich", description: "Fresh made sandwich", coins: 200, category: "food", emoji: "🥪", available: true },
  { id: "pizza", name: "Pizza Slice", description: "Hot pizza slice", coins: 180, category: "food", emoji: "🍕", available: true },
  { id: "burger", name: "Burger", description: "Juicy burger", coins: 250, category: "food", emoji: "🍔", available: true },
  { id: "fries", name: "Fries", description: "Crispy french fries", coins: 120, category: "food", emoji: "🍟", available: true },
  { id: "nachos", name: "Nachos", description: "Cheesy nachos", coins: 150, category: "food", emoji: "🧀", available: true },
  { id: "ramen", name: "Ramen", description: "Hot ramen bowl", coins: 280, category: "food", emoji: "🍜", available: true },
];

const Redeem = () => {
  const { profile } = useOutletContext<OutletContext>();
  const { toast } = useToast();
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [buyCoinsOpen, setBuyCoinsOpen] = useState(false);

  const addToCart = (itemId: string) => {
    setCart((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1,
    }));
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => {
      const newCart = { ...prev };
      if (newCart[itemId] > 1) {
        newCart[itemId]--;
      } else {
        delete newCart[itemId];
      }
      return newCart;
    });
  };

  const getTotalCoins = () => {
    return Object.entries(cart).reduce((total, [itemId, quantity]) => {
      const item = menuItems.find((i) => i.id === itemId);
      return total + (item?.coins || 0) * quantity;
    }, 0);
  };

  const getTotalItems = () => {
    return Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  };

  const handleCheckout = async () => {
    if (!profile) return;

    const totalCoins = getTotalCoins();
    if (totalCoins > profile.coin_balance) {
      toast({
        title: "Insufficient coins",
        description: `You need ${totalCoins - profile.coin_balance} more coins.`,
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    try {
      // Create redemption record
      const items = Object.entries(cart).map(([itemId, quantity]) => {
        const item = menuItems.find((i) => i.id === itemId);
        return {
          id: itemId,
          name: item?.name,
          quantity,
          coins: item?.coins,
        };
      });

      const { error: redemptionError } = await supabase
        .from("redemptions")
        .insert({
          user_id: profile.user_id,
          item_name: `Order (${getTotalItems()} items)`,
          coins_spent: totalCoins,
          status: "pending",
          metadata: { items },
        });

      if (redemptionError) throw redemptionError;

      // Deduct coins
      const newBalance = profile.coin_balance - totalCoins;
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ coin_balance: newBalance })
        .eq("user_id", profile.user_id);

      if (updateError) throw updateError;

      toast({
        title: "Order placed! 🎉",
        description: `Your order has been placed. ${totalCoins} coins deducted.`,
      });

      setCart({});
    } catch (error) {
      console.error("Checkout error:", error);
      toast({
        title: "Order failed",
        description: "Failed to place order. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const renderMenuItem = (item: MenuItem) => {
    const quantity = cart[item.id] || 0;
    const canAfford = profile && profile.coin_balance >= item.coins;

    return (
      <div
        key={item.id}
        className={cn(
          "group relative p-6 rounded-xl bg-white dark:bg-red-950/30 border border-red-500/40 dark:border-red-900/30 hover:border-red-500/60 transition-all duration-300",
          !canAfford && "opacity-60"
        )}
      >
        <div className="flex flex-col items-center text-center">
          <div className="text-5xl mb-3">{item.emoji}</div>
          <h3 className="font-display font-bold text-white mb-1">{item.name}</h3>
          <p className="text-xs text-muted-foreground mb-3">{item.description}</p>

          <div className="flex items-center gap-1 text-primary mb-4">
            <Coins className="w-4 h-4" />
            <span className="font-bold">{item.coins}</span>
          </div>

          {quantity > 0 ? (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => removeFromCart(item.id)}
                className="h-8 w-8 p-0"
              >
                <Minus className="w-4 h-4" />
              </Button>
              <Badge variant="default" className="text-sm px-3">
                {quantity}
              </Badge>
              <Button
                size="sm"
                variant="outline"
                onClick={() => addToCart(item.id)}
                className="h-8 w-8 p-0"
                disabled={!canAfford}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              onClick={() => addToCart(item.id)}
              disabled={!canAfford}
              className="neon-glow"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add to Cart
            </Button>
          )}

          {!canAfford && (
            <p className="text-xs text-red-500 mt-2">Not enough coins</p>
          )}
        </div>
      </div>
    );
  };

  const foodItems = menuItems.filter((item) => item.category === "food");
  const drinkItems = menuItems.filter((item) => item.category === "drinks");

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 pr-12 lg:pr-14">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-black dark:text-white mb-2">
            REDEEM <span className="text-primary">MENU</span>
          </h1>
          <p className="text-muted-foreground">
            Use your coins to order food and drinks
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-primary">
            <Coins className="w-5 h-5" />
            <span className="font-display font-bold text-xl">
              {profile?.coin_balance || 0}
            </span>
            <span className="text-sm text-muted-foreground">coins</span>
          </div>
          <Button size="sm" className="neon-glow" onClick={() => setBuyCoinsOpen(true)}>
            <Plus className="w-4 h-4 mr-1" />
            Add Coins
          </Button>
        </div>
      </div>

      {/* Shopping Cart Summary */}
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
              disabled={isProcessing || getTotalCoins() > (profile?.coin_balance || 0)}
              className="neon-glow"
            >
              {isProcessing ? "Processing..." : "Place Order"}
            </Button>
          </div>
        </div>
      )}

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="bg-red-950/50 mb-6">
          <TabsTrigger value="all">All Items</TabsTrigger>
          <TabsTrigger value="food">
            <UtensilsCrossed className="w-4 h-4 mr-2" />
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
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {drinkItems.map(renderMenuItem)}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-display font-bold text-white mb-4 flex items-center gap-2">
              <UtensilsCrossed className="w-5 h-5 text-primary" />
              FOOD
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {foodItems.map(renderMenuItem)}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="drinks">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {drinkItems.map(renderMenuItem)}
          </div>
        </TabsContent>

        <TabsContent value="food">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {foodItems.map(renderMenuItem)}
          </div>
        </TabsContent>
      </Tabs>

      <BuyCoinsDialog open={buyCoinsOpen} onOpenChange={setBuyCoinsOpen} />
    </div>
  );
};

export default Redeem;
