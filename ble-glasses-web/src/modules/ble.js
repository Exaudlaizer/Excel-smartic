export class BluetoothManager {
  constructor({ onDisconnected, onLog } = {}) {
    this.device = null;
    this.server = null;
    this.serviceUuidToService = new Map();
    this.charKeyToCharacteristic = new Map();
    this.onDisconnected = onDisconnected || (() => {});
    this.onLog = onLog || (() => {});
    this._boundOnDisconnected = this._onDisconnected.bind(this);
  }

  _onDisconnected() {
    this.onLog('Device disconnected');
    this.onDisconnected();
  }

  async requestAndConnect({ namePrefix, optionalServices } = {}) {
    const options = {};
    const filters = [];
    if (namePrefix) filters.push({ namePrefix });
    if (filters.length > 0) {
      options.filters = filters;
    } else {
      options.acceptAllDevices = true;
    }
    if (optionalServices && optionalServices.length > 0) {
      options.optionalServices = optionalServices.map(u => normalizeUuid(u));
    }

    this.onLog(`Requesting device with options: ${JSON.stringify(options)}`);
    this.device = await navigator.bluetooth.requestDevice(options);
    this.device.addEventListener('gattserverdisconnected', this._boundOnDisconnected);
    this.onLog(`Selected device: ${this.device.name || 'Unknown'}`);

    this.onLog('Connecting to GATT server...');
    this.server = await this.device.gatt.connect();
    this.onLog('Connected');

    return { device: this.device, server: this.server };
  }

  async discoverAll() {
    if (!this.server) throw new Error('Not connected');
    const services = await this.server.getPrimaryServices();
    const results = [];
    for (const service of services) {
      this.serviceUuidToService.set(service.uuid, service);
      const characteristics = await service.getCharacteristics();
      for (const ch of characteristics) {
        this.charKeyToCharacteristic.set(makeKey(service.uuid, ch.uuid), ch);
      }
      results.push({ service, characteristics });
    }
    this.onLog(`Discovered ${results.length} services`);
    return results;
  }

  async readCharacteristic(serviceUuid, characteristicUuid) {
    const ch = await this._getCharacteristic(serviceUuid, characteristicUuid);
    const value = await ch.readValue();
    return value;
  }

  async writeCharacteristic(serviceUuid, characteristicUuid, data) {
    const ch = await this._getCharacteristic(serviceUuid, characteristicUuid);
    await ch.writeValue(data);
  }

  async startNotifications(serviceUuid, characteristicUuid, onValue) {
    const ch = await this._getCharacteristic(serviceUuid, characteristicUuid);
    await ch.startNotifications();
    const handler = (event) => {
      const value = event.target.value;
      onValue(value);
    };
    ch.addEventListener('characteristicvaluechanged', handler);
    return async () => {
      try {
        ch.removeEventListener('characteristicvaluechanged', handler);
        await ch.stopNotifications();
      } catch (e) {
        // ignore
      }
    };
  }

  async disconnect() {
    try {
      if (this.device && this.device.gatt && this.device.gatt.connected) {
        this.device.gatt.disconnect();
      }
    } finally {
      this._cleanup();
    }
  }

  _cleanup() {
    if (this.device) {
      this.device.removeEventListener('gattserverdisconnected', this._boundOnDisconnected);
    }
    this.device = null;
    this.server = null;
    this.serviceUuidToService.clear();
    this.charKeyToCharacteristic.clear();
  }

  async _getCharacteristic(serviceUuid, characteristicUuid) {
    if (!this.server) throw new Error('Not connected');
    const key = makeKey(serviceUuid, characteristicUuid);
    if (this.charKeyToCharacteristic.has(key)) return this.charKeyToCharacteristic.get(key);
    const service = await this.server.getPrimaryService(normalizeUuid(serviceUuid));
    const ch = await service.getCharacteristic(normalizeUuid(characteristicUuid));
    this.serviceUuidToService.set(service.uuid, service);
    this.charKeyToCharacteristic.set(makeKey(service.uuid, ch.uuid), ch);
    return ch;
  }
}

function normalizeUuid(uuidLike) {
  const s = String(uuidLike).toLowerCase();
  if (/^[0-9a-f]{4}$/.test(s)) {
    return `0000${s}-0000-1000-8000-00805f9b34fb`;
  }
  return s;
}

function makeKey(serviceUuid, characteristicUuid) {
  return `${normalizeUuid(serviceUuid)}::${normalizeUuid(characteristicUuid)}`;
}

