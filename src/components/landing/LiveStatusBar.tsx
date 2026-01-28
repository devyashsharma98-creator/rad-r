import { Monitor, Clock, Gift, Calendar } from "lucide-react";

export const LiveStatusBar = () => {
  return (
    <div className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-3 gap-6 overflow-x-auto scrollbar-hide">
          {/* Stations Available */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-2 h-2 rounded-full bg-status-online pulse-dot" />
            <Monitor className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm">
              <span className="font-semibold text-foreground">5/12</span>
              <span className="text-muted-foreground ml-1">Stations Open</span>
            </span>
          </div>

          {/* Peak Time */}
          <div className="flex items-center gap-2 shrink-0">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm">
              <span className="text-muted-foreground">Peak:</span>
              <span className="font-semibold text-foreground ml-1">7pm - 10pm</span>
            </span>
          </div>

          {/* Today's Special */}
          <div className="flex items-center gap-2 shrink-0">
            <Gift className="w-4 h-4 text-primary" />
            <span className="text-sm">
              <span className="text-muted-foreground">Today:</span>
              <span className="font-semibold text-primary ml-1">2x Coins on PS5!</span>
            </span>
          </div>

          {/* Next Event */}
          <div className="flex items-center gap-2 shrink-0">
            <Calendar className="w-4 h-4 text-accent" />
            <span className="text-sm">
              <span className="text-muted-foreground">Next:</span>
              <span className="font-semibold text-accent ml-1">Tournament Sat 8pm</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
