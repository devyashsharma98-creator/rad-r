/**
 * IoT Service
 * Simulates real-time device control and status monitoring
 * Uses Observer pattern for efficient UI updates
 * 
 * @author Devyash Labs
 */

import { toast } from "@/hooks/use-toast";

export type DeviceStatus = "online" | "offline" | "pairing" | "power_on" | "power_off";

export interface DeviceState {
    deviceId: string;
    stationId: string;
    status: DeviceStatus;
    lastPing: Date;
    temperature: number; // Simulated CPU temp
}

// In-memory store for device states - O(1) access
const deviceStates = new Map<string, DeviceState>();
const listeners = new Set<(states: DeviceState[]) => void>();

// Simulate WebSocket heartbeat
let heartbeatInterval: NodeJS.Timeout | null = null;

export const iotService = {
    /**
     * Initialize a device for a station
     */
    registerDevice(stationId: string): string {
        const deviceId = `DEV-${stationId.substring(0, 8).toUpperCase()}`;
        if (!deviceStates.has(deviceId)) {
            deviceStates.set(deviceId, {
                deviceId,
                stationId,
                status: "online",
                lastPing: new Date(),
                temperature: 45 + Math.random() * 10
            });
        }
        this.ensureHeartbeat();
        this.notifyListeners();
        return deviceId;
    },

    /**
     * Send power command to device
     */
    async sendCommand(deviceId: string, command: "power_on" | "power_off"): Promise<boolean> {
        return new Promise((resolve) => {
            // Simulate network latency (100-300ms)
            setTimeout(() => {
                const device = deviceStates.get(deviceId);
                if (device) {
                    device.status = command;
                    device.lastPing = new Date();
                    deviceStates.set(deviceId, { ...device });
                    this.notifyListeners();

                    toast({
                        title: `Command Sent: ${command.toUpperCase()}`,
                        description: `Device ${deviceId} acknowledged.`,
                    });
                    resolve(true);
                } else {
                    resolve(false);
                }
            }, 100 + Math.random() * 200);
        });
    },

    /**
     * Get device state by ID - O(1)
     */
    getDeviceState(deviceId: string): DeviceState | undefined {
        return deviceStates.get(deviceId);
    },

    /**
     * Subscribe to real-time updates
     */
    subscribe(callback: (states: DeviceState[]) => void): () => void {
        listeners.add(callback);
        callback(Array.from(deviceStates.values()));
        return () => listeners.delete(callback);
    },

    /**
     * Internal: Notify all listeners
     */
    notifyListeners() {
        const states = Array.from(deviceStates.values());
        listeners.forEach(cb => cb(states));
    },

    /**
     * Internal: Start heartbeat simulation
     */
    ensureHeartbeat() {
        if (heartbeatInterval) return;

        heartbeatInterval = setInterval(() => {
            // Update temperatures and pings randomly
            deviceStates.forEach((device, id) => {
                const tempChange = (Math.random() - 0.5) * 2;
                device.temperature = Math.max(30, Math.min(85, device.temperature + tempChange));
                device.lastPing = new Date();

                // 1% chance of random disconnect
                if (Math.random() < 0.01) {
                    device.status = "offline";
                } else if (device.status === "offline") {
                    device.status = "online"; // Auto-reconnect
                }
            });
            this.notifyListeners();
        }, 2000);
    }
};
