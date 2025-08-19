import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import BluetoothService from '../services/BluetoothService';
import Toast from 'react-native-toast-message';

const HomeScreen = ({navigation}) => {
  const [isBluetoothEnabled, setIsBluetoothEnabled] = useState(false);
  const [connectedDevice, setConnectedDevice] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    checkBluetoothStatus();
    setupBluetoothListener();
    
    return () => {
      BluetoothService.removeListener(handleBluetoothEvent);
    };
  }, []);

  const checkBluetoothStatus = async () => {
    const enabled = await BluetoothService.isBluetoothEnabled();
    setIsBluetoothEnabled(enabled);
    
    if (enabled) {
      const device = BluetoothService.getConnectedDevice();
      setConnectedDevice(device);
    }
  };

  const setupBluetoothListener = () => {
    BluetoothService.addListener(handleBluetoothEvent);
  };

  const handleBluetoothEvent = (event, data) => {
    switch (event) {
      case 'connected':
        setConnectedDevice(data);
        setIsConnecting(false);
        Toast.show({
          type: 'success',
          text1: 'Connected',
          text2: `Connected to ${data.name}`,
        });
        break;
      case 'disconnected':
        setConnectedDevice(null);
        setIsConnecting(false);
        Toast.show({
          type: 'info',
          text1: 'Disconnected',
          text2: `Disconnected from ${data.name}`,
        });
        break;
      case 'dataReceived':
        console.log('Data received from glasses:', data);
        break;
    }
  };

  const enableBluetooth = async () => {
    const permissions = await BluetoothService.requestPermissions();
    if (!permissions) {
      Alert.alert('Permissions Required', 'Bluetooth permissions are required to use this app.');
      return;
    }

    const enabled = await BluetoothService.enableBluetooth();
    if (enabled) {
      setIsBluetoothEnabled(true);
      Toast.show({
        type: 'success',
        text1: 'Bluetooth Enabled',
        text2: 'You can now connect to your smart glasses',
      });
    } else {
      Toast.show({
        type: 'error',
        text1: 'Failed to Enable Bluetooth',
        text2: 'Please enable Bluetooth manually',
      });
    }
  };

  const handleDisconnect = async () => {
    setIsConnecting(true);
    const success = await BluetoothService.disconnect();
    if (!success) {
      setIsConnecting(false);
      Toast.show({
        type: 'error',
        text1: 'Disconnection Failed',
        text2: 'Could not disconnect from device',
      });
    }
  };

  const quickActions = [
    {
      id: 'display_text',
      title: 'Display Text',
      icon: 'text-fields',
      action: () => navigation.navigate('GlassesControl', { screen: 'display' }),
    },
    {
      id: 'take_photo',
      title: 'Take Photo',
      icon: 'camera-alt',
      action: async () => {
        if (connectedDevice) {
          await BluetoothService.takePicture();
          Toast.show({
            type: 'success',
            text1: 'Photo Taken',
            text2: 'Photo captured with smart glasses',
          });
        }
      },
    },
    {
      id: 'notifications',
      title: 'Notifications',
      icon: 'notifications',
      action: () => navigation.navigate('GlassesControl', { screen: 'notifications' }),
    },
    {
      id: 'settings',
      title: 'Settings',
      icon: 'settings',
      action: () => navigation.navigate('Settings'),
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Icon name="visibility" size={48} color="#4CAF50" />
        <Text style={styles.title}>Smart Glasses Hub</Text>
        <Text style={styles.subtitle}>Control your smart glasses seamlessly</Text>
      </View>

      {/* Bluetooth Status Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Icon 
            name="bluetooth" 
            size={24} 
            color={isBluetoothEnabled ? '#4CAF50' : '#757575'} 
          />
          <Text style={styles.cardTitle}>Bluetooth Status</Text>
        </View>
        
        {!isBluetoothEnabled ? (
          <View style={styles.statusContainer}>
            <Text style={styles.statusText}>Bluetooth is disabled</Text>
            <TouchableOpacity style={styles.enableButton} onPress={enableBluetooth}>
              <Text style={styles.enableButtonText}>Enable Bluetooth</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.statusContainer}>
            <Text style={[styles.statusText, {color: '#4CAF50'}]}>
              Bluetooth is enabled
            </Text>
          </View>
        )}
      </View>

      {/* Connection Status Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Icon 
            name="devices" 
            size={24} 
            color={connectedDevice ? '#4CAF50' : '#757575'} 
          />
          <Text style={styles.cardTitle}>Device Connection</Text>
        </View>
        
        {connectedDevice ? (
          <View style={styles.statusContainer}>
            <Text style={[styles.statusText, {color: '#4CAF50'}]}>
              Connected to {connectedDevice.name}
            </Text>
            <TouchableOpacity 
              style={[styles.enableButton, {backgroundColor: '#f44336'}]} 
              onPress={handleDisconnect}
              disabled={isConnecting}
            >
              <Text style={styles.enableButtonText}>
                {isConnecting ? 'Disconnecting...' : 'Disconnect'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.statusContainer}>
            <Text style={styles.statusText}>No device connected</Text>
            <TouchableOpacity 
              style={styles.enableButton} 
              onPress={() => navigation.navigate('DeviceList')}
              disabled={!isBluetoothEnabled}
            >
              <Text style={styles.enableButtonText}>Find Devices</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Quick Actions */}
      {connectedDevice && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {quickActions.map(action => (
              <TouchableOpacity
                key={action.id}
                style={styles.actionButton}
                onPress={action.action}
              >
                <Icon name={action.icon} size={32} color="#4CAF50" />
                <Text style={styles.actionText}>{action.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Control Panel Button */}
      {connectedDevice && (
        <TouchableOpacity
          style={styles.controlPanelButton}
          onPress={() => navigation.navigate('GlassesControl')}
        >
          <Icon name="control-camera" size={24} color="#fff" />
          <Text style={styles.controlPanelText}>Open Control Panel</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#1e1e1e',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#b0b0b0',
    marginTop: 8,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#1e1e1e',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 12,
  },
  statusContainer: {
    alignItems: 'center',
  },
  statusText: {
    fontSize: 16,
    color: '#b0b0b0',
    marginBottom: 16,
  },
  enableButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  enableButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  actionButton: {
    width: '48%',
    backgroundColor: '#2a2a2a',
    padding: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  actionText: {
    color: '#fff',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  controlPanelButton: {
    backgroundColor: '#4CAF50',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlPanelText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
  },
});

export default HomeScreen;