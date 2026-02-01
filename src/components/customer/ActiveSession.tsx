/**
 * Active Session Component
 * Real-time session tracking with optimized timer
 * 
 * @author Devyash Labs
 * @description Uses efficient single-interval timer pattern
 */

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Zap, Clock, Coins, Monitor, TrendingUp } from "lucide-react";
import { useSessionTimer } from "@/hooks/useSessions";
import { calculateBill, getDurationMinutes } from "@/services";

interface ActiveSessionProps {
    session?: {
        id: string;
        stationName: string;
        stationType: string;
        startTime: Date;
        userId: string;
    } | null;
}

export function ActiveSession({ session }: ActiveSessionProps) {
    const elapsed = useSessionTimer(session?.startTime);

    // Memoized bill calculation - recalculates only when elapsed changes
    const { estimatedBill, estimatedCoins } = useMemo(() => {
        if (!session) return { estimatedBill: 0, estimatedCoins: 0 };
        const minutes = getDurationMinutes(session.startTime);
        return calculateBill(session.stationType, minutes);
    }, [session, elapsed]);

    if (!session) {
        return (
            <Card className="glass-card border-border/50 bg-secondary/20">
                <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Zap className="w-5 h-5 text-muted-foreground" />
                            No Active Session
                        </CardTitle>
                        <Badge variant="outline" className="border-muted-foreground text-muted-foreground">
                            IDLE
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">
                        Visit the cafe and start a gaming session to earn coins!
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="glass-card border-accent/50 bg-accent/5 neon-glow">
            <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Zap className="w-5 h-5 text-accent animate-pulse" />
                        Active Session
                    </CardTitle>
                    <Badge className="bg-accent text-accent-foreground animate-pulse">
                        LIVE
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Station Info */}
                <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30">
                    <Monitor className="w-8 h-8 text-primary" />
                    <div>
                        <div className="font-semibold">{session.stationName}</div>
                        <div className="text-sm text-muted-foreground">{session.stationType}</div>
                    </div>
                </div>

                {/* Live Stats */}
                <div className="grid grid-cols-3 gap-4">
                    {/* Timer */}
                    <div className="text-center p-3 rounded-lg bg-secondary/30">
                        <Clock className="w-5 h-5 mx-auto mb-1 text-blue-400" />
                        <div className="text-2xl font-mono font-bold text-blue-400">
                            {elapsed || "00:00"}
                        </div>
                        <div className="text-xs text-muted-foreground">Duration</div>
                    </div>

                    {/* Coins Earning */}
                    <div className="text-center p-3 rounded-lg bg-secondary/30">
                        <Coins className="w-5 h-5 mx-auto mb-1 text-primary animate-bounce" />
                        <div className="text-2xl font-bold text-primary counter-animate">
                            +{estimatedCoins}
                        </div>
                        <div className="text-xs text-muted-foreground">Coins</div>
                    </div>

                    {/* Bill Estimate */}
                    <div className="text-center p-3 rounded-lg bg-secondary/30">
                        <TrendingUp className="w-5 h-5 mx-auto mb-1 text-green-400" />
                        <div className="text-2xl font-bold text-green-400">
                            ₹{estimatedBill}
                        </div>
                        <div className="text-xs text-muted-foreground">Est. Bill</div>
                    </div>
                </div>

                {/* Coin Rate Info */}
                <div className="text-center text-sm text-muted-foreground">
                    Earning <span className="text-primary font-semibold">1 coin/min</span>
                </div>
            </CardContent>
        </Card>
    );
}

export default ActiveSession;
