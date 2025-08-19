import { BluetoothManager } from './modules/ble.js';

const logEl = document.getElementById('log');
const statusEl = document.getElementById('status');
const connectBtn = document.getElementById('connectBtn');
const disconnectBtn = document.getElementById('disconnectBtn');
const namePrefixInput = document.getElementById('namePrefix');
const serviceUuidInput = document.getElementById('serviceUuid');
const deviceInfoCard = document.getElementById('deviceInfo');
const devNameEl = document.getElementById('devName');
const devIdEl = document.getElementById('devId');
const devConnectedEl = document.getElementById('devConnected');
const servicesCard = document.getElementById('services');
const servicesListEl = document.getElementById('servicesList');
const clearLogBtn = document.getElementById('clearLogBtn');

const manager = new BluetoothManager({
  onDisconnected: () => {
    setStatus('Disconnected');
    devConnectedEl.textContent = 'false';
    disconnectBtn.disabled = true;
  },
  onLog: (msg) => appendLog(msg)
});

function setStatus(text) {
  statusEl.textContent = text;
}

function appendLog(message) {
  const time = new Date().toISOString();
  logEl.textContent += `[${time}] ${message}\n`;
  logEl.scrollTop = logEl.scrollHeight;
}

function hexToUint8Array(hexString) {
  const cleaned = hexString.replace(/\s+/g, '').replace(/^0x/, '');
  if (cleaned.length % 2 !== 0) throw new Error('Hex string must have even length');
  const out = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < cleaned.length; i += 2) {
    out[i / 2] = parseInt(cleaned.slice(i, i + 2), 16);
  }
  return out;
}

function uint8ArrayToHex(uint8) {
  return Array.from(uint8).map(b => b.toString(16).padStart(2, '0')).join(' ');
}

async function handleConnect() {
  try {
    if (!navigator.bluetooth) {
      setStatus('Web Bluetooth not supported in this browser');
      return;
    }

    setStatus('Requesting device...');
    const filters = {};
    const namePrefix = namePrefixInput.value.trim();
    const serviceUuid = serviceUuidInput.value.trim();

    if (namePrefix) filters.namePrefix = namePrefix;
    if (serviceUuid) filters.optionalServices = [serviceUuid];

    const { device, server } = await manager.requestAndConnect(filters);

    setStatus('Connected');
    devNameEl.textContent = device.name || 'Unknown';
    devIdEl.textContent = device.id || '(hidden by browser)';
    devConnectedEl.textContent = String(device.gatt.connected);
    deviceInfoCard.hidden = false;
    disconnectBtn.disabled = false;

    setStatus('Discovering services...');
    const services = await manager.discoverAll();
    renderServices(services);
    servicesCard.hidden = false;
    setStatus('Ready');
  } catch (err) {
    console.error(err);
    appendLog(`Error: ${err.message || err}`);
    setStatus('Error');
  }
}

function renderServices(services) {
  servicesListEl.innerHTML = '';
  services.forEach(({ service, characteristics }) => {
    const serviceDiv = document.createElement('div');
    serviceDiv.className = 'service';
    const title = document.createElement('h3');
    title.textContent = `Service: ${service.uuid}`;
    serviceDiv.appendChild(title);

    characteristics.forEach((ch) => {
      const charDiv = document.createElement('div');
      charDiv.className = 'characteristic';
      const props = Object.entries(ch.properties)
        .filter(([, v]) => v)
        .map(([k]) => k)
        .join(', ');

      const header = document.createElement('div');
      header.className = 'char-header';
      header.innerHTML = `<div><strong>Characteristic:</strong> ${ch.uuid}</div><div class="props">${props}</div>`;

      const controls = document.createElement('div');
      controls.className = 'char-controls';

      if (ch.properties.read) {
        const readBtn = document.createElement('button');
        readBtn.textContent = 'Read';
        readBtn.addEventListener('click', async () => {
          try {
            const value = await manager.readCharacteristic(service.uuid, ch.uuid);
            const hex = uint8ArrayToHex(new Uint8Array(value.buffer));
            appendLog(`Read ${ch.uuid}: 0x ${hex}`);
          } catch (err) {
            appendLog(`Read error on ${ch.uuid}: ${err.message || err}`);
          }
        });
        controls.appendChild(readBtn);
      }

      if (ch.properties.write || ch.properties.writeWithoutResponse) {
        const writeWrap = document.createElement('div');
        writeWrap.className = 'write-wrap';
        const input = document.createElement('input');
        input.placeholder = 'Text or hex (prefix 0x or space-separated)';
        input.size = 40;
        const writeBtn = document.createElement('button');
        writeBtn.textContent = 'Write';
        writeBtn.addEventListener('click', async () => {
          try {
            const text = input.value.trim();
            let data;
            if (!text) return;
            if (text.startsWith('0x') || /^(?:[0-9a-fA-F]{2}\s*)+$/.test(text)) {
              data = hexToUint8Array(text);
            } else {
              data = new TextEncoder().encode(text);
            }
            await manager.writeCharacteristic(service.uuid, ch.uuid, data);
            appendLog(`Wrote ${data.length} bytes to ${ch.uuid}`);
          } catch (err) {
            appendLog(`Write error on ${ch.uuid}: ${err.message || err}`);
          }
        });
        writeWrap.appendChild(input);
        writeWrap.appendChild(writeBtn);
        controls.appendChild(writeWrap);
      }

      if (ch.properties.notify || ch.properties.indicate) {
        const notifBtn = document.createElement('button');
        notifBtn.textContent = 'Start notifications';
        let active = false;
        let unsubscribe = null;
        notifBtn.addEventListener('click', async () => {
          try {
            if (!active) {
              unsubscribe = await manager.startNotifications(service.uuid, ch.uuid, (value) => {
                const hex = uint8ArrayToHex(new Uint8Array(value.buffer));
                appendLog(`Notify ${ch.uuid}: 0x ${hex}`);
              });
              active = true;
              notifBtn.textContent = 'Stop notifications';
            } else {
              if (unsubscribe) await unsubscribe();
              active = false;
              notifBtn.textContent = 'Start notifications';
            }
          } catch (err) {
            appendLog(`Notification error on ${ch.uuid}: ${err.message || err}`);
          }
        });
        controls.appendChild(notifBtn);
      }

      charDiv.appendChild(header);
      charDiv.appendChild(controls);
      serviceDiv.appendChild(charDiv);
    });

    servicesListEl.appendChild(serviceDiv);
  });
}

connectBtn.addEventListener('click', handleConnect);
disconnectBtn.addEventListener('click', async () => {
  await manager.disconnect();
  devConnectedEl.textContent = 'false';
  setStatus('Disconnected');
});
clearLogBtn.addEventListener('click', () => {
  logEl.textContent = '';
});

appendLog('App loaded. Click Connect to begin.');

