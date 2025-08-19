import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  TextInput,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';

const SettingsScreen = ({navigation}) => {
  const [settings, setSettings] = useState({
    autoConnect: true,
    notifications: true,
    vibration: true,
    soundEffects: true,
    keepScreenOn: false,
    dataLogging: true,
    theme: 'dark',
    language: 'en',
    connectionTimeout: 30,
    retryAttempts: 3,
  });

  const [tempSettings, setTempSettings] = useState({...settings});

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const savedSettings = await AsyncStorage.getItem('appSettings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        setSettings(parsed);
        setTempSettings(parsed);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async () => {
    try {
      await AsyncStorage.setItem('appSettings', JSON.stringify(tempSettings));
      setSettings(tempSettings);
      Toast.show({
        type: 'success',
        text1: 'Settings Saved',
        text2: 'Your preferences have been updated',
      });
    } catch (error) {
      console.error('Error saving settings:', error);
      Toast.show({
        type: 'error',
        text1: 'Save Failed',
        text2: 'Could not save settings',
      });
    }
  };

  const resetSettings = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to default values?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            const defaultSettings = {
              autoConnect: true,
              notifications: true,
              vibration: true,
              soundEffects: true,
              keepScreenOn: false,
              dataLogging: true,
              theme: 'dark',
              language: 'en',
              connectionTimeout: 30,
              retryAttempts: 3,
            };
            setTempSettings(defaultSettings);
            Toast.show({
              type: 'info',
              text1: 'Settings Reset',
              text2: 'All settings restored to default values',
            });
          },
        },
      ]
    );
  };

  const clearAppData = () => {
    Alert.alert(
      'Clear App Data',
      'This will clear all app data including paired devices and logs. This action cannot be undone.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Clear Data',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.clear();
              Toast.show({
                type: 'success',
                text1: 'Data Cleared',
                text2: 'All app data has been cleared',
              });
            } catch (error) {
              Toast.show({
                type: 'error',
                text1: 'Clear Failed',
                text2: 'Could not clear app data',
              });
            }
          },
        },
      ]
    );
  };

  const updateSetting = (key, value) => {
    setTempSettings(prev => ({...prev, [key]: value}));
  };

  const settingsSections = [
    {
      title: 'Connection',
      settings: [
        {
          key: 'autoConnect',
          title: 'Auto Connect',
          subtitle: 'Automatically connect to last used device',
          type: 'switch',
          value: tempSettings.autoConnect,
        },
        {
          key: 'connectionTimeout',
          title: 'Connection Timeout',
          subtitle: 'Timeout for connection attempts (seconds)',
          type: 'number',
          value: tempSettings.connectionTimeout,
        },
        {
          key: 'retryAttempts',
          title: 'Retry Attempts',
          subtitle: 'Number of connection retry attempts',
          type: 'number',
          value: tempSettings.retryAttempts,
        },
      ],
    },
    {
      title: 'Notifications & Feedback',
      settings: [
        {
          key: 'notifications',
          title: 'Push Notifications',
          subtitle: 'Receive notifications from the app',
          type: 'switch',
          value: tempSettings.notifications,
        },
        {
          key: 'vibration',
          title: 'Vibration',
          subtitle: 'Vibrate on notifications and events',
          type: 'switch',
          value: tempSettings.vibration,
        },
        {
          key: 'soundEffects',
          title: 'Sound Effects',
          subtitle: 'Play sounds for app interactions',
          type: 'switch',
          value: tempSettings.soundEffects,
        },
      ],
    },
    {
      title: 'Display & Performance',
      settings: [
        {
          key: 'keepScreenOn',
          title: 'Keep Screen On',
          subtitle: 'Prevent screen from turning off while connected',
          type: 'switch',
          value: tempSettings.keepScreenOn,
        },
        {
          key: 'dataLogging',
          title: 'Data Logging',
          subtitle: 'Log communication data for debugging',
          type: 'switch',
          value: tempSettings.dataLogging,
        },
      ],
    },
  ];

  const renderSetting = (setting) => {
    switch (setting.type) {
      case 'switch':
        return (
          <View key={setting.key} style={styles.settingItem}>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>{setting.title}</Text>
              <Text style={styles.settingSubtitle}>{setting.subtitle}</Text>
            </View>
            <Switch
              value={setting.value}
              onValueChange={(value) => updateSetting(setting.key, value)}
              trackColor={{false: '#757575', true: '#4CAF50'}}
              thumbColor={setting.value ? '#fff' : '#f4f3f4'}
            />
          </View>
        );
      case 'number':
        return (
          <View key={setting.key} style={styles.settingItem}>
            <View style={styles.settingText}>
              <Text style={styles.settingTitle}>{setting.title}</Text>
              <Text style={styles.settingSubtitle}>{setting.subtitle}</Text>
            </View>
            <TextInput
              style={styles.numberInput}
              value={setting.value.toString()}
              onChangeText={(text) => {
                const num = parseInt(text) || 0;
                updateSetting(setting.key, Math.max(1, Math.min(999, num)));
              }}
              keyboardType="numeric"
              maxLength={3}
            />
          </View>
        );
      default:
        return null;
    }
  };

  const hasChanges = JSON.stringify(settings) !== JSON.stringify(tempSettings);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContainer}>
        {settingsSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.settings.map(renderSetting)}
          </View>
        ))}

        {/* App Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Information</Text>
          
          <TouchableOpacity style={styles.infoItem}>
            <Icon name="info-outline" size={24} color="#4CAF50" />
            <View style={styles.infoText}>
              <Text style={styles.infoTitle}>Version</Text>
              <Text style={styles.infoSubtitle}>1.0.0</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.infoItem}>
            <Icon name="help-outline" size={24} color="#4CAF50" />
            <View style={styles.infoText}>
              <Text style={styles.infoTitle}>Help & Support</Text>
              <Text style={styles.infoSubtitle}>Get help with the app</Text>
            </View>
            <Icon name="chevron-right" size={24} color="#757575" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.infoItem}>
            <Icon name="privacy-tip" size={24} color="#4CAF50" />
            <View style={styles.infoText}>
              <Text style={styles.infoTitle}>Privacy Policy</Text>
              <Text style={styles.infoSubtitle}>View our privacy policy</Text>
            </View>
            <Icon name="chevron-right" size={24} color="#757575" />
          </TouchableOpacity>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Danger Zone</Text>
          
          <TouchableOpacity style={styles.dangerItem} onPress={resetSettings}>
            <Icon name="refresh" size={24} color="#ff9800" />
            <View style={styles.infoText}>
              <Text style={[styles.infoTitle, {color: '#ff9800'}]}>
                Reset Settings
              </Text>
              <Text style={styles.infoSubtitle}>
                Restore all settings to default values
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.dangerItem} onPress={clearAppData}>
            <Icon name="delete-forever" size={24} color="#f44336" />
            <View style={styles.infoText}>
              <Text style={[styles.infoTitle, {color: '#f44336'}]}>
                Clear App Data
              </Text>
              <Text style={styles.infoSubtitle}>
                Delete all app data and reset the app
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Save Button */}
      {hasChanges && (
        <View style={styles.saveContainer}>
          <TouchableOpacity style={styles.saveButton} onPress={saveSettings}>
            <Icon name="save" size={20} color="#fff" />
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  scrollContainer: {
    flex: 1,
  },
  section: {
    backgroundColor: '#1e1e1e',
    margin: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    padding: 16,
    backgroundColor: '#2a2a2a',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
    marginBottom: 4,
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#b0b0b0',
  },
  numberInput: {
    backgroundColor: '#2a2a2a',
    color: '#fff',
    padding: 8,
    borderRadius: 6,
    fontSize: 16,
    textAlign: 'center',
    minWidth: 60,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  infoText: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
    marginBottom: 4,
  },
  infoSubtitle: {
    fontSize: 14,
    color: '#b0b0b0',
  },
  dangerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  saveContainer: {
    padding: 16,
    backgroundColor: '#1e1e1e',
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default SettingsScreen;