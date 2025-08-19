import {BluetoothModule} from 'react-native-bluetooth-classic';
import {PermissionsAndroid, Platform} from 'react-native';

class BluetoothService {
  constructor() {
    this.connectedDevice = null;
    this.isScanning = false;
    this.listeners = [];
  }

  // Request necessary permissions for Bluetooth
  async requestPermissions() {
    if (Platform.OS === 'android') {
      const permissions = [
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ];

      const granted = await PermissionsAndroid.requestMultiple(permissions);
      
      return Object.values(granted).every(
        permission => permission === PermissionsAndroid.RESULTS.GRANTED
      );
    }
    return true;
  }

  // Check if Bluetooth is enabled
  async isBluetoothEnabled() {
    try {
      return await BluetoothModule.isBluetoothEnabled();
    } catch (error) {
      console.error('Error checking Bluetooth status:', error);
      return false;
    }
  }

  // Enable Bluetooth
  async enableBluetooth() {
    try {
      return await BluetoothModule.requestBluetoothEnabled();
    } catch (error) {
      console.error('Error enabling Bluetooth:', error);
      return false;
    }
  }

  // Start scanning for devices
  async startDeviceDiscovery() {
    try {
      this.isScanning = true;
      const devices = await BluetoothModule.startDiscovery();
      return devices;
    } catch (error) {
      console.error('Error starting device discovery:', error);
      this.isScanning = false;
      return [];
    }
  }

  // Stop scanning for devices
  async stopDeviceDiscovery() {
    try {
      this.isScanning = false;
      return await BluetoothModule.cancelDiscovery();
    } catch (error) {
      console.error('Error stopping device discovery:', error);
      return false;
    }
  }

  // Get paired devices
  async getPairedDevices() {
    try {
      return await BluetoothModule.getBondedDevices();
    } catch (error) {
      console.error('Error getting paired devices:', error);
      return [];
    }
  }

  // Connect to a specific device
  async connectToDevice(device) {
    try {
      const connection = await BluetoothModule.connectToDevice(device.address);
      if (connection) {
        this.connectedDevice = device;
        this.notifyListeners('connected', device);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error connecting to device:', error);
      return false;
    }
  }

  // Disconnect from current device
  async disconnect() {
    try {
      if (this.connectedDevice) {
        await BluetoothModule.disconnectDevice(this.connectedDevice.address);
        const device = this.connectedDevice;
        this.connectedDevice = null;
        this.notifyListeners('disconnected', device);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error disconnecting device:', error);
      return false;
    }
  }

  // Send data to connected device
  async sendData(data) {
    try {
      if (!this.connectedDevice) {
        throw new Error('No device connected');
      }
      
      const message = typeof data === 'string' ? data : JSON.stringify(data);
      return await BluetoothModule.writeToDevice(this.connectedDevice.address, message);
    } catch (error) {
      console.error('Error sending data:', error);
      return false;
    }
  }

  // Listen for incoming data
  async startListening() {
    try {
      if (!this.connectedDevice) {
        throw new Error('No device connected');
      }

      BluetoothModule.onDeviceRead((data) => {
        this.notifyListeners('dataReceived', data);
      });

      return true;
    } catch (error) {
      console.error('Error starting to listen:', error);
      return false;
    }
  }

  // Add event listener
  addListener(callback) {
    this.listeners.push(callback);
  }

  // Remove event listener
  removeListener(callback) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  // Notify all listeners
  notifyListeners(event, data) {
    this.listeners.forEach(listener => {
      try {
        listener(event, data);
      } catch (error) {
        console.error('Error in listener:', error);
      }
    });
  }

  // Get current connection status
  isConnected() {
    return this.connectedDevice !== null;
  }

  // Get connected device info
  getConnectedDevice() {
    return this.connectedDevice;
  }

  // Smart glasses specific commands
  async sendGlassesCommand(command, params = {}) {
    const commandData = {
      command,
      params,
      timestamp: Date.now(),
    };
    
    return await this.sendData(commandData);
  }

  // Predefined glasses commands
  async displayText(text, duration = 5000) {
    return await this.sendGlassesCommand('display_text', { text, duration });
  }

  async displayImage(imageData) {
    return await this.sendGlassesCommand('display_image', { imageData });
  }

  async takePicture() {
    return await this.sendGlassesCommand('take_picture');
  }

  async startRecording() {
    return await this.sendGlassesCommand('start_recording');
  }

  async stopRecording() {
    return await this.sendGlassesCommand('stop_recording');
  }

  async setBrightness(level) {
    return await this.sendGlassesCommand('set_brightness', { level });
  }

  async setVolume(level) {
    return await this.sendGlassesCommand('set_volume', { level });
  }

  async showNotification(title, message) {
    return await this.sendGlassesCommand('show_notification', { title, message });
  }
}

export default new BluetoothService();