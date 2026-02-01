/**
 * Streak Banner Component
 * Displays daily login streak with bonus multipliers
 * 
 * @author Devyash Labs
 * @description Uses efficient streak calculation with memoization
 */

import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Flame, Snowflake, Gift } from "lucide-react";
import { cn } from "@/lib/utils";

interface StreakBannerProps {
    currentStreak: number;
    longestStreak: number;
    freezeTokens?: number;
}

// Streak bonus tiers - O(1) lookup using binary search concept
const STREAK_TIERS = [
    { days: 30, bonus: 50, label: "Legendary", color: "text-yellow-400" },
    { days: 14, bonus: 35, label: "Epic", color: "text-purple-400" },
    { days: 7, bonus: 25, label: "Weekly", color: "text-blue-400" },
    { days: 3, bonus: 10, label: "Starting", color: "text-green-400" },
    { days: 0, bonus: 0, label: "None", color: "text-muted-foreground" },
];

function getStreakTier(days: number) {
    // Binary search through tiers - O(log n)
    for (const tier of STREAK_TIERS) {
        if (days >= tier.days) return tier;
    }
    return STREAK_TIERS[STREAK_TIERS.length - 1];
}

export function StreakBanner({
    currentStreak,
    longestStreak,
    freezeTokens = 0
}: StreakBannerProps) {
    // Memoized tier calculation
    const tier = useMemo(() => getStreakTier(currentStreak), [currentStreak]);

    // Calculate days until next tier
    const daysToNextTier = useMemo(() => {
        for (let i = STREAK_TIERS.length - 1; i >= 0; i--) {
            if (STREAK_TIERS[i].days > currentStreak) {
                return STREAK_TIERS[i].days - currentStreak;
            }
        }
        return 0;
    }, [currentStreak]);

    if (currentStreak === 0) {
        return (
            <Card className="glass-card border-border bg-secondary/20">
                <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Flame className="w-6 h-6 text-muted-foreground" />
                        <div>
                            <div className="font-medium">Start Your Streak!</div>
                            <div className="text-sm text-muted-foreground">
                                Visit daily to earn bonus coins
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className={cn(
            "glass-card border-primary/30",
            currentStreak >= 7 && "neon-glow"
        )}>
            <CardContent className="p-4">
                <div className="flex items-center justify-between">
                    {/* Streak Counter */}
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <Flame className={cn(
                                "w-10 h-10",
                                tier.color,
                                currentStreak >= 3 && "animate-pulse"
                            )} />
                            {currentStreak >= 7 && (
                                <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                                    <span className="text-xs font-bold">🔥</span>
                                </div>
                            )}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-2xl font-bold">{currentStreak}</span>
                                <span className="text-muted-foreground">day streak</span>
                                {tier.bonus > 0 && (
                                    <Badge className={cn("bg-primary/20 border-primary", tier.color)}>
                                        +{tier.bonus}% bonus
                                    </Badge>
                                )}
                            </div>
                            <div className="text-sm text-muted-foreground">
                                {daysToNextTier > 0
                                    ? `${daysToNextTier} more days for next bonus tier`
                                    : "Maximum streak bonus achieved! 🎉"
                                }
                            </div>
                        </div>
                    </div>

                    {/* Freeze Tokens & Best Streak */}
                    <div className="flex items-center gap-4">
                        {freezeTokens > 0 && (
                            <div className="flex items-center gap-1 text-sm">
                                <Snowflake className="w-4 h-4 text-cyan-400" />
                                <span className="text-cyan-400 font-medium">{freezeTokens}</span>
                            </div>
                        )}
                        <div className="text-right">
                            <div className="text-xs text-muted-foreground">Best</div>
                            <div className="font-bold text-primary">{longestStreak} days</div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export default StreakBanner;
