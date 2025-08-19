import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Slider,
  Alert,
  Modal,
  Switch,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import BluetoothService from '../services/BluetoothService';
import Toast from 'react-native-toast-message';

const GlassesControlScreen = ({navigation, route}) => {
  const [connectedDevice, setConnectedDevice] = useState(null);
  const [displayText, setDisplayText] = useState('');
  const [brightness, setBrightness] = useState(50);
  const [volume, setVolume] = useState(50);
  const [isRecording, setIsRecording] = useState(false);
  const [notificationTitle, setNotificationTitle] = useState('');
  const [notificationMessage, setNotificationMessage] = useState('');
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [autoReconnect, setAutoReconnect] = useState(true);
  const [dataLog, setDataLog] = useState([]);

  useEffect(() => {
    const device = BluetoothService.getConnectedDevice();
    setConnectedDevice(device);
    
    if (!device) {
      Alert.alert(
        'No Device Connected',
        'Please connect to your smart glasses first.',
        [{text: 'OK', onPress: () => navigation.goBack()}]
      );
      return;
    }

    setupBluetoothListener();
    BluetoothService.startListening();
    
    return () => {
      BluetoothService.removeListener(handleBluetoothEvent);
    };
  }, []);

  const setupBluetoothListener = () => {
    BluetoothService.addListener(handleBluetoothEvent);
  };

  const handleBluetoothEvent = (event, data) => {
    switch (event) {
      case 'dataReceived':
        const logEntry = {
          timestamp: new Date().toLocaleTimeString(),
          data: data,
          type: 'received'
        };
        setDataLog(prev => [logEntry, ...prev.slice(0, 49)]); // Keep last 50 entries
        break;
      case 'disconnected':
        setConnectedDevice(null);
        Toast.show({
          type: 'error',
          text1: 'Device Disconnected',
          text2: 'Connection to smart glasses lost',
        });
        navigation.goBack();
        break;
    }
  };

  const sendDisplayText = async () => {
    if (!displayText.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Empty Text',
        text2: 'Please enter some text to display',
      });
      return;
    }

    const success = await BluetoothService.displayText(displayText, 5000);
    if (success) {
      Toast.show({
        type: 'success',
        text1: 'Text Sent',
        text2: 'Text displayed on smart glasses',
      });
      setDisplayText('');
    } else {
      Toast.show({
        type: 'error',
        text1: 'Send Failed',
        text2: 'Could not send text to glasses',
      });
    }
  };

  const takePicture = async () => {
    const success = await BluetoothService.takePicture();
    if (success) {
      Toast.show({
        type: 'success',
        text1: 'Picture Taken',
        text2: 'Photo captured successfully',
      });
    } else {
      Toast.show({
        type: 'error',
        text1: 'Capture Failed',
        text2: 'Could not take picture',
      });
    }
  };

  const toggleRecording = async () => {
    if (isRecording) {
      const success = await BluetoothService.stopRecording();
      if (success) {
        setIsRecording(false);
        Toast.show({
          type: 'success',
          text1: 'Recording Stopped',
          text2: 'Video recording has been stopped',
        });
      }
    } else {
      const success = await BluetoothService.startRecording();
      if (success) {
        setIsRecording(true);
        Toast.show({
          type: 'success',
          text1: 'Recording Started',
          text2: 'Video recording has begun',
        });
      }
    }
  };

  const updateBrightness = async (value) => {
    setBrightness(value);
    const success = await BluetoothService.setBrightness(value);
    if (!success) {
      Toast.show({
        type: 'error',
        text1: 'Brightness Update Failed',
        text2: 'Could not adjust brightness',
      });
    }
  };

  const updateVolume = async (value) => {
    setVolume(value);
    const success = await BluetoothService.setVolume(value);
    if (!success) {
      Toast.show({
        type: 'error',
        text1: 'Volume Update Failed',
        text2: 'Could not adjust volume',
      });
    }
  };

  const sendNotification = async () => {
    if (!notificationTitle.trim() || !notificationMessage.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Incomplete Notification',
        text2: 'Please fill in both title and message',
      });
      return;
    }

    const success = await BluetoothService.showNotification(
      notificationTitle,
      notificationMessage
    );
    
    if (success) {
      Toast.show({
        type: 'success',
        text1: 'Notification Sent',
        text2: 'Notification displayed on glasses',
      });
      setNotificationTitle('');
      setNotificationMessage('');
      setShowNotificationModal(false);
    } else {
      Toast.show({
        type: 'error',
        text1: 'Send Failed',
        text2: 'Could not send notification',
      });
    }
  };

  const controlSections = [
    {
      title: 'Display Control',
      icon: 'text-fields',
      content: (
        <View>
          <Text style={styles.inputLabel}>Text to Display:</Text>
          <TextInput
            style={styles.textInput}
            value={displayText}
            onChangeText={setDisplayText}
            placeholder="Enter text to display on glasses..."
            placeholderTextColor="#757575"
            multiline
            maxLength={200}
          />
          <TouchableOpacity style={styles.actionButton} onPress={sendDisplayText}>
            <Icon name="send" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>Display Text</Text>
          </TouchableOpacity>
        </View>
      ),
    },
    {
      title: 'Camera Control',
      icon: 'camera-alt',
      content: (
        <View style={styles.cameraControls}>
          <TouchableOpacity style={styles.actionButton} onPress={takePicture}>
            <Icon name="camera-alt" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>Take Picture</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[
              styles.actionButton, 
              isRecording && styles.recordingButton
            ]} 
            onPress={toggleRecording}
          >
            <Icon 
              name={isRecording ? 'stop' : 'videocam'} 
              size={20} 
              color="#fff" 
            />
            <Text style={styles.actionButtonText}>
              {isRecording ? 'Stop Recording' : 'Start Recording'}
            </Text>
          </TouchableOpacity>
        </View>
      ),
    },
    {
      title: 'Settings',
      icon: 'settings',
      content: (
        <View>
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>
              Brightness: {Math.round(brightness)}%
            </Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={100}
              value={brightness}
              onValueChange={updateBrightness}
              minimumTrackTintColor="#4CAF50"
              maximumTrackTintColor="#757575"
              thumbStyle={{backgroundColor: '#4CAF50'}}
            />
          </View>
          
          <View style={styles.sliderContainer}>
            <Text style={styles.sliderLabel}>
              Volume: {Math.round(volume)}%
            </Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={100}
              value={volume}
              onValueChange={updateVolume}
              minimumTrackTintColor="#4CAF50"
              maximumTrackTintColor="#757575"
              thumbStyle={{backgroundColor: '#4CAF50'}}
            />
          </View>

          <View style={styles.switchContainer}>
            <Text style={styles.switchLabel}>Auto Reconnect</Text>
            <Switch
              value={autoReconnect}
              onValueChange={setAutoReconnect}
              trackColor={{false: '#757575', true: '#4CAF50'}}
              thumbColor={autoReconnect ? '#fff' : '#f4f3f4'}
            />
          </View>
        </View>
      ),
    },
    {
      title: 'Notifications',
      icon: 'notifications',
      content: (
        <View>
          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={() => setShowNotificationModal(true)}
          >
            <Icon name="notification-add" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>Send Notification</Text>
          </TouchableOpacity>
        </View>
      ),
    },
  ];

  return (
    <View style={styles.container}>
      {/* Device Status Header */}
      <View style={styles.statusHeader}>
        <Icon name="visibility" size={24} color="#4CAF50" />
        <Text style={styles.deviceName}>
          {connectedDevice?.name || 'Smart Glasses'}
        </Text>
        <View style={styles.statusIndicator}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>Connected</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollContainer}>
        {controlSections.map((section, index) => (
          <View key={index} style={styles.controlSection}>
            <View style={styles.sectionHeader}>
              <Icon name={section.icon} size={24} color="#4CAF50" />
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
            <View style={styles.sectionContent}>
              {section.content}
            </View>
          </View>
        ))}

        {/* Data Log Section */}
        {dataLog.length > 0 && (
          <View style={styles.controlSection}>
            <View style={styles.sectionHeader}>
              <Icon name="receipt" size={24} color="#4CAF50" />
              <Text style={styles.sectionTitle}>Data Log</Text>
            </View>
            <View style={styles.logContainer}>
              {dataLog.slice(0, 5).map((entry, index) => (
                <View key={index} style={styles.logEntry}>
                  <Text style={styles.logTime}>{entry.timestamp}</Text>
                  <Text style={styles.logData} numberOfLines={2}>
                    {JSON.stringify(entry.data)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Notification Modal */}
      <Modal
        visible={showNotificationModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowNotificationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Send Notification</Text>
              <TouchableOpacity 
                onPress={() => setShowNotificationModal(false)}
              >
                <Icon name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.inputLabel}>Title:</Text>
            <TextInput
              style={styles.textInput}
              value={notificationTitle}
              onChangeText={setNotificationTitle}
              placeholder="Notification title..."
              placeholderTextColor="#757575"
            />
            
            <Text style={styles.inputLabel}>Message:</Text>
            <TextInput
              style={[styles.textInput, {height: 80}]}
              value={notificationMessage}
              onChangeText={setNotificationMessage}
              placeholder="Notification message..."
              placeholderTextColor="#757575"
              multiline
            />
            
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={[styles.actionButton, {flex: 1, marginRight: 8}]}
                onPress={() => setShowNotificationModal(false)}
              >
                <Text style={styles.actionButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.actionButton, {flex: 1, marginLeft: 8}]}
                onPress={sendNotification}
              >
                <Text style={styles.actionButtonText}>Send</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#1e1e1e',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  deviceName: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 12,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
    marginRight: 6,
  },
  statusText: {
    fontSize: 14,
    color: '#4CAF50',
  },
  scrollContainer: {
    flex: 1,
  },
  controlSection: {
    backgroundColor: '#1e1e1e',
    margin: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#2a2a2a',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 12,
  },
  sectionContent: {
    padding: 16,
  },
  inputLabel: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#2a2a2a',
    color: '#fff',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 16,
    minHeight: 48,
  },
  actionButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 8,
    marginVertical: 4,
  },
  recordingButton: {
    backgroundColor: '#f44336',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  cameraControls: {
    gap: 8,
  },
  sliderContainer: {
    marginVertical: 12,
  },
  sliderLabel: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 8,
  },
  slider: {
    height: 40,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  switchLabel: {
    fontSize: 16,
    color: '#fff',
  },
  logContainer: {
    maxHeight: 200,
  },
  logEntry: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  logTime: {
    fontSize: 12,
    color: '#757575',
  },
  logData: {
    fontSize: 14,
    color: '#b0b0b0',
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: 16,
  },
});

export default GlassesControlScreen;