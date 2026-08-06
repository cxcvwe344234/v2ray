/**
 * V2Ray Site Router - Background Service Worker
 * 
 * Handles:
 * - Proxy rule management via PAC script
 * - Per-site mode persistence
 * - Badge updates (V2/DR)
 * - Protocol configuration (HTTP/SOCKS5)
 * - Error handling & fallback to direct
 */

// Default proxy configuration
const DEFAULT_CONFIG = {
  protocol: 'http',
  host: '127.0.0.1',
  port: 10809
};

// Cache for site modes: { "example.com": "v2ray"|"direct" }
let siteModes = {};
let proxyConfig = { ...DEFAULT_CONFIG };
let isProxyReachable = true;

/**
 * Initialize extension on startup
 */
async function init() {
  console.log('[V2Ray Router] Initializing...');
  
  // Load saved site modes and proxy config
  await loadStorage();
  
  // Apply initial proxy rules
  await applyProxyRules();
  
  // Update badges for all existing tabs
  await updateAllBadges();
  
  console.log('[V2Ray Router] Initialization complete');
}

/**
 * Load site modes and proxy config from storage
 */
async function loadStorage() {
  try {
    const result = await chrome.storage.local.get(['siteModes', 'proxyConfig']);
    
    if (result.siteModes) {
      siteModes = result.siteModes;
      console.log('[V2Ray Router] Loaded site modes:', siteModes);
    }
    
    if (result.proxyConfig) {
      proxyConfig = { ...DEFAULT_CONFIG, ...result.proxyConfig };
      console.log('[V2Ray Router] Loaded proxy config:', proxyConfig);
    }
  } catch (error) {
    console.error('[V2Ray Router] Error loading storage:', error);
  }
}

/**
 * Save site modes to storage
 */
async function saveSiteModes() {
  try {
    await chrome.storage.local.set({ siteModes });
    console.log('[V2Ray Router] Saved site modes:', siteModes);
  } catch (error) {
    console.error('[V2Ray Router] Error saving site modes:', error);
  }
}

/**
 * Get the base domain from a full domain (includes subdomains)
 * e.g., "sub.example.com" -> "example.com"
 */
function getBaseDomain(domain) {
  if (!domain) return null;
  
  // Remove port if present
  domain = domain.split(':')[0];
  
  // Handle localhost
  if (domain === 'localhost' || domain.endsWith('.localhost')) {
    return domain;
  }
  
  const parts = domain.split('.');
  
  // For domains like co.uk, co.jp, etc., we might need special handling
  // For simplicity, we'll use the last two parts as base domain
  // This works for most cases: example.com, sub.example.com
  if (parts.length >= 2) {
    // Check for common two-part TLDs
    const twoPartTLDs = ['co.uk', 'co.jp', 'co.kr', 'com.au', 'org.uk', 'ac.uk'];
    const lastTwo = parts.slice(-2).join('.');
    const lastThree = parts.slice(-3).join('.');
    
    if (twoPartTLDs.includes(lastTwo) && parts.length >= 3) {
      return parts.slice(-3).join('.');
    }
    
    return parts.slice(-2).join('.');
  }
  
  return domain;
}

/**
 * Generate PAC script based on current site modes and proxy config
 */
function generatePACScript() {
  const { protocol, host, port } = proxyConfig;
  
  // Format proxy server string based on protocol
  // PAC script uses "PROXY" for HTTP and "SOCKS5" for SOCKS5
  let pacProtocol;
  if (protocol === 'socks5') {
    pacProtocol = 'SOCKS5';
  } else {
    pacProtocol = 'PROXY'; // Default to HTTP proxy
  }
  
  const proxyServer = `${pacProtocol} ${host}:${port}`;
  const { protocol, host, port } = proxyConfig;
  
  // Format proxy server string based on protocol
  // PAC script uses "PROXY" for HTTP and "SOCKS5" for SOCKS5
  let pacProtocol;
  if (protocol === 'socks5') {
    pacProtocol = 'SOCKS5';
  } else {
    pacProtocol = 'PROXY'; // Default to HTTP proxy
  }
  
  const proxyServer = `${pacProtocol} ${host}:${port}`;
  
  // Build list of domains that should use V2Ray
  const v2rayDomains = Object.entries(siteModes)
    .filter(([_, mode]) => mode === 'v2ray')
    .map(([domain, _]) => domain);
  
  // Build PAC script
  let pacScript = `
    var proxy = "${proxyServer}";
    var v2rayDomains = ${JSON.stringify(v2rayDomains)};
    
    function FindProxyForURL(url, host) {
      // Direct connection for localhost
      if (host === "localhost" || host === "127.0.0.1" || host === "::1") {
        return "DIRECT";
      }
      
      // Check if host matches any V2Ray domain (including subdomains)
      for (var i = 0; i < v2rayDomains.length; i++) {
        var domain = v2rayDomains[i];
        
        // Exact match
        if (host === domain) {
          return proxy;
        }
        
        // Subdomain match: *.example.com matches sub.example.com
        if (domain.startsWith('*.')) {
          var baseDomain = domain.substring(2);
          if (host === baseDomain || host.endsWith('.' + baseDomain)) {
            return proxy;
          }
        } else {
          // Domain without wildcard - match exact and subdomains
          if (host.endsWith('.' + domain)) {
            return proxy;
          }
        }
      }
      
      // Default: direct connection
      return "DIRECT";
    }
  `;
  
  return pacScript.trim();
}

/**
 * Apply proxy rules using PAC script
 */
async function applyProxyRules() {
  try {
    const pacScript = generatePACScript();
    
    await chrome.proxy.settings.set({
      value: {
        mode: 'pac_script',
        pacScript: {
          data: pacScript
        }
      },
      scope: 'regular'
    });
    
    console.log('[V2Ray Router] Proxy rules applied');
    isProxyReachable = true;
  } catch (error) {
    console.error('[V2Ray Router] Error applying proxy rules:', error);
    isProxyReachable = false;
    
    // Fallback to direct connection
    try {
      await chrome.proxy.settings.set({
        value: { mode: 'direct' },
        scope: 'regular'
      });
      console.log('[V2Ray Router] Fallback to direct connection');
    } catch (fallbackError) {
      console.error('[V2Ray Router] Fallback failed:', fallbackError);
    }
  }
}

/**
 * Set mode for a specific domain
 */
async function setSiteMode(domain, mode) {
  const baseDomain = getBaseDomain(domain);
  if (!baseDomain) {
    console.error('[V2Ray Router] Invalid domain:', domain);
    return;
  }
  
  if (mode === 'direct') {
    delete siteModes[baseDomain];
  } else {
    siteModes[baseDomain] = mode;
  }
  
  await saveSiteModes();
  await applyProxyRules();
  
  console.log(`[V2Ray Router] Set ${baseDomain} to ${mode}`);
}

/**
 * Get mode for a specific domain
 */
function getSiteMode(domain) {
  const baseDomain = getBaseDomain(domain);
  if (!baseDomain) return 'direct';
  
  // Check exact match first
  if (siteModes[baseDomain]) {
    return siteModes[baseDomain];
  }
  
  // Check if any parent domain is set to v2ray
  const parts = baseDomain.split('.');
  for (let i = 1; i < parts.length; i++) {
    const parentDomain = parts.slice(i).join('.');
    if (siteModes[parentDomain] === 'v2ray') {
      return 'v2ray';
    }
  }
  
  return 'direct';
}

/**
 * Update badge for a specific tab
 */
async function updateBadge(tabId, url) {
  if (!url || !url.startsWith('http')) {
    // No badge for non-HTTP tabs
    await chrome.action.setBadgeText({ text: '', tabId });
    await chrome.action.setBadgeBackgroundColor({ color: '#00000000', tabId });
    return;
  }
  
  try {
    const urlObj = new URL(url);
    const domain = urlObj.hostname;
    const mode = getSiteMode(domain);
    
    if (mode === 'v2ray') {
      await chrome.action.setBadgeText({ text: 'V2', tabId });
      await chrome.action.setBadgeBackgroundColor({ color: '#4285F4', tabId }); // Blue
    } else {
      await chrome.action.setBadgeText({ text: 'DR', tabId });
      await chrome.action.setBadgeBackgroundColor({ color: '#34A853', tabId }); // Green
    }
    
    // Show warning if proxy is unreachable and site is in V2Ray mode
    if (!isProxyReachable && mode === 'v2ray') {
      await chrome.action.setBadgeText({ text: '⚠️', tabId });
      await chrome.action.setBadgeBackgroundColor({ color: '#FF9800', tabId }); // Orange
    }
  } catch (error) {
    console.error('[V2Ray Router] Error updating badge:', error);
    await chrome.action.setBadgeText({ text: '', tabId });
  }
}

/**
 * Update badges for all existing tabs
 */
async function updateAllBadges() {
  try {
    const tabs = await chrome.tabs.query({});
    for (const tab of tabs) {
      if (tab.id && tab.url) {
        await updateBadge(tab.id, tab.url);
      }
    }
  } catch (error) {
    console.error('[V2Ray Router] Error updating all badges:', error);
  }
}

/**
 * Handle messages from popup or other parts of extension
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[V2Ray Router] Message received:', message);
  
  (async () => {
    try {
      switch (message.action) {
        case 'setMode':
          await setSiteMode(message.domain, message.mode);
          await updateBadge(sender.tab?.id, message.url);
          sendResponse({ success: true, mode: message.mode });
          break;
          
        case 'getMode':
          const mode = getSiteMode(message.domain);
          sendResponse({ success: true, mode, isProxyReachable });
          break;
          
        case 'getConfig':
          sendResponse({ success: true, config: proxyConfig, isProxyReachable });
          break;
          
        case 'updateConfig':
          proxyConfig = { ...DEFAULT_CONFIG, ...message.config };
          await chrome.storage.local.set({ proxyConfig });
          await applyProxyRules();
          await updateAllBadges();
          sendResponse({ success: true, config: proxyConfig });
          break;
          
        case 'refreshBadges':
          await updateAllBadges();
          sendResponse({ success: true });
          break;
          
        default:
          sendResponse({ success: false, error: 'Unknown action' });
      }
    } catch (error) {
      console.error('[V2Ray Router] Error handling message:', error);
      sendResponse({ success: false, error: error.message });
    }
  })();
  
  return true; // Keep message channel open for async response
});

/**
 * Handle tab updates - update badge when page loads or URL changes
 */
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    updateBadge(tabId, tab.url);
  }
});

/**
 * Handle tab activation - update badge when switching tabs
 */
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  try {
    const tab = await chrome.tabs.get(activeInfo.tabId);
    if (tab.url) {
      await updateBadge(activeInfo.tabId, tab.url);
    }
  } catch (error) {
    console.error('[V2Ray Router] Error on tab activated:', error);
  }
});

/**
 * Handle storage changes - sync across contexts
 */
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local') {
    if (changes.siteModes) {
      siteModes = changes.siteModes.newValue || {};
      applyProxyRules();
      updateAllBadges();
    }
    if (changes.proxyConfig) {
      proxyConfig = { ...DEFAULT_CONFIG, ...changes.proxyConfig.newValue };
      applyProxyRules();
    }
  }
});

// Initialize on startup
init();

console.log('[V2Ray Router] Background service worker loaded');
