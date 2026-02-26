import { Monitor, Clock, Gift, Calendar } from "lucide-react";

export const LiveStatusBar = () => {
  return (
    <div className="sticky top-0 z-50 bg-white/90 dark:bg-black/80 backdrop-blur-lg border-b border-gray-200 dark:border-red-900/30">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-3 gap-6 overflow-x-auto scrollbar-hide">
          {/* Stations Available */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-2 h-2 rounded-full bg-emerald-500 pulse-dot" />
            <Monitor className="w-4 h-4 text-gray-400 dark:text-muted-foreground" />
            <span className="text-sm">
              <span className="font-semibold text-gray-900 dark:text-foreground">5/12</span>
              <span className="text-gray-500 dark:text-muted-foreground ml-1">Stations Open</span>
            </span>
          </div>

          {/* Peak Time */}
          <div className="flex items-center gap-2 shrink-0">
            <Clock className="w-4 h-4 text-gray-400 dark:text-muted-foreground" />
            <span className="text-sm">
              <span className="text-gray-500 dark:text-muted-foreground">Peak:</span>
              <span className="font-semibold text-gray-900 dark:text-foreground ml-1">7pm - 10pm</span>
            </span>
          </div>

          {/* Today's Special */}
          <div className="flex items-center gap-2 shrink-0">
            <Gift className="w-4 h-4 text-red-500 dark:text-primary" />
            <span className="text-sm">
              <span className="text-gray-500 dark:text-muted-foreground">Today:</span>
              <span className="font-semibold text-red-500 dark:text-primary ml-1">2x Coins on PS5!</span>
            </span>
          </div>

          {/* Next Event */}
          <div className="flex items-center gap-2 shrink-0">
            <Calendar className="w-4 h-4 text-teal-500 dark:text-accent" />
            <span className="text-sm">
              <span className="text-gray-500 dark:text-muted-foreground">Next:</span>
              <span className="font-semibold text-teal-600 dark:text-accent ml-1">Tournament Sat 8pm</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
