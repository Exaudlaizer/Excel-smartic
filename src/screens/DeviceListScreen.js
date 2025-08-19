import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import BluetoothService from '../services/BluetoothService';
import Toast from 'react-native-toast-message';

const DeviceListScreen = ({navigation}) => {
  const [devices, setDevices] = useState([]);
  const [pairedDevices, setPairedDevices] = useState([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectingDeviceId, setConnectingDeviceId] = useState(null);

  useEffect(() => {
    loadInitialDevices();
    setupBluetoothListener();
    
    return () => {
      BluetoothService.removeListener(handleBluetoothEvent);
      if (isScanning) {
        BluetoothService.stopDeviceDiscovery();
      }
    };
  }, []);

  const loadInitialDevices = async () => {
    try {
      const paired = await BluetoothService.getPairedDevices();
      setPairedDevices(paired);
    } catch (error) {
      console.error('Error loading paired devices:', error);
    }
  };

  const setupBluetoothListener = () => {
    BluetoothService.addListener(handleBluetoothEvent);
  };

  const handleBluetoothEvent = (event, data) => {
    switch (event) {
      case 'connected':
        setIsConnecting(false);
        setConnectingDeviceId(null);
        Toast.show({
          type: 'success',
          text1: 'Connected Successfully',
          text2: `Connected to ${data.name}`,
        });
        navigation.goBack();
        break;
      case 'connectionFailed':
        setIsConnecting(false);
        setConnectingDeviceId(null);
        Toast.show({
          type: 'error',
          text1: 'Connection Failed',
          text2: 'Could not connect to device',
        });
        break;
    }
  };

  const startScan = async () => {
    try {
      setIsScanning(true);
      setDevices([]);
      
      const foundDevices = await BluetoothService.startDeviceDiscovery();
      setDevices(foundDevices);
      
      // Auto-stop scanning after 30 seconds
      setTimeout(() => {
        if (isScanning) {
          stopScan();
        }
      }, 30000);
      
    } catch (error) {
      console.error('Error starting scan:', error);
      setIsScanning(false);
      Toast.show({
        type: 'error',
        text1: 'Scan Failed',
        text2: 'Could not start device discovery',
      });
    }
  };

  const stopScan = async () => {
    try {
      await BluetoothService.stopDeviceDiscovery();
      setIsScanning(false);
    } catch (error) {
      console.error('Error stopping scan:', error);
      setIsScanning(false);
    }
  };

  const connectToDevice = async (device) => {
    try {
      setIsConnecting(true);
      setConnectingDeviceId(device.address);
      
      const success = await BluetoothService.connectToDevice(device);
      
      if (!success) {
        setIsConnecting(false);
        setConnectingDeviceId(null);
        Toast.show({
          type: 'error',
          text1: 'Connection Failed',
          text2: `Could not connect to ${device.name}`,
        });
      }
    } catch (error) {
      console.error('Error connecting to device:', error);
      setIsConnecting(false);
      setConnectingDeviceId(null);
      Toast.show({
        type: 'error',
        text1: 'Connection Error',
        text2: 'An error occurred while connecting',
      });
    }
  };

  const handleDevicePress = (device) => {
    Alert.alert(
      'Connect to Device',
      `Do you want to connect to ${device.name}?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Connect', onPress: () => connectToDevice(device)},
      ]
    );
  };

  const renderDevice = ({item}) => {
    const isConnecting = connectingDeviceId === item.address;
    const deviceType = getDeviceType(item.name);
    
    return (
      <TouchableOpacity
        style={styles.deviceItem}
        onPress={() => handleDevicePress(item)}
        disabled={isConnecting}
      >
        <View style={styles.deviceIcon}>
          <Icon 
            name={deviceType.icon} 
            size={32} 
            color={deviceType.color} 
          />
        </View>
        
        <View style={styles.deviceInfo}>
          <Text style={styles.deviceName}>{item.name || 'Unknown Device'}</Text>
          <Text style={styles.deviceAddress}>{item.address}</Text>
          {item.rssi && (
            <Text style={styles.deviceRssi}>Signal: {item.rssi} dBm</Text>
          )}
        </View>
        
        <View style={styles.deviceActions}>
          {isConnecting ? (
            <ActivityIndicator size="small" color="#4CAF50" />
          ) : (
            <Icon name="bluetooth-connected" size={24} color="#4CAF50" />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const getDeviceType = (deviceName) => {
    const name = deviceName?.toLowerCase() || '';
    
    if (name.includes('glass') || name.includes('smart') || name.includes('ar')) {
      return {icon: 'visibility', color: '#4CAF50'};
    } else if (name.includes('headphone') || name.includes('earphone')) {
      return {icon: 'headset', color: '#2196F3'};
    } else if (name.includes('watch')) {
      return {icon: 'watch', color: '#FF9800'};
    } else if (name.includes('phone')) {
      return {icon: 'phone-android', color: '#9C27B0'};
    } else {
      return {icon: 'bluetooth', color: '#757575'};
    }
  };

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Icon name="bluetooth-searching" size={64} color="#757575" />
      <Text style={styles.emptyTitle}>
        {isScanning ? 'Searching for devices...' : 'No devices found'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {isScanning 
          ? 'Make sure your smart glasses are in pairing mode' 
          : 'Pull down to refresh or tap scan to search for devices'
        }
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header with scan controls */}
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.scanButton, isScanning && styles.scanButtonActive]}
          onPress={isScanning ? stopScan : startScan}
          disabled={isConnecting}
        >
          {isScanning ? (
            <>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.scanButtonText}>Stop Scanning</Text>
            </>
          ) : (
            <>
              <Icon name="search" size={20} color="#fff" />
              <Text style={styles.scanButtonText}>Start Scan</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Paired Devices Section */}
      {pairedDevices.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Paired Devices</Text>
          <FlatList
            data={pairedDevices}
            renderItem={renderDevice}
            keyExtractor={(item) => item.address}
            scrollEnabled={false}
          />
        </View>
      )}

      {/* Available Devices Section */}
      <View style={[styles.section, styles.flexSection]}>
        <Text style={styles.sectionTitle}>
          Available Devices {devices.length > 0 && `(${devices.length})`}
        </Text>
        
        <FlatList
          data={devices}
          renderItem={renderDevice}
          keyExtractor={(item) => item.address}
          refreshControl={
            <RefreshControl
              refreshing={isScanning}
              onRefresh={startScan}
              colors={['#4CAF50']}
              tintColor="#4CAF50"
            />
          }
          ListEmptyComponent={renderEmptyList}
          showsVerticalScrollIndicator={false}
        />
      </View>

      {/* Instructions */}
      <View style={styles.instructions}>
        <Icon name="info-outline" size={16} color="#757575" />
        <Text style={styles.instructionText}>
          Make sure your smart glasses are in pairing mode and nearby
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  header: {
    padding: 16,
    backgroundColor: '#1e1e1e',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  scanButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
  },
  scanButtonActive: {
    backgroundColor: '#f44336',
  },
  scanButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  section: {
    backgroundColor: '#1e1e1e',
    margin: 8,
    borderRadius: 8,
    overflow: 'hidden',
  },
  flexSection: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    padding: 16,
    backgroundColor: '#2a2a2a',
  },
  deviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  deviceIcon: {
    marginRight: 16,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  deviceAddress: {
    fontSize: 14,
    color: '#b0b0b0',
    marginBottom: 2,
  },
  deviceRssi: {
    fontSize: 12,
    color: '#757575',
  },
  deviceActions: {
    marginLeft: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#b0b0b0',
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  },
  instructions: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#1e1e1e',
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  instructionText: {
    fontSize: 12,
    color: '#757575',
    marginLeft: 8,
    flex: 1,
  },
});

export default DeviceListScreen;