/**
 * V2Ray Site Router - Popup Logic
 * Handles UI interactions, mode toggling, and communication with background script
 */

// DOM Elements
const currentDomainEl = document.getElementById('currentDomain');
const modeBadgeEl = document.getElementById('modeBadge');
const statusMessageEl = document.getElementById('statusMessage');
const btnV2Ray = document.getElementById('btnV2Ray');
const btnDirect = document.getElementById('btnDirect');
const settingsBtn = document.getElementById('settingsBtn');
const proxySummaryEl = document.getElementById('proxySummary');

// State
let currentTabUrl = '';
let currentDomain = '';
let currentMode = 'direct'; // 'v2ray' or 'direct'
let proxyConfig = null;
let proxyReachable = true;

/**
 * Initialize popup - fetch current tab info and display state
 */
async function init() {
  try {
    // Get current active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab || !tab.url) {
      currentDomainEl.textContent = 'No active tab';
      modeBadgeEl.textContent = '--';
      modeBadgeEl.className = 'mode-badge';
      return;
    }

    currentTabUrl = tab.url;
    currentDomain = extractDomain(tab.url);
    currentDomainEl.textContent = currentDomain;

    // Load saved mode for this domain
    await loadDomainMode(currentDomain);
    
    // Load proxy configuration
    await loadProxyConfig();
    
    // Update UI based on current state
    updateModeBadge();
    updateProxySummary();
    
  } catch (error) {
    console.error('Error initializing popup:', error);
    currentDomainEl.textContent = 'Error loading tab';
    showStatusMessage('⚠️ Error loading tab information');
  }
}

/**
 * Extract domain from URL, including subdomains
 * e.g., "https://sub.example.com/path" → "example.com"
 */
function extractDomain(url) {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname;
    
    // Get the last two parts of the domain (handles most TLDs)
    const parts = hostname.split('.');
    if (parts.length >= 2) {
      // Handle common multi-part TLDs like .co.uk, .com.au, etc.
      const multiPartTLDs = ['co.uk', 'com.au', 'co.jp', 'co.kr', 'com.br', 'co.in'];
      const lastTwo = parts.slice(-2).join('.');
      
      if (multiPartTLDs.includes(lastTwo) && parts.length >= 3) {
        return parts.slice(-3).join('.');
      }
      return lastTwo;
    }
    return hostname;
  } catch (e) {
    return url;
  }
}

/**
 * Load saved mode for a specific domain from storage
 */
async function loadDomainMode(domain) {
  try {
    const result = await chrome.storage.local.get(['siteModes']);
    const siteModes = result.siteModes || {};
    currentMode = siteModes[domain] || 'direct';
  } catch (error) {
    console.error('Error loading domain mode:', error);
    currentMode = 'direct';
  }
}

/**
 * Load proxy configuration from storage
 */
async function loadProxyConfig() {
  try {
    const result = await chrome.storage.local.get([
      'proxyProtocol',
      'proxyHost',
      'proxyPort'
    ]);
    
    proxyConfig = {
      protocol: result.proxyProtocol || 'http',
      host: result.proxyHost || '127.0.0.1',
      port: result.proxyPort || 10809
    };
    
    proxyReachable = result.proxyReachable !== false; // Default to true if not set
    
  } catch (error) {
    console.error('Error loading proxy config:', error);
    proxyConfig = {
      protocol: 'http',
      host: '127.0.0.1',
      port: 10809
    };
    proxyReachable = true;
  }
}

/**
 * Update the mode badge visual indicator
 */
function updateModeBadge() {
  if (currentMode === 'v2ray') {
    modeBadgeEl.textContent = 'V2';
    modeBadgeEl.className = 'mode-badge v2ray';
  } else {
    modeBadgeEl.textContent = 'DR';
    modeBadgeEl.className = 'mode-badge direct';
  }
  
  // Show warning if proxy is unreachable but mode is v2ray
  if (currentMode === 'v2ray' && !proxyReachable) {
    showStatusMessage('⚠️ V2RayN unreachable — switched to Direct');
  } else {
    hideStatusMessage();
  }
}

/**
 * Update proxy summary text
 */
function updateProxySummary() {
  if (proxyConfig) {
    const protocolDisplay = proxyConfig.protocol.toUpperCase();
    proxySummaryEl.textContent = `${protocolDisplay}://${proxyConfig.host}:${proxyConfig.port}`;
  }
}

/**
 * Show status message
 */
function showStatusMessage(message) {
  statusMessageEl.textContent = message;
  statusMessageEl.classList.remove('hidden');
}

/**
 * Hide status message
 */
function hideStatusMessage() {
  statusMessageEl.classList.add('hidden');
}

/**
 * Set mode for current domain and notify background script
 */
async function setMode(mode) {
  if (!currentDomain) return;
  
  try {
    // Save to storage
    const result = await chrome.storage.local.get(['siteModes']);
    const siteModes = result.siteModes || {};
    siteModes[currentDomain] = mode;
    
    await chrome.storage.local.set({ siteModes });
    
    // Update local state
    currentMode = mode;
    updateModeBadge();
    
    // Notify background script to update proxy rules and badge
    await chrome.runtime.sendMessage({
      action: 'setMode',
      domain: currentDomain,
      mode: mode,
      url: currentTabUrl
    });
    
  } catch (error) {
    console.error('Error setting mode:', error);
    showStatusMessage('⚠️ Error saving mode preference');
  }
}

/**
 * Open settings page
 */
function openSettings() {
  chrome.runtime.openOptionsPage();
}

// Event Listeners
btnV2Ray.addEventListener('click', () => setMode('v2ray'));
btnDirect.addEventListener('click', () => setMode('direct'));
settingsBtn.addEventListener('click', openSettings);

// Initialize on popup open
init();
