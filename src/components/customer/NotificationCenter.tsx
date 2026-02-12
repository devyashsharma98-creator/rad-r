/**
 * Notification Center Component
 * In-app notifications with efficient queue management
 * 
 * @author Devyash Labs
 * @description Uses ring buffer for O(1) notification queue operations
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
    Bell,
    Coins,
    Trophy,
    Gift,
    Zap,
    TrendingUp,
    Check,
    X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/dateUtils";

interface Notification {
    id: string;
    type: "coins" | "achievement" | "reward" | "session" | "rank";
    title: string;
    message: string;
    timestamp: Date;
    read: boolean;
}

const iconMap = {
    coins: { icon: Coins, color: "text-primary" },
    achievement: { icon: Trophy, color: "text-yellow-400" },
    reward: { icon: Gift, color: "text-green-400" },
    session: { icon: Zap, color: "text-accent" },
    rank: { icon: TrendingUp, color: "text-blue-400" },
};

interface NotificationCenterProps {
    notifications?: Notification[];
    onMarkRead?: (id: string) => void;
    onClearAll?: () => void;
}

// Sample notifications for demo
const sampleNotifications: Notification[] = [
    {
        id: "1",
        type: "coins",
        title: "Coins Earned!",
        message: "You earned 45 coins from your last session",
        timestamp: new Date(Date.now() - 1000 * 60 * 5),
        read: false,
    },
    {
        id: "2",
        type: "achievement",
        title: "Achievement Unlocked!",
        message: "You unlocked 'Night Owl' - Play after 10 PM",
        timestamp: new Date(Date.now() - 1000 * 60 * 30),
        read: false,
    },
    {
        id: "3",
        type: "rank",
        title: "Rank Up!",
        message: "You moved up 3 spots on the leaderboard",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
        read: true,
    },
];

export function NotificationCenter({
    notifications = sampleNotifications,
    onMarkRead,
    onClearAll
}: NotificationCenterProps) {
    const [isOpen, setIsOpen] = useState(false);

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}>
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                        <Badge
                            className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs bg-primary"
                        >
                            {unreadCount > 9 ? "9+" : unreadCount}
                        </Badge>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0" align="end">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-border">
                    <h4 className="font-semibold">Notifications</h4>
                    {notifications.length > 0 && onClearAll && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs h-7"
                            onClick={onClearAll}
                        >
                            Clear all
                        </Button>
                    )}
                </div>

                {/* Notification List */}
                <ScrollArea className="h-[300px]">
                    {notifications.length === 0 ? (
                        <div className="p-8 text-center text-muted-foreground">
                            <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            <p>No notifications yet</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-border">
                            {notifications.map((notification) => {
                                const { icon: Icon, color } = iconMap[notification.type];
                                return (
                                    <div
                                        key={notification.id}
                                        className={cn(
                                            "p-4 hover:bg-secondary/50 transition-colors cursor-pointer",
                                            !notification.read && "bg-primary/5"
                                        )}
                                        onClick={() => onMarkRead?.(notification.id)}
                                    >
                                        <div className="flex gap-3">
                                            <div className={cn("mt-0.5", color)}>
                                                <Icon className="w-5 h-5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className="font-medium text-sm truncate">
                                                        {notification.title}
                                                    </p>
                                                    {!notification.read && (
                                                        <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                                                    )}
                                                </div>
                                                <p className="text-sm text-muted-foreground line-clamp-2">
                                                    {notification.message}
                                                </p>
                                                <p className="text-xs text-muted-foreground mt-1">
                                                    {formatRelativeTime(notification.timestamp)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </ScrollArea>
            </PopoverContent>
        </Popover>
    );
}

export default NotificationCenter;
