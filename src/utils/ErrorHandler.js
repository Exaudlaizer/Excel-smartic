import Toast from 'react-native-toast-message';

class ErrorHandler {
  static handleBluetoothError(error, context = '') {
    console.error(`Bluetooth Error ${context}:`, error);
    
    let userMessage = 'An unknown error occurred';
    let title = 'Bluetooth Error';
    
    if (error.message) {
      const message = error.message.toLowerCase();
      
      if (message.includes('permission')) {
        title = 'Permission Required';
        userMessage = 'Bluetooth permissions are required to use this feature';
      } else if (message.includes('not enabled') || message.includes('disabled')) {
        title = 'Bluetooth Disabled';
        userMessage = 'Please enable Bluetooth to continue';
      } else if (message.includes('not found') || message.includes('device not found')) {
        title = 'Device Not Found';
        userMessage = 'Could not find the specified device';
      } else if (message.includes('connection') || message.includes('connect')) {
        title = 'Connection Failed';
        userMessage = 'Could not establish connection to device';
      } else if (message.includes('timeout')) {
        title = 'Connection Timeout';
        userMessage = 'Connection attempt timed out';
      } else if (message.includes('disconnected')) {
        title = 'Device Disconnected';
        userMessage = 'Connection to device was lost';
      } else if (message.includes('pairing')) {
        title = 'Pairing Failed';
        userMessage = 'Could not pair with device';
      }
    }
    
    Toast.show({
      type: 'error',
      text1: title,
      text2: userMessage,
      visibilityTime: 4000,
    });
    
    return {
      title,
      message: userMessage,
      originalError: error,
    };
  }
  
  static handleConnectionError(error, deviceName = '') {
    console.error('Connection Error:', error);
    
    const deviceText = deviceName ? ` to ${deviceName}` : '';
    
    Toast.show({
      type: 'error',
      text1: 'Connection Lost',
      text2: `Connection${deviceText} was interrupted`,
      visibilityTime: 4000,
    });
  }
  
  static handleDataTransferError(error, operation = 'transfer') {
    console.error('Data Transfer Error:', error);
    
    Toast.show({
      type: 'error',
      text1: 'Data Transfer Failed',
      text2: `Could not complete ${operation} operation`,
      visibilityTime: 3000,
    });
  }
  
  static handleGenericError(error, title = 'Error', message = 'An error occurred') {
    console.error('Generic Error:', error);
    
    Toast.show({
      type: 'error',
      text1: title,
      text2: message,
      visibilityTime: 3000,
    });
  }
  
  static showSuccess(title, message) {
    Toast.show({
      type: 'success',
      text1: title,
      text2: message,
      visibilityTime: 2000,
    });
  }
  
  static showInfo(title, message) {
    Toast.show({
      type: 'info',
      text1: title,
      text2: message,
      visibilityTime: 3000,
    });
  }
  
  static showWarning(title, message) {
    Toast.show({
      type: 'info', // Toast doesn't have warning type, use info with different styling
      text1: title,
      text2: message,
      visibilityTime: 3000,
    });
  }
}

export default ErrorHandler;