/**
 * Hardware Service
 * Controls real IoT devices (Smart Plugs, ESP32, etc.)
 * Integrates with the existing IoT service
 */

import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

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

// Device IP mapping (in production, fetch from database)
const DEVICE_IPS: Record<string, string> = {
  'DEV-001': '192.168.100.101',  // Gaming PC 1
  'DEV-002': '192.168.100.102',  // Gaming PC 2
  'DEV-003': '192.168.100.103',  // Gaming PC 3
  'DEV-004': '192.168.100.104',  // Gaming PC 4
  'DEV-005': '192.168.100.105',  // PlayStation 1
  'DEV-006': '192.168.100.106',  // PlayStation 2
  'DEV-007': '192.168.100.107',  // Xbox 1
  'DEV-008': '192.168.100.108',  // VR Station
};

export const hardwareService = {
  
  /**
   * Control smart plug via HTTP API (Tasmota firmware)
   */
  async controlSmartPlug(deviceId: string, action: 'on' | 'off'): Promise<boolean> {
    const deviceIp = DEVICE_IPS[deviceId];
    
    if (!deviceIp) {
      console.error(`No IP configured for device: ${deviceId}`);
      return false;
    }

    try {
      // For Tasmota firmware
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
      
      // Tasmota returns: {"POWER":"ON"} or {"POWER":"OFF"}
      const success = data.POWER?.toUpperCase() === action.toUpperCase();
      
      if (success) {
        // Update database
        await this.updateDeviceState(deviceId, action === 'on');
      }
      
      return success;
      
    } catch (error) {
      console.error(`Failed to control device ${deviceId}:`, error);
      
      // Mark device as offline
      await this.updateDeviceStatus(deviceId, 'offline');
      
      return false;
    }
  },

  /**
   * Control device via MQTT (for ESP32)
   */
  async controlViaMQTT(deviceId: string, command: string): Promise<boolean> {
    try {
      // In production, use a proper MQTT client library
      // This is a placeholder for MQTT integration
      
      const response = await fetch('/api/mqtt/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId,
          command,
          timestamp: Date.now()
        })
      });
      
      return response.ok;
    } catch (error) {
      console.error('MQTT control failed:', error);
      return false;
    }
  },

  /**
   * Get device status from smart plug
   */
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

  /**
   * Wake-on-LAN for PCs
   */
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

  /**
   * Update device power state in database
   */
  async updateDeviceState(deviceId: string, powerState: boolean): Promise<void> {
    const { error } = await supabase
      .from('devices')
      .update({
        power_state: powerState,
        last_heartbeat: new Date().toISOString(),
        status: 'online'
      })
      .eq('device_code', deviceId);

    if (error) {
      console.error('Failed to update device state:', error);
    }
  },

  /**
   * Update device status in database
   */
  async updateDeviceStatus(
    deviceId: string, 
    status: 'online' | 'offline' | 'pairing'
  ): Promise<void> {
    const { error } = await supabase
      .from('devices')
      .update({ status })
      .eq('device_code', deviceId);

    if (error) {
      console.error('Failed to update device status:', error);
    }
  },

  /**
   * Get all devices with current status
   */
  async getAllDevices(): Promise<HardwareDevice[]> {
    const { data, error } = await supabase
      .from('devices')
      .select(`
        *,
        station:stations(name)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Failed to fetch devices:', error);
      return [];
    }

    // Enrich with real-time status
    const devicesWithStatus = await Promise.all(
      (data || []).map(async (device) => {
        const status = await this.getDeviceStatus(device.device_code);
        return {
          ...device,
          power_state: status.power,
          status: (status.online ? 'online' : 'offline') as 'online' | 'offline' | 'pairing',
          signal_strength: status.signal,
        };
      })
    );

    return devicesWithStatus;
  },

  /**
   * Test device connection
   */
  async testDevice(deviceId: string): Promise<boolean> {
    toast({
      title: 'Testing Device',
      description: `Sending test command to ${deviceId}...`,
    });

    // Turn on for 2 seconds, then off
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

  /**
   * Pair new device
   */
  async pairDevice(
    deviceCode: string, 
    deviceName: string, 
    stationId: string,
    deviceIp?: string
  ): Promise<boolean> {
    try {
      // Test connection first
      if (deviceIp) {
        const isReachable = await this.testConnection(deviceIp);
        if (!isReachable) {
          throw new Error('Device not reachable at specified IP');
        }
      }

      // Add to database
      const { error } = await supabase
        .from('devices')
        .insert({
          device_code: deviceCode,
          device_name: deviceName,
          station_id: stationId,
          device_ip: deviceIp,
          status: 'online',
          power_state: false,
        });

      if (error) throw error;

      // Update station with device reference
      await supabase
        .from('stations')
        .update({ device_id: deviceCode })
        .eq('id', stationId);

      return true;
    } catch (error) {
      console.error('Failed to pair device:', error);
      return false;
    }
  },

  /**
   * Test if device is reachable
   */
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

  /**
   * Bulk control all devices
   */
  async controlAllDevices(action: 'on' | 'off'): Promise<{
    success: number;
    failed: number;
  }> {
    const devices = await this.getAllDevices();
    const results = await Promise.all(
      devices.map(device => 
        this.controlSmartPlug(device.device_code, action)
      )
    );

    const success = results.filter(r => r).length;
    const failed = results.length - success;

    return { success, failed };
  },

  /**
   * Start heartbeat monitoring
   */
  startHeartbeatMonitoring(intervalMs: number = 30000): () => void {
    const checkDevices = async () => {
      const devices = await this.getAllDevices();
      
      for (const device of devices) {
        const status = await this.getDeviceStatus(device.device_code);
        
        if (!status.online && device.status === 'online') {
          // Device went offline
          await this.updateDeviceStatus(device.device_code, 'offline');
          
          toast({
            title: 'Device Offline',
            description: `${device.device_name} is not responding`,
            variant: 'destructive'
          });
        } else if (status.online && device.status === 'offline') {
          // Device came back online
          await this.updateDeviceStatus(device.device_code, 'online');
        }
      }
    };

    // Check immediately
    checkDevices();
    
    // Then check periodically
    const interval = setInterval(checkDevices, intervalMs);
    
    // Return cleanup function
    return () => clearInterval(interval);
  }
};

export default hardwareService;
