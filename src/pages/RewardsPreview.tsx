import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Coins, ChevronLeft, Flame, Coffee, Zap, Pizza, Clock, Gift, Shirt } from "lucide-react";
import { cn } from "@/lib/utils";

const rewards = [
  { name: "Coffee", description: "Hot brewed coffee", coins: 100, category: "drinks", popular: true, icon: Coffee, stock: -1 },
  { name: "Energy Drink", description: "Red Bull or Monster", coins: 150, category: "drinks", popular: true, icon: Zap, stock: 50 },
  { name: "Sandwich", description: "Grilled chicken sandwich", coins: 200, category: "snacks", popular: false, icon: Gift, stock: 30 },
  { name: "Pizza Slice", description: "Cheesy pepperoni slice", coins: 180, category: "snacks", popular: true, icon: Pizza, stock: 20 },
  { name: "30 Min Bonus", description: "Extra 30 minutes playtime", coins: 300, category: "playtime", popular: true, icon: Clock, stock: -1 },
  { name: "1 Hour Bonus", description: "Extra 1 hour playtime", coins: 500, category: "playtime", popular: false, icon: Clock, stock: -1 },
  { name: "Gaming Mousepad", description: "RGB gaming mousepad", coins: 1000, category: "merch", popular: false, icon: Gift, stock: 10 },
  { name: "Arcade T-Shirt", description: "Exclusive Arcade OS tee", coins: 2000, category: "merch", popular: false, icon: Shirt, stock: 5 },
];

const categories = ["all", "drinks", "snacks", "playtime", "merch"];

const RewardsPreview = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to home
            </Link>
            <Button asChild>
              <Link to="/login">Login to Redeem</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Rewards Catalog</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Earn coins by playing at our stations and redeem them for awesome rewards.
            Sign up to get 50 bonus coins!
          </p>
        </div>

        {/* Category filters */}
        <div className="flex justify-center gap-2 mb-8 flex-wrap">
          {categories.map((category) => (
            <Button
              key={category}
              variant={category === "all" ? "default" : "outline"}
              size="sm"
              className="capitalize"
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Rewards grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {rewards.map((reward, index) => (
            <div
              key={index}
              className={cn(
                "relative p-6 rounded-xl glass-card hover-lift",
                "border border-border transition-all duration-300"
              )}
            >
              {/* Popular badge */}
              {reward.popular && (
                <Badge className="absolute -top-2 -right-2 bg-primary/90 text-primary-foreground">
                  <Flame className="w-3 h-3 mr-1" />
                  Popular
                </Badge>
              )}

              {/* Icon */}
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <reward.icon className="w-7 h-7 text-primary" />
              </div>

              {/* Content */}
              <h3 className="font-semibold text-lg mb-1">{reward.name}</h3>
              <p className="text-sm text-muted-foreground mb-4">{reward.description}</p>

              {/* Cost and stock */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-primary">
                  <Coins className="w-5 h-5" />
                  <span className="font-bold text-lg">{reward.coins}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {reward.stock === -1 ? "Unlimited" : `${reward.stock} left`}
                </span>
              </div>

              {/* Category tag */}
              <Badge variant="outline" className="mt-4 capitalize">
                {reward.category}
              </Badge>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-16 p-8 rounded-2xl glass-card border border-primary/20">
          <h2 className="text-2xl font-bold mb-4">Ready to Start Earning?</h2>
          <p className="text-muted-foreground mb-6">
            Create an account and get 50 bonus coins instantly!
          </p>
          <Button asChild size="lg" className="neon-glow">
            <Link to="/login">Get Started</Link>
          </Button>
        </div>
      </main>
    </div>
  );
};

export default RewardsPreview;
