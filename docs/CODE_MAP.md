# Code Map - Save2Notion

## General Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Chrome Extension                        │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐ │
│  │   Popup UI   │    │  Settings    │    │  Background  │ │
│  │  (popup/)    │    │  (settings/) │    │  (background/)│ │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘ │
│         │                   │                   │          │
│         └───────────────────┼───────────────────┘          │
│                             │                              │
│                    ┌────────▼────────┐                      │
│                    │    Utils        │                      │
│                    │  (detector.js)  │                      │
│                    │  (storage.js)   │                      │
│                    └─────────────────┘                      │
│                                                              │
│                    chrome.storage.local                      │
└─────────────────────────────────────────────────────────────┘

                           │
                           ▼
                 ┌──────────────────┐
                 │   Notion API     │
                 │ api.notion.com   │
                 └──────────────────┘
```

## Modules

### manifest.json (v1.1.0)
- Extension V3 configuration
- Permissions: `storage`, `tabs`, `notifications`
- Commands: `Alt+S` for quick-save
- Restrictive CSP
- Entry points: popup, settings, background

### popup/ (Main Interface)

| File | Responsibility |
|------|----------------|
| `popup.html` | Form structure |
| `popup.css` | Popup styles |
| `popup.js` | Logic: load tab, validate, save, keyboard shortcuts |

**Main functions:**
- `init()` - Initialization
- `loadInstances()` - Load instances from storage
- `loadCurrentTab()` - Get current tab data
- `saveToNotion()` - Send data to background (with duplicate check)
- `renderTags()` - Render detected tags

**Features:**
- Open in Notion link after save
- Duplicate URL detection
- Keyboard shortcuts (Enter to save, Escape to close)

### settings/ (Configuration)

| File | Responsibility |
|------|----------------|
| `settings.html` | Instance form |
| `settings.css` | Settings styles |
| `settings.js` | CRUD instances, test functionality |

### background/ (Service Worker)

| File | Responsibility |
|------|----------------|
| `background.js` | Message handling, API calls, notifications |

**Main functions:**
- `handleSaveToNotion(instance, data)` - Create page in Notion
- `checkDuplicateUrl(token, databaseId, url)` - Check if URL exists
- `buildNotionProperties(data)` - Build payload
- `formatNotionError(error)` - User-friendly errors

**Features:**
- Keyboard shortcut handler (Alt+S)
- Chrome notifications on save
- Duplicate detection via Notion API

### utils/

| File | Responsibility |
|------|----------------|
| `detector.js` | Auto-detect type/tags |
| `storage.js` | chrome.storage wrapper |

**detector.js:**
- `detectType(url)` → 'video'|'blog'|'news'|'code'|'docs'|'article'
- `detectTags(url)` → string[]
- `detectSource(url)` → string
- `detectAll(url)` → {type, tags, source}

**storage.js:**
- `getInstances()` / `setInstances()`
- `getInstance(id)` / `addInstance()` / `updateInstance()` / `deleteInstance()`
- `getLastInstanceId()` / `setLastInstanceId()`

## Data Flow

### Save URL to Notion

```
1. User clicks "Save"
   │
2. popup.js → chrome.runtime.sendMessage({
      action: 'saveToNotion',
      instance: {...},
      data: {url, title, type, tags}
    })
   │
3. (Optional) Check duplicate via Notion API query
   │
4. background.js receives message
   │
5. background.js → POST https://api.notion.com/v1/pages
   Header: Authorization: Bearer {token}
   Body: { parent: {database_id}, properties: {...} }
   │
6. Notion API responds
   │
7. background.js → sendResponse({success, pageId, url})
   │
8. popup.js shows success message with "Open in Notion" link
```

### Keyboard Shortcut (Alt+S)

```
1. User presses Alt+S
   │
2. chrome.commands.onCommand listener triggers
   │
3. Get current tab, instances, last used instance
   │
4. Auto-detect type and tags
   │
5. Save directly to Notion
   │
6. Show Chrome notification (success/error)
```

## Extension Points

- Add more detection patterns in `detector.js`
- Add custom properties in `background.js`
- Export/import configuration in `storage.js`

## Testing Points

- [x] Popup loads without errors
- [x] Tab data loads correctly
- [x] Instance dropdown populates
- [x] Last instance saves and restores
- [x] Auto-detection works (YouTube, Medium, GitHub)
- [x] Tags can be added/removed
- [x] Save to Notion works
- [x] Errors display correctly
- [x] Settings: add/edit/delete instances
- [x] "Open in Notion" link works
- [x] Duplicate detection works
- [x] Keyboard shortcut (Alt+S) works
- [x] Chrome notifications work
