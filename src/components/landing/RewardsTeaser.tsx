import { Badge } from "@/components/ui/badge";
import { Coins, Lock, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

const rewards = [
  { name: "Coffee", coins: 100, category: "drinks", popular: true, emoji: "☕" },
  { name: "Energy Drink", coins: 150, category: "drinks", popular: true, emoji: "⚡" },
  { name: "Sandwich", coins: 200, category: "snacks", popular: false, emoji: "🥪" },
  { name: "Pizza Slice", coins: 180, category: "snacks", popular: true, emoji: "🍕" },
  { name: "30 Min Bonus", coins: 300, category: "playtime", popular: true, emoji: "⏰" },
  { name: "Gaming Mousepad", coins: 1000, category: "merch", popular: false, emoji: "🖱️" },
];

export const RewardsTeaser = () => {
  return (
    <section className="py-20 bg-white dark:bg-black/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-display font-bold mb-2 text-gray-900 dark:text-white">
            REWARDS <span className="text-red-500 dark:text-primary">STORE</span>
          </h2>
          <p className="text-gray-500 dark:text-muted-foreground">
            Earn coins and redeem for real rewards
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {rewards.map((reward, index) => (
            <div
              key={index}
              className={cn(
                "group relative p-6 rounded-xl hover-lift cursor-pointer transition-all duration-300",
                "bg-white dark:glass-card",
                "border border-gray-100 dark:border-border hover:border-red-300 dark:hover:border-primary/30",
                "shadow-sm dark:shadow-none hover:shadow-md"
              )}
            >
              {/* Popular badge */}
              {reward.popular && (
                <Badge className="absolute -top-2 -right-2 bg-red-500 dark:bg-primary/90 text-white">
                  <Flame className="w-3 h-3 mr-1" />
                  Hot
                </Badge>
              )}

              {/* Emoji icon */}
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                {reward.emoji}
              </div>

              {/* Name */}
              <h3 className="font-semibold text-sm mb-2 truncate text-gray-900 dark:text-foreground">{reward.name}</h3>

              {/* Cost */}
              <div className="flex items-center gap-1 text-red-500 dark:text-primary">
                <Coins className="w-4 h-4" />
                <span className="font-bold">{reward.coins}</span>
              </div>

              {/* Locked overlay for non-authenticated */}
              <div className="absolute inset-0 rounded-xl bg-white/90 dark:bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <div className="text-center">
                  <Lock className="w-6 h-6 mx-auto mb-2 text-gray-400 dark:text-muted-foreground" />
                  <span className="text-xs text-gray-500 dark:text-muted-foreground">Login to redeem</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
