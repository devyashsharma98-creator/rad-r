/**
 * Quick Actions Component
 * One-tap action shortcuts for dashboard
 * 
 * @author Devyash Labs
 */

import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    CalendarPlus,
    Gift,
    Trophy,
    Share2,
    Gamepad2,
    Zap
} from "lucide-react";

interface QuickAction {
    icon: React.ElementType;
    label: string;
    description: string;
    href: string;
    color: string;
    external?: boolean;
}

const actions: QuickAction[] = [
    {
        icon: CalendarPlus,
        label: "Book Station",
        description: "Reserve your spot",
        href: "/#stations",
        color: "text-blue-400 bg-blue-400/10 hover:bg-blue-400/20",
    },
    {
        icon: Gift,
        label: "Rewards",
        description: "Redeem coins",
        href: "/app/rewards",
        color: "text-primary bg-primary/10 hover:bg-primary/20",
    },
    {
        icon: Trophy,
        label: "Leaderboard",
        description: "Check your rank",
        href: "/app/leaderboard",
        color: "text-yellow-400 bg-yellow-400/10 hover:bg-yellow-400/20",
    },
    {
        icon: Share2,
        label: "Refer Friends",
        description: "+100 coins each",
        href: "/app/referrals",
        color: "text-green-400 bg-green-400/10 hover:bg-green-400/20",
    },
];

export function QuickActions() {
    return (
        <Card className="glass-card border-border">
            <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                    <Zap className="w-5 h-5 text-primary" />
                    Quick Actions
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                    {actions.map((action) => (
                        <Link
                            key={action.label}
                            to={action.href}
                            className={`
                p-3 sm:p-4 rounded-xl border border-border transition-all
                hover-lift cursor-pointer
                ${action.color}
              `}
                        >
                            <action.icon className="w-5 h-5 sm:w-6 sm:h-6 mb-1 sm:mb-2" />
                            <div className="font-medium text-sm sm:text-foreground">{action.label}</div>
                            <div className="text-[10px] sm:text-xs text-muted-foreground">{action.description}</div>
                        </Link>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}

export default QuickActions;
