import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Coins, Lock, ChevronRight, Flame } from "lucide-react";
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
    <section className="py-20 bg-black/50">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4">
          <div>
            <h2 className="text-4xl font-display font-bold mb-2">
              REWARDS <span className="gradient-text">STORE</span>
            </h2>
            <p className="text-muted-foreground">
              Earn coins and redeem for real rewards
            </p>
          </div>
          <Button asChild variant="outline" className="border-primary/50 hover:border-primary hover:bg-primary/10">
            <Link to="/rewards-preview">
              View All Rewards
              <ChevronRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {rewards.map((reward, index) => (
            <div
              key={index}
              className={cn(
                "group relative p-6 rounded-xl glass-card hover-lift cursor-pointer",
                "border border-border hover:border-primary/30 transition-all duration-300"
              )}
            >
              {/* Popular badge */}
              {reward.popular && (
                <Badge
                  className="absolute -top-2 -right-2 bg-primary/90 text-primary-foreground"
                >
                  <Flame className="w-3 h-3 mr-1" />
                  Hot
                </Badge>
              )}

              {/* Emoji icon */}
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                {reward.emoji}
              </div>

              {/* Name */}
              <h3 className="font-semibold text-sm mb-2 truncate">{reward.name}</h3>

              {/* Cost */}
              <div className="flex items-center gap-1 text-primary">
                <Coins className="w-4 h-4" />
                <span className="font-bold">{reward.coins}</span>
              </div>

              {/* Locked overlay for non-authenticated */}
              <div className="absolute inset-0 rounded-xl bg-background/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <div className="text-center">
                  <Lock className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Login to redeem</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
