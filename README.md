# V2Ray Site Router

A Brave/Chromium browser extension (Manifest V3) that enables per-site proxy routing for V2RayN. Toggle between **Direct** and **V2Ray** modes for specific domains with persistent storage.

![Badge Direct](https://img.shields.io/badge/Mode-Direct-green) ![Badge V2Ray](https://img.shields.io/badge/Mode-V2Ray-blue) ![Manifest](https://img.shields.io/badge/Manifest-V3-orange)

## ✨ Features

- **One-Click Toggle**: Switch proxy mode for the current website directly from the toolbar
- **Per-Site Memory**: Extension remembers your choice for each domain using `chrome.storage.local`
- **Subdomain Support**: Setting a rule for `example.com` automatically applies to `sub.example.com`, `www.example.com`, etc.
- **Visual Indicators**: 
  - 🟦 **"V2"** (Blue badge) = Traffic routed through V2Ray proxy
  - 🟩 **"DR"** (Green badge) = Direct connection, bypassing proxy
- **Configurable Proxy**: Choose between HTTP (default: 127.0.0.1:10809) or SOCKS5 (default: 127.0.0.1:10808)
- **Graceful Fallback**: Automatically switches to Direct mode if V2RayN is unreachable
- **Minimal Permissions**: Only requires `proxy`, `storage`, `tabs`, and `activeTab`

## 📦 Installation

### Step 1: Clone or Download

```bash
git clone https://github.com/yourusername/v2ray-site-router.git
cd v2ray-site-router
```

Or download as ZIP and extract.

### Step 2: Load in Brave Browser

1. Open Brave and navigate to `brave://extensions/`
2. Enable **Developer Mode** (toggle in top-right corner)
3. Click **"Load unpacked"**
4. Select the folder containing this extension (`v2ray-site-router`)
5. Extension icon appears in toolbar (pin it for easy access)

### Step 3: Configure V2RayN

Ensure V2RayN is running with:
- **HTTP Proxy**: `127.0.0.1:10809` (default)
- **SOCKS5 Proxy**: `127.0.0.1:10808` (alternative)

Adjust settings in extension if using custom ports.

## 🚀 Usage Guide

### Basic Workflow

1. **Visit any website** (e.g., `google.com`)
2. **Click extension icon** → Popup opens showing current site's mode
3. **Choose mode**:
   - Click **"Route via V2Ray"** → Badge turns blue ("V2")
   - Click **"Use Direct"** → Badge turns green ("DR")
4. **Preference saved automatically** → Next visit applies same mode

### Settings Configuration

1. Click **⚙️** icon in popup to open Settings
2. Select protocol:
   - **HTTP Proxy** (auto-fills 127.0.0.1:10809)
   - **SOCKS5 Proxy** (auto-fills 127.0.0.1:10808)
   - **Custom** (manual host/port entry)
3. Modify host/port if needed
4. Click **"Save"** → Applies globally to all sites

### Subdomain Matching

| Domain Set | Also Matches |
|------------|--------------|
| `example.com` | `www.example.com`, `mail.example.com`, `api.example.com` |
| `google.co.uk` | `maps.google.co.uk`, `drive.google.co.uk` |
| `github.com` | `gist.github.com`, `raw.githubusercontent.com` ❌ (different domain) |

## 🖼️ Screenshots

### Popup UI
![Popup Screenshot](./screenshots/popup.png)
*Shows current site mode with toggle buttons*

### Settings Page
![Settings Screenshot](./screenshots/settings.png)
*Configure proxy protocol and endpoint*

### Badge Indicators
- **Blue "V2"**: Routing via V2Ray
- **Green "DR"**: Direct connection
- **Orange "⚠️"**: Proxy unreachable (auto-fallback to Direct)

## ⚙️ Configuration Options

| Setting | Default | Description |
|---------|---------|-------------|
| Protocol | HTTP | Choose HTTP or SOCKS5 proxy type |
| Host | 127.0.0.1 | Proxy server address |
| Port (HTTP) | 10809 | Default V2RayN HTTP port |
| Port (SOCKS5) | 10808 | Default V2RayN SOCKS5 port |

## 🔧 Troubleshooting

### Issue: Badge shows "⚠️" constantly
**Cause**: V2RayN not running or wrong port  
**Fix**: 
1. Start V2RayN
2. Verify port in V2RayN settings matches extension config
3. Check firewall allows localhost connections

### Issue: Rules not applying to subdomains
**Cause**: Domain entered with `www.` prefix  
**Fix**: Set rule for base domain (e.g., `example.com` not `www.example.com`)

### Issue: Extension icon missing
**Fix**: 
1. Go to `brave://extensions/`
2. Ensure extension is enabled
3. Click puzzle icon → Pin "V2Ray Site Router"

### Issue: "Cannot read property of undefined" error
**Fix**: 
1. Reload extension in `brave://extensions/`
2. Clear `chrome.storage.local` via DevTools Console:
   ```javascript
   chrome.storage.local.clear()
   ```
3. Restart browser

### Issue: PAC script not updating
**Fix**: 
1. Change setting in Options page → Save
2. Refresh affected tabs
3. If persists, reload extension

## 📁 Project Structure

```
v2ray-site-router/
├── manifest.json          # Extension manifest (MV3)
├── background.js          # Service worker: proxy rules, badges
├── popup/
│   ├── popup.html         # Popup UI structure
│   ├── popup.css          # Popup styles
│   └── popup.js           # Popup logic
├── options/
│   ├── options.html       # Settings page structure
│   ├── options.css        # Settings styles
│   └── options.js         # Settings logic
├── icons/
│   ├── icon.svg           # Scalable icon (used for all sizes)
│   └── icon16.svg         # Legacy reference
└── README.md              # This file
```

## 🔒 Privacy & Security

- **No external requests**: All data stored locally in `chrome.storage.local`
- **Minimal permissions**: Only accesses proxy settings and active tab info
- **Open source**: Code is auditable on GitHub
- **No tracking**: No analytics, no telemetry

## 🛠️ Development

### Testing Changes

1. Make code changes
2. Go to `brave://extensions/`
3. Click refresh icon on extension card
4. Test functionality

### Debugging

- **Background Script**: `brave://extensions/` → "Inspect views: background page"
- **Popup**: Right-click popup → "Inspect"
- **Console Logs**: View in respective DevTools windows

### Building for Production

No build step required (vanilla JS). Simply load unpacked or zip for distribution.

## 📄 License

MIT License - feel free to modify and distribute.

```
Copyright (c) 2024 V2Ray Site Router Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

**Made with ❤️ for the privacy-conscious web surfer**
