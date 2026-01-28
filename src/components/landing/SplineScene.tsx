import { Suspense } from "react";
import { Gamepad2, Monitor, Trophy } from "lucide-react";

// Placeholder 3D scene with animated elements
// In production, replace with actual Spline embed
export const SplineScene = () => {
  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden glass-card">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-background" />
      
      {/* Floating elements */}
      <div className="absolute inset-0 flex items-center justify-center">
        {/* Central gaming setup illustration */}
        <div className="relative">
          {/* Main monitor */}
          <div className="relative w-64 h-40 bg-secondary rounded-lg border border-border shadow-2xl animate-float">
            <div className="absolute inset-2 bg-gradient-to-br from-primary/20 to-accent/20 rounded" />
            <div className="absolute inset-4 flex items-center justify-center">
              <Gamepad2 className="w-16 h-16 text-primary animate-pulse" />
            </div>
            {/* Screen glow */}
            <div className="absolute -inset-4 bg-primary/10 rounded-2xl blur-2xl -z-10" />
          </div>
          
          {/* Floating labels */}
          <div className="absolute -top-8 -right-8 px-3 py-1.5 rounded-full glass-card border border-primary/30 animate-bounce" style={{ animationDelay: "0.2s" }}>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 rounded-full bg-status-online" />
              <span className="text-foreground font-medium">5 Stations</span>
            </div>
          </div>
          
          <div className="absolute -bottom-4 -left-12 px-3 py-1.5 rounded-full glass-card border border-accent/30 animate-bounce" style={{ animationDelay: "0.4s" }}>
            <div className="flex items-center gap-2 text-sm">
              <Trophy className="w-4 h-4 text-accent" />
              <span className="text-foreground font-medium">Win Rewards</span>
            </div>
          </div>
          
          <div className="absolute top-1/2 -right-16 px-3 py-1.5 rounded-full glass-card border border-primary/30 animate-bounce" style={{ animationDelay: "0.6s" }}>
            <div className="flex items-center gap-2 text-sm">
              <Monitor className="w-4 h-4 text-primary" />
              <span className="text-foreground font-medium">PC & PS5</span>
            </div>
          </div>
        </div>
      </div>

      {/* Decorative particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-primary/30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              animation: `float ${3 + Math.random() * 2}s ease-in-out infinite`,
            }}
          />
        ))}
      </div>

      {/* Spline embed placeholder text */}
      <div className="absolute bottom-4 right-4 text-xs text-muted-foreground">
        {/* Replace with: <Spline scene="your-spline-url" /> */}
      </div>
    </div>
  );
};
