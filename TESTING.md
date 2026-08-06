# V2Ray Site Router - Testing Instructions

## 📋 Pre-Testing Checklist

Before testing, ensure you have:
- [ ] Brave browser installed (latest version)
- [ ] V2RayN installed and configured
- [ ] Extension files in a known directory
- [ ] Basic understanding of proxy concepts

---

## 🔧 PART 1: Installation & Setup

### Step 1: Clone/Download Repository

```bash
# Option A: Git clone
git clone https://github.com/yourusername/v2ray-site-router.git
cd v2ray-site-router

# Option B: Download ZIP
# 1. Go to GitHub repo
# 2. Click "Code" → "Download ZIP"
# 3. Extract to a folder
```

### Step 2: Load Unpacked Extension in Brave

1. **Open Brave Browser**
2. **Navigate to Extensions Page**:
   - Type `brave://extensions/` in address bar
   - OR click menu (⋮) → "Extensions"
3. **Enable Developer Mode**:
   - Toggle switch in top-right corner
   - Must be ON to load unpacked extensions
4. **Click "Load unpacked"** button
5. **Select Extension Folder**:
   - Navigate to `v2ray-site-router` directory
   - Select the folder containing `manifest.json`
   - Click "Select Folder" (or "Open")
6. **Verify Installation**:
   - Extension appears in list with name "V2Ray Site Router"
   - Version shows as "1.0.0"
   - No error messages displayed
7. **Pin Extension to Toolbar**:
   - Click puzzle icon (🧩) in toolbar
   - Find "V2Ray Site Router"
   - Click pin icon (📌) next to it
   - Extension icon now visible in toolbar

### Step 3: Verify Extension Loaded Correctly

1. **Check Extension Icon**:
   - Should show blue circle with "V2" text
   - If missing, reload extension from `brave://extensions/`
2. **Click Extension Icon**:
   - Popup should open
   - Shows current website's domain
   - Shows mode badge ("DR" or "V2")
   - Two buttons visible: "Route via V2Ray" and "Use Direct"
3. **Open Settings**:
   - Click ⚙️ icon in popup
   - Settings page opens in new tab
   - Shows protocol dropdown (HTTP/SOCKS5/Custom)
   - Shows host and port fields

---

## 🧪 PART 2: Functional Testing

### Test 1: Default State Verification

**Objective**: Verify extension starts in correct default state

**Steps**:
1. Open new tab → Visit any website (e.g., `https://example.com`)
2. Click extension icon
3. Observe badge color and text

**Expected Results**:
- ✅ Badge shows "DR" (green background #34A853)
- ✅ Popup shows current domain (e.g., "example.com")
- ✅ Both toggle buttons enabled
- ✅ No warning message displayed

**Pass Criteria**: All expected results match

---

### Test 2: Toggle to V2Ray Mode

**Objective**: Verify switching to V2Ray mode works

**Steps**:
1. With popup open on `example.com`
2. Click "Route via V2Ray" button
3. Observe badge change
4. Close popup
5. Re-open popup

**Expected Results**:
- ✅ Badge immediately changes to "V2" (blue background #4285F4)
- ✅ Popup closes after click
- ✅ Re-opening popup shows "V2" badge
- ✅ Button "Route via V2Ray" appears selected/active

**Pass Criteria**: Badge updates and persists

---

### Test 3: Toggle Back to Direct Mode

**Objective**: Verify switching back to Direct mode works

**Steps**:
1. With popup open (currently in V2Ray mode)
2. Click "Use Direct" button
3. Observe badge change

**Expected Results**:
- ✅ Badge changes back to "DR" (green background)
- ✅ Mode persists after closing/reopening popup

**Pass Criteria**: Toggle works bidirectionally

---

### Test 4: Subdomain Matching

**Objective**: Verify rules apply to subdomains

**Steps**:
1. Visit `https://example.com`
2. Set mode to "Route via V2Ray"
3. Open new tab → Visit `https://sub.example.com`
4. Open new tab → Visit `https://www.example.com`
5. Check badge on each subdomain

**Expected Results**:
- ✅ `sub.example.com` shows "V2" badge
- ✅ `www.example.com` shows "V2" badge
- ✅ Different domain (e.g., `google.com`) shows default "DR"

**Test Domains to Try**:
```
Primary: example.com → set to V2Ray
Subdomains to verify:
- mail.example.com → should be V2Ray
- api.example.com → should be V2Ray
- blog.example.com → should be V2Ray

Control (different domain):
- google.com → should be DR (default)
```

**Pass Criteria**: All subdomains inherit parent domain rule

---

### Test 5: Settings Page - Protocol Selection

**Objective**: Verify protocol configuration works

**Steps**:
1. Click ⚙️ in popup → Opens settings page
2. Note current protocol (should be HTTP by default)
3. Change to "SOCKS5 Proxy"
4. Observe host/port auto-fill
5. Click "Save"
6. Verify confirmation message
7. Return to popup → Click ⚙️ again
8. Verify settings persisted

**Expected Results**:
- ✅ HTTP selected → Host: 127.0.0.1, Port: 10809
- ✅ SOCKS5 selected → Host: 127.0.0.1, Port: 10808
- ✅ Save shows "✅ Settings saved!" message
- ✅ Settings persist after closing/reopening

**Pass Criteria**: Protocol switches correctly with auto-fill

---

### Test 6: Settings Page - Custom Configuration

**Objective**: Verify custom host/port can be set

**Steps**:
1. In settings, select "Custom" protocol
2. Change host to `192.168.1.100`
3. Change port to `8888`
4. Click "Save"
5. Reload settings page

**Expected Results**:
- ✅ Custom values accepted
- ✅ Values persist after save/reload
- ✅ No validation errors for valid IP/port

**Pass Criteria**: Custom configuration saves correctly

---

### Test 7: Settings Page - Validation

**Objective**: Verify input validation works

**Tests to Perform**:

| Test Case | Input | Expected Result |
|-----------|-------|-----------------|
| Empty host | Host: `` | ❌ Save blocked or error shown |
| Invalid port | Port: `99999` | ❌ Error: port must be 1-65535 |
| Invalid port | Port: `0` | ❌ Error: port must be 1-65535 |
| Invalid port | Port: `abc` | ❌ Error: port must be numeric |
| Valid edge | Port: `1` | ✅ Accepted |
| Valid edge | Port: `65535` | ✅ Accepted |

**Pass Criteria**: Invalid inputs rejected, valid inputs accepted

---

### Test 8: Persistence Across Browser Restart

**Objective**: Verify settings survive browser restart

**Steps**:
1. Set `example.com` to "Route via V2Ray"
2. Set `test.com` to "Use Direct"
3. Configure custom proxy settings
4. Close Brave completely
5. Reopen Brave
6. Visit `example.com` → Check badge
7. Visit `test.com` → Check badge
8. Open settings → Verify config

**Expected Results**:
- ✅ `example.com` still shows "V2"
- ✅ `test.com` still shows "DR"
- ✅ Proxy settings unchanged

**Pass Criteria**: All data persists across restart

---

### Test 9: Tab Switching Behavior

**Objective**: Verify badge updates when switching tabs

**Steps**:
1. Open Tab 1: `example.com` → Set to V2Ray
2. Open Tab 2: `google.com` → Leave as Direct
3. Open Tab 3: `sub.example.com` → Should inherit V2Ray
4. Switch between tabs rapidly
5. Observe badge on each tab

**Expected Results**:
- ✅ Tab 1: Shows "V2"
- ✅ Tab 2: Shows "DR"
- ✅ Tab 3: Shows "V2"
- ✅ Badge updates instantly on tab switch

**Pass Criteria**: Badge reflects correct mode per tab

---

## ⚠️ PART 3: Error Handling Tests

### Test 10: V2RayN Not Running - Graceful Fallback

**Objective**: Verify extension handles unreachable proxy gracefully

**Prerequisites**: 
- Ensure V2RayN is STOPPED
- Have a site configured to use V2Ray

**Steps**:
1. Stop V2RayN application
2. Visit a site previously set to "Route via V2Ray"
3. Click extension icon
4. Observe badge and messages

**Expected Results**:
- ✅ Extension does NOT crash
- ✅ Either:
  - Badge shows "⚠️" (orange) with fallback to Direct
  - OR badge stays "V2" but browsing works in Direct mode
- ✅ Warning message shown in popup: "⚠️ V2RayN unreachable — switched to Direct"
- ✅ User can continue browsing normally

**Pass Criteria**: Graceful degradation, no blocking

---

### Test 11: Wrong Port Configuration

**Objective**: Verify behavior with incorrect port

**Steps**:
1. Start V2RayN with HTTP on 10809
2. In extension settings, set port to `9999` (wrong)
3. Set a site to "Route via V2Ray"
4. Try to load the site

**Expected Results**:
- ✅ Site eventually loads (fallback to Direct)
- ✅ Warning displayed to user
- ✅ Extension remains functional

**Pass Criteria**: No hang, graceful fallback

---

### Test 12: Storage Corruption Recovery

**Objective**: Verify extension handles corrupted storage

**Steps**:
1. Open DevTools Console (F12)
2. Run: `chrome.storage.local.clear()`
3. Reload extension
4. Open popup

**Expected Results**:
- ✅ Extension loads without errors
- ✅ Defaults applied (HTTP, 127.0.0.1:10809)
- ✅ All sites show default "DR" mode
- ✅ No crash or undefined behavior

**Pass Criteria**: Clean recovery from empty storage

---

## 🎯 PART 4: Edge Case Tests

### Test 13: Special TLD Domains

**Objective**: Verify correct handling of complex TLDs

**Domains to Test**:
```
- example.co.uk → Set to V2Ray
- mail.example.co.uk → Should inherit V2Ray
- example.co.jp → Set to V2Ray
- test.example.co.jp → Should inherit V2Ray
- example.com.au → Set to V2Ray
- www.example.com.au → Should inherit V2Ray
```

**Pass Criteria**: Subdomain matching works for multi-part TLDs

---

### Test 14: Localhost and Internal IPs

**Objective**: Verify behavior with local addresses

**URLs to Test**:
```
- http://localhost:8080
- http://127.0.0.1:3000
- http://192.168.1.1
```

**Expected Results**:
- ✅ Extension popup opens correctly
- ✅ Domain extracted properly
- ✅ Mode can be toggled
- ✅ No errors in console

**Note**: These may bypass proxy anyway due to PAC script defaults

---

### Test 15: Rapid Toggle Testing

**Objective**: Verify stability under rapid user input

**Steps**:
1. Open popup on any site
2. Rapidly click "Route via V2Ray" / "Use Direct" 10+ times
3. Observe behavior

**Expected Results**:
- ✅ No crashes
- ✅ Final state matches last click
- ✅ No duplicate storage writes causing issues

**Pass Criteria**: Stable under rapid input

---

### Test 16: Multiple Sites Simultaneously

**Objective**: Verify independent per-site rules

**Steps**:
1. Open 5 different domains in separate tabs
2. Set each to different modes:
   - Tab 1: example.com → V2Ray
   - Tab 2: google.com → Direct
   - Tab 3: github.com → V2Ray
   - Tab 4: stackoverflow.com → Direct
   - Tab 5: reddit.com → V2Ray
3. Switch between all tabs
4. Verify each shows correct badge

**Expected Results**:
- ✅ Each site maintains independent setting
- ✅ No cross-contamination
- ✅ All badges correct after switching

**Pass Criteria**: Per-site isolation works perfectly

---

## 📊 PART 5: Performance Tests

### Test 17: Badge Update Latency

**Objective**: Measure badge update speed

**Steps**:
1. Open DevTools Performance tab
2. Click toggle button in popup
3. Measure time until badge updates

**Expected Results**:
- ✅ Badge updates within 100ms
- ✅ No perceptible delay

---

### Test 18: Storage Size After Extended Use

**Objective**: Verify storage doesn't grow unbounded

**Steps**:
1. Set rules for 50 different domains
2. Open DevTools Console
3. Run:
   ```javascript
   chrome.storage.local.get(null, items => {
     console.log(JSON.stringify(items).length + ' bytes');
     console.log('Keys:', Object.keys(items));
   });
   ```

**Expected Results**:
- ✅ Storage size reasonable (< 100KB for 50 domains)
- ✅ No duplicate entries

---

## ✅ Test Results Template

Copy this template to track your testing:

```markdown
## Test Results

Tester: _______________
Date: _______________
Brave Version: _______________

| Test # | Test Name | Pass/Fail | Notes |
|--------|-----------|-----------|-------|
| 1 | Default State | ☐ Pass ☐ Fail | |
| 2 | Toggle to V2Ray | ☐ Pass ☐ Fail | |
| 3 | Toggle to Direct | ☐ Pass ☐ Fail | |
| 4 | Subdomain Matching | ☐ Pass ☐ Fail | |
| 5 | Protocol Selection | ☐ Pass ☐ Fail | |
| 6 | Custom Config | ☐ Pass ☐ Fail | |
| 7 | Input Validation | ☐ Pass ☐ Fail | |
| 8 | Persistence | ☐ Pass ☐ Fail | |
| 9 | Tab Switching | ☐ Pass ☐ Fail | |
| 10 | V2RayN Down | ☐ Pass ☐ Fail | |
| 11 | Wrong Port | ☐ Pass ☐ Fail | |
| 12 | Storage Clear | ☐ Pass ☐ Fail | |
| 13 | Special TLDs | ☐ Pass ☐ Fail | |
| 14 | Localhost | ☐ Pass ☐ Fail | |
| 15 | Rapid Toggle | ☐ Pass ☐ Fail | |
| 16 | Multiple Sites | ☐ Pass ☐ Fail | |
| 17 | Latency | ☐ Pass ☐ Fail | |
| 18 | Storage Size | ☐ Pass ☐ Fail | |

Overall Result: ☐ PASS ☐ FAIL

Issues Found:
1. 
2. 
3. 

Recommendations:
```

---

## 🔍 Common Issues & Solutions

### Issue: Extension Icon Not Showing
**Solution**:
```
1. Go to brave://extensions/
2. Find "V2Ray Site Router"
3. Click "Details"
4. Ensure "Allow in Incognito" if needed
5. Click puzzle icon → Pin extension
```

### Issue: Badge Not Updating
**Solution**:
```
1. Check browser console for errors (F12)
2. Reload extension from brave://extensions/
3. Clear storage: chrome.storage.local.clear()
4. Restart Brave
```

### Issue: Proxy Rules Not Applying
**Solution**:
```
1. Verify V2RayN is running
2. Check port configuration matches V2RayN
3. Refresh the problematic tab (F5)
4. Check PAC script in background.js console
```

### Issue: Subdomain Matching Not Working
**Solution**:
```
1. Ensure you set rule for base domain (example.com not www.example.com)
2. Clear storage and re-test
3. Check getBaseDomain() function in background.js
```

### Issue: Settings Not Saving
**Solution**:
```
1. Check browser permissions for extension
2. Ensure storage quota not exceeded
3. Check console for storage errors
4. Try clearing storage and re-saving
```

---

## 🎉 Testing Complete Checklist

- [ ] All 18 tests executed
- [ ] Results documented
- [ ] Issues logged with steps to reproduce
- [ ] Extension stable under normal use
- [ ] Error handling verified
- [ ] Performance acceptable
- [ ] Ready for production use

**Congratulations!** If all tests pass, your V2Ray Site Router extension is working correctly! 🚀
