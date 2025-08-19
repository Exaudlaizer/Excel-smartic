import BluetoothService from '../services/BluetoothService';
import ErrorHandler from './ErrorHandler';

class ConnectionManager {
  constructor() {
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 3;
    this.reconnectDelay = 5000; // 5 seconds
    this.isReconnecting = false;
    this.lastConnectedDevice = null;
    this.connectionHealthCheck = null;
    this.listeners = [];
  }

  // Start monitoring connection health
  startConnectionMonitoring() {
    if (this.connectionHealthCheck) {
      clearInterval(this.connectionHealthCheck);
    }

    this.connectionHealthCheck = setInterval(() => {
      this.checkConnectionHealth();
    }, 10000); // Check every 10 seconds
  }

  // Stop monitoring connection health
  stopConnectionMonitoring() {
    if (this.connectionHealthCheck) {
      clearInterval(this.connectionHealthCheck);
      this.connectionHealthCheck = null;
    }
  }

  // Check if the connection is still alive
  async checkConnectionHealth() {
    if (!BluetoothService.isConnected()) {
      return;
    }

    try {
      // Send a ping command to check if device is responsive
      const success = await BluetoothService.sendGlassesCommand('ping');
      if (!success) {
        console.warn('Device ping failed, connection may be unstable');
        this.handleConnectionIssue();
      }
    } catch (error) {
      console.error('Connection health check failed:', error);
      this.handleConnectionIssue();
    }
  }

  // Handle connection issues
  async handleConnectionIssue() {
    const connectedDevice = BluetoothService.getConnectedDevice();
    if (connectedDevice) {
      this.lastConnectedDevice = connectedDevice;
      await BluetoothService.disconnect();
      this.attemptReconnection();
    }
  }

  // Attempt to reconnect to the last device
  async attemptReconnection() {
    if (this.isReconnecting || !this.lastConnectedDevice) {
      return;
    }

    this.isReconnecting = true;
    this.reconnectAttempts = 0;

    ErrorHandler.showInfo(
      'Reconnecting',
      `Attempting to reconnect to ${this.lastConnectedDevice.name}`
    );

    this.notifyListeners('reconnecting', this.lastConnectedDevice);

    while (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      
      try {
        console.log(`Reconnection attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
        
        const success = await BluetoothService.connectToDevice(this.lastConnectedDevice);
        
        if (success) {
          this.reconnectAttempts = 0;
          this.isReconnecting = false;
          
          ErrorHandler.showSuccess(
            'Reconnected',
            `Successfully reconnected to ${this.lastConnectedDevice.name}`
          );
          
          this.notifyListeners('reconnected', this.lastConnectedDevice);
          return;
        }
      } catch (error) {
        console.error(`Reconnection attempt ${this.reconnectAttempts} failed:`, error);
      }

      // Wait before next attempt
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        await this.delay(this.reconnectDelay);
      }
    }

    // All reconnection attempts failed
    this.isReconnecting = false;
    this.lastConnectedDevice = null;
    
    ErrorHandler.handleConnectionError(
      new Error('Reconnection failed'),
      this.lastConnectedDevice?.name
    );
    
    this.notifyListeners('reconnectionFailed', this.lastConnectedDevice);
  }

  // Enhanced connection with retry logic
  async connectWithRetry(device, maxAttempts = 3) {
    let attempts = 0;
    
    while (attempts < maxAttempts) {
      attempts++;
      
      try {
        console.log(`Connection attempt ${attempts}/${maxAttempts} to ${device.name}`);
        
        const success = await BluetoothService.connectToDevice(device);
        
        if (success) {
          this.lastConnectedDevice = device;
          this.reconnectAttempts = 0;
          this.startConnectionMonitoring();
          
          ErrorHandler.showSuccess(
            'Connected',
            `Successfully connected to ${device.name}`
          );
          
          return true;
        }
      } catch (error) {
        console.error(`Connection attempt ${attempts} failed:`, error);
        ErrorHandler.handleBluetoothError(error, `(Attempt ${attempts})`);
      }

      // Wait before next attempt (except for the last attempt)
      if (attempts < maxAttempts) {
        await this.delay(2000); // 2 seconds between attempts
      }
    }

    ErrorHandler.handleBluetoothError(
      new Error('All connection attempts failed'),
      'Connection Failed'
    );
    
    return false;
  }

  // Graceful disconnection
  async disconnect() {
    this.stopConnectionMonitoring();
    this.lastConnectedDevice = null;
    this.reconnectAttempts = 0;
    this.isReconnecting = false;
    
    return await BluetoothService.disconnect();
  }

  // Enhanced data sending with retry logic
  async sendDataWithRetry(data, maxAttempts = 3) {
    let attempts = 0;
    
    while (attempts < maxAttempts) {
      attempts++;
      
      try {
        const success = await BluetoothService.sendData(data);
        
        if (success) {
          return true;
        }
      } catch (error) {
        console.error(`Data send attempt ${attempts} failed:`, error);
        
        if (attempts === maxAttempts) {
          ErrorHandler.handleDataTransferError(error, 'send');
        }
      }

      // Check if we're still connected
      if (!BluetoothService.isConnected()) {
        ErrorHandler.handleConnectionError(
          new Error('Device disconnected during data transfer')
        );
        break;
      }

      // Wait before retry (except for the last attempt)
      if (attempts < maxAttempts) {
        await this.delay(1000); // 1 second between retries
      }
    }
    
    return false;
  }

  // Send glasses command with retry
  async sendGlassesCommandWithRetry(command, params = {}, maxAttempts = 3) {
    let attempts = 0;
    
    while (attempts < maxAttempts) {
      attempts++;
      
      try {
        const success = await BluetoothService.sendGlassesCommand(command, params);
        
        if (success) {
          return true;
        }
      } catch (error) {
        console.error(`Command send attempt ${attempts} failed:`, error);
        
        if (attempts === maxAttempts) {
          ErrorHandler.handleDataTransferError(error, `${command} command`);
        }
      }

      // Check connection status
      if (!BluetoothService.isConnected()) {
        break;
      }

      // Wait before retry
      if (attempts < maxAttempts) {
        await this.delay(1000);
      }
    }
    
    return false;
  }

  // Utility delay function
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Event listener management
  addListener(callback) {
    this.listeners.push(callback);
  }

  removeListener(callback) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  notifyListeners(event, data) {
    this.listeners.forEach(listener => {
      try {
        listener(event, data);
      } catch (error) {
        console.error('Error in connection manager listener:', error);
      }
    });
  }

  // Get connection status
  getConnectionStatus() {
    return {
      isConnected: BluetoothService.isConnected(),
      connectedDevice: BluetoothService.getConnectedDevice(),
      isReconnecting: this.isReconnecting,
      reconnectAttempts: this.reconnectAttempts,
      lastConnectedDevice: this.lastConnectedDevice,
    };
  }

  // Configure reconnection settings
  setReconnectionSettings(maxAttempts, delay) {
    this.maxReconnectAttempts = maxAttempts;
    this.reconnectDelay = delay;
  }
}

export default new ConnectionManager();