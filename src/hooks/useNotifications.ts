/**
 * useNotifications Hook
 * Manages push notifications and notification queue
 * 
 * @author Devyash Labs
 */

import { useState, useCallback } from "react";

export interface Notification {
    id: string;
    type: "coins" | "achievement" | "reward" | "session" | "rank";
    title: string;
    message: string;
    timestamp: Date;
    read: boolean;
}

const MOCK_NOTIFICATIONS: Notification[] = [
    {
        id: "1",
        type: "coins",
        title: "Daily Bonus",
        message: "You earned +50 coins for daily login!",
        timestamp: new Date(Date.now() - 1000 * 60 * 60), // 1 hour ago
        read: false,
    },
    {
        id: "2",
        type: "session",
        title: "Session Stats",
        message: "Your last session duration: 45 mins",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
        read: true,
    }
];

export function useNotifications() {
    const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);

    const markAsRead = useCallback((id: string) => {
        setNotifications(prev =>
            prev.map(n => n.id === id ? { ...n, read: true } : n)
        );
    }, []);

    const clearAll = useCallback(() => {
        setNotifications([]);
    }, []);

    const addNotification = useCallback((notification: Omit<Notification, "id" | "timestamp" | "read">) => {
        const newNotification: Notification = {
            ...notification,
            id: crypto.randomUUID(),
            timestamp: new Date(),
            read: false,
        };
        setNotifications(prev => [newNotification, ...prev]);
    }, []);

    return {
        notifications,
        unreadCount: notifications.filter(n => !n.read).length,
        markAsRead,
        clearAll,
        addNotification
    };
}
