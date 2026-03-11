# Code Map - Save2Notion

## General Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Chrome Extension                        │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐   │
│  │   Popup UI   │    │  Settings    │    │  Background  │   │
│  │  (popup/)    │    │  (settings/) │    │  (background/)│   │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘   │
│         │                   │                   │            │
│         └───────────────────┼───────────────────┘            │
│                             │                                │
│                    ┌────────▼────────┐                        │
│                    │    Utils        │                        │
│                    │  (detector.js)  │                        │
│                    │  (storage.js)   │                        │
│                    └─────────────────┘                        │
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

### manifest.json
- Extension V3 configuration
- Permissions: `storage`, `tabs`
- Restrictive CSP
- Entry points: popup, settings, background

### popup/ (Main Interface)

| File | Responsibility |
|------|----------------|
| `popup.html` | Form structure |
| `popup.css` | Popup styles |
| `popup.js` | Logic: load tab, validate, send to background |

**Main functions:**
- `init()` - Initialization
- `loadInstances()` - Load instances from storage
- `loadCurrentTab()` - Get current tab data
- `saveToNotion()` - Send data to background
- `renderTags()` - Render detected tags

### settings/ (Configuration)

| File | Responsibility |
|------|----------------|
| `settings.html` | Instance form |
| `settings.css` | Settings styles |
| `settings.js` | CRUD instances |

**Main functions:**
- `loadInstances()` - List instances
- `saveInstance()` - Create/update instance
- `deleteInstance()` - Delete instance

### background/ (Service Worker)

| File | Responsibility |
|------|----------------|
| `background.js` | Message handling, API calls |

**Main functions:**
- `handleSaveToNotion(instance, data)` - Create page in Notion
- `buildNotionProperties(data)` - Build payload
- `formatNotionError(error)` - User-friendly errors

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
     data: {url, title, type, tags, source}
   })
   │
3. background.js receives message
   │
4. background.js → POST https://api.notion.com/v1/pages
   Header: Authorization: Bearer {token}
   Body: { parent: {database_id}, properties: {...} }
   │
5. Notion API responds
   │
6. background.js → sendResponse({success, pageId})
   │
7. popup.js shows success/error message
```

## Extension Points

- Add more detection patterns in `detector.js`
- Add custom properties in `background.js`
- Export/import configuration in `storage.js`

## Testing Points

- [ ] Popup loads without errors
- [ ] Tab data loads correctly
- [ ] Instance dropdown populates
- [ ] Last instance saves and restores
- [ ] Auto-detection works (YouTube, Medium, GitHub)
- [ ] Tags can be added/removed
- [ ] Save to Notion works
- [ ] Errors display correctly
- [ ] Settings: add/edit/delete instances
