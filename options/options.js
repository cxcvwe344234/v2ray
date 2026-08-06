/**
 * V2Ray Site Router - Options Page Logic
 * Handles proxy configuration (protocol, host, port)
 */

// Default configurations
const DEFAULTS = {
  http: { host: '127.0.0.1', port: '10809' },
  socks5: { host: '127.0.0.1', port: '10808' }
};

// DOM Elements
const protocolSelect = document.getElementById('protocol');
const hostInput = document.getElementById('host');
const portInput = document.getElementById('port');
const saveBtn = document.getElementById('saveBtn');
const statusMessage = document.getElementById('statusMessage');

/**
 * Initialize the options page
 * Loads current settings from storage
 */
async function init() {
  try {
    // Load current config from storage
    const result = await chrome.storage.local.get(['proxyConfig']);
    const config = result.proxyConfig || getDefaultConfig();
    
    // Populate form fields
    protocolSelect.value = config.protocol || 'http';
    hostInput.value = config.host || DEFAULTS.http.host;
    portInput.value = config.port || DEFAULTS.http.port;
    
    // Auto-fill based on protocol if first load
    if (!result.proxyConfig) {
      autoFillDefaults();
    }
    
    console.log('Options page loaded with config:', config);
  } catch (error) {
    console.error('Error loading settings:', error);
    showStatus('⚠️ Error loading settings', 'error');
  }
}

/**
 * Get default configuration
 * @returns {Object} Default proxy config
 */
function getDefaultConfig() {
  return {
    protocol: 'http',
    host: DEFAULTS.http.host,
    port: DEFAULTS.http.port
  };
}

/**
 * Auto-fill host and port based on selected protocol
 */
function autoFillDefaults() {
  const protocol = protocolSelect.value;
  
  if (protocol === 'http') {
    hostInput.value = DEFAULTS.http.host;
    portInput.value = DEFAULTS.http.port;
  } else if (protocol === 'socks5') {
    hostInput.value = DEFAULTS.socks5.host;
    portInput.value = DEFAULTS.socks5.port;
  }
  // Custom protocol keeps user's manual edits
}

/**
 * Validate form inputs
 * @returns {Object} { valid: boolean, errors: string[] }
 */
function validateForm() {
  const errors = [];
  
  const host = hostInput.value.trim();
  const port = portInput.value.trim();
  
  // Validate host
  if (!host) {
    errors.push('Host cannot be empty');
  } else if (!/^[a-zA-Z0-9.-]+$/.test(host)) {
    errors.push('Host must contain only letters, numbers, dots, and hyphens');
  }
  
  // Validate port
  if (!port) {
    errors.push('Port cannot be empty');
  } else {
    const portNum = parseInt(port, 10);
    if (isNaN(portNum) || portNum < 1 || portNum > 65535) {
      errors.push('Port must be between 1 and 65535');
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Save configuration to storage
 */
async function saveConfig() {
  // Validate first
  const validation = validateForm();
  if (!validation.valid) {
    showStatus('❌ ' + validation.errors.join(', '), 'error');
    return;
  }
  
  const config = {
    protocol: protocolSelect.value,
    host: hostInput.value.trim(),
    port: portInput.value.trim()
  };
  
  try {
    // Save to storage
    await chrome.storage.local.set({ proxyConfig: config });
    
    // Notify background script to re-apply rules
    await chrome.runtime.sendMessage({
      action: 'updateConfig',
      config: config
    });
    
    console.log('Settings saved:', config);
    showStatus('✅ Settings saved! Proxy rules updated.', 'success');
    
    // Hide success message after 3 seconds
    setTimeout(() => {
      statusMessage.classList.add('hidden');
    }, 3000);
    
  } catch (error) {
    console.error('Error saving settings:', error);
    showStatus('❌ Error saving settings: ' + error.message, 'error');
  }
}

/**
 * Display status message
 * @param {string} message - Message to display
 * @param {string} type - 'success' or 'error'
 */
function showStatus(message, type) {
  statusMessage.textContent = message;
  statusMessage.className = 'status-message ' + type;
  statusMessage.classList.remove('hidden');
}

// Event Listeners

// Protocol change - auto-fill defaults
protocolSelect.addEventListener('change', () => {
  if (protocolSelect.value !== 'custom') {
    autoFillDefaults();
  }
});

// Save button click
saveBtn.addEventListener('click', saveConfig);

// Allow Enter key to save
document.addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
    e.preventDefault();
    saveConfig();
  }
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);
