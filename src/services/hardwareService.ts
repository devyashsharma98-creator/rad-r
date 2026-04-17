/**
 * Hardware Service - Appwrite
 * Controls real IoT devices (Smart Plugs, ESP32, etc.)
 */

import { databases } from "@/integrations/appwrite/client";
import { APPWRITE_CONFIG, Device, Station } from "@/integrations/appwrite/types";
import { Query } from "appwrite";
import { toast } from "@/hooks/use-toast";

const COLLECTIONS = APPWRITE_CONFIG.COLLECTIONS;
const DB_ID = APPWRITE_CONFIG.DATABASE_ID;

export interface HardwareDevice {
  id: string;
  device_code: string;
  device_name: string;
  device_ip?: string;
  mac_address?: string;
  station_id?: string;
  power_state: boolean;
  status: 'online' | 'offline' | 'pairing';
  last_heartbeat?: string;
  signal_strength?: number;
}

const DEVICE_IPS: Record<string, string> = {
  'DEV-001': '192.168.100.101',
  'DEV-002': '192.168.100.102',
  'DEV-003': '192.168.100.103',
  'DEV-004': '192.168.100.104',
  'DEV-005': '192.168.100.105',
  'DEV-006': '192.168.100.106',
  'DEV-007': '192.168.100.107',
  'DEV-008': '192.168.100.108',
};

export const hardwareService = {
  async controlSmartPlug(deviceId: string, action: 'on' | 'off'): Promise<boolean> {
    const deviceIp = DEVICE_IPS[deviceId];
    
    if (!deviceIp) {
      console.error(`No IP configured for device: ${deviceId}`);
      return false;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      
      const response = await fetch(
        `http://${deviceIp}/cm?cmnd=Power${action.toUpperCase()}`,
        {
          method: 'GET',
          signal: controller.signal,
        }
      );
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const data = await response.json();
      const success = data.POWER?.toUpperCase() === action.toUpperCase();
      
      if (success) {
        await this.updateDeviceState(deviceId, action === 'on');
      }
      
      return success;
    } catch (error) {
      console.error(`Failed to control device ${deviceId}:`, error);
      await this.updateDeviceStatus(deviceId, 'offline');
      return false;
    }
  },

  async controlViaMQTT(deviceId: string, command: string): Promise<boolean> {
    try {
      const response = await fetch('/api/mqtt/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId, command, timestamp: Date.now() })
      });
      return response.ok;
    } catch (error) {
      console.error('MQTT control failed:', error);
      return false;
    }
  },

  async getDeviceStatus(deviceId: string): Promise<{
    power: boolean;
    online: boolean;
    signal?: number;
    temperature?: number;
  }> {
    const deviceIp = DEVICE_IPS[deviceId];
    
    if (!deviceIp) {
      return { power: false, online: false };
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      
      const response = await fetch(
        `http://${deviceIp}/cm?cmnd=Status`,
        { signal: controller.signal }
      );
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error('Device not responding');
      }
      
      const data = await response.json();
      
      return {
        power: data.Status?.Power === 1 || data.Status?.Power === 'ON',
        online: true,
        signal: data.Status?.Wifi?.Signal,
        temperature: data.Status?.STS?.Temperature
      };
    } catch {
      return { power: false, online: false };
    }
  },

  async wakeOnLAN(macAddress: string): Promise<boolean> {
    try {
      const response = await fetch('/api/wol', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ macAddress })
      });
      return response.ok;
    } catch (error) {
      console.error('Wake-on-LAN failed:', error);
      return false;
    }
  },

  async updateDeviceState(deviceId: string, powerState: boolean): Promise<void> {
    try {
      const devices = await databases.listDocuments<Device>(DB_ID, COLLECTIONS.devices, [
        Query.equal('device_code', deviceId),
        Query.limit(1),
      ]);
      
      if (devices.documents?.[0]) {
        await databases.updateDocument(DB_ID, COLLECTIONS.devices, devices.documents[0].$id, {
          power_state: powerState,
          last_heartbeat: new Date().toISOString(),
          status: 'online'
        });
      }
    } catch (error) {
      console.error('Failed to update device state:', error);
    }
  },

  async updateDeviceStatus(deviceId: string, status: 'online' | 'offline' | 'pairing'): Promise<void> {
    try {
      const devices = await databases.listDocuments<Device>(DB_ID, COLLECTIONS.devices, [
        Query.equal('device_code', deviceId),
        Query.limit(1),
      ]);
      
      if (devices.documents?.[0]) {
        await databases.updateDocument(DB_ID, COLLECTIONS.devices, devices.documents[0].$id, { status });
      }
    } catch (error) {
      console.error('Failed to update device status:', error);
    }
  },

  async getAllDevices(): Promise<HardwareDevice[]> {
    try {
      const result = await databases.listDocuments<Device>(DB_ID, COLLECTIONS.devices, [
        Query.orderDesc('created_at'),
      ]);

      const devicesWithStatus = await Promise.all(
        (result.documents || []).map(async (device) => {
          const status = await this.getDeviceStatus(device.device_code);
          return {
            id: device.$id,
            device_code: device.device_code,
            device_name: device.device_name || '',
            station_id: device.station_id,
            power_state: status.power,
            status: (status.online ? 'online' : 'offline') as 'online' | 'offline' | 'pairing',
            last_heartbeat: device.last_heartbeat,
            signal_strength: status.signal,
          };
        })
      );

      return devicesWithStatus;
    } catch (error) {
      console.error('Failed to fetch devices:', error);
      return [];
    }
  },

  async testDevice(deviceId: string): Promise<boolean> {
    toast({
      title: 'Testing Device',
      description: `Sending test command to ${deviceId}...`,
    });

    const onSuccess = await this.controlSmartPlug(deviceId, 'on');
    
    if (onSuccess) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      await this.controlSmartPlug(deviceId, 'off');
      
      toast({
        title: 'Test Complete',
        description: `${deviceId} responded successfully!`,
      });
      return true;
    } else {
      toast({
        title: 'Test Failed',
        description: `${deviceId} did not respond. Check network connection.`,
        variant: 'destructive'
      });
      return false;
    }
  },

  async pairDevice(deviceCode: string, deviceName: string, stationId: string, deviceIp?: string): Promise<boolean> {
    try {
      if (deviceIp) {
        const isReachable = await this.testConnection(deviceIp);
        if (!isReachable) {
          throw new Error('Device not reachable at specified IP');
        }
      }

      const device = await databases.createDocument(DB_ID, COLLECTIONS.devices, 'unique()', {
        device_code: deviceCode,
        device_name: deviceName,
        station_id: stationId,
        status: 'online',
        power_state: false,
      });

      const stations = await databases.listDocuments<Station>(DB_ID, COLLECTIONS.stations, [
        Query.equal('$id', stationId),
        Query.limit(1),
      ]);

      if (stations.documents?.[0]) {
        await databases.updateDocument(DB_ID, COLLECTIONS.stations, stationId, { device_id: device.$id });
      }

      return true;
    } catch (error) {
      console.error('Failed to pair device:', error);
      return false;
    }
  },

  async testConnection(deviceIp: string): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      
      const response = await fetch(
        `http://${deviceIp}/cm?cmnd=Status`,
        { signal: controller.signal }
      );
      
      clearTimeout(timeoutId);
      return response.ok;
    } catch {
      return false;
    }
  },

  async controlAllDevices(action: 'on' | 'off'): Promise<{ success: number; failed: number }> {
    const devices = await this.getAllDevices();
    const results = await Promise.all(
      devices.map(device => this.controlSmartPlug(device.device_code, action))
    );

    const success = results.filter(r => r).length;
    const failed = results.length - success;

    return { success, failed };
  },

  startHeartbeatMonitoring(intervalMs: number = 30000): () => void {
    const checkDevices = async () => {
      const devices = await this.getAllDevices();
      
      for (const device of devices) {
        const status = await this.getDeviceStatus(device.device_code);
        
        if (!status.online && device.status === 'online') {
          await this.updateDeviceStatus(device.device_code, 'offline');
          toast({
            title: 'Device Offline',
            description: `${device.device_name} is not responding`,
            variant: 'destructive'
          });
        } else if (status.online && device.status === 'offline') {
          await this.updateDeviceStatus(device.device_code, 'online');
        }
      }
    };

    checkDevices();
    const interval = setInterval(checkDevices, intervalMs);
    return () => clearInterval(interval);
  }
};

export default hardwareService;
