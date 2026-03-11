# Save2Notion - Project Specification

## Overview

- **Project Name**: Save2Notion
- **Type**: Chrome Extension (Manifest V3)
- **Core Functionality**: Save web articles/URLs from current tab to Notion databases
- **Target Users**: Personal use (single user, multiple Notion instances)

## Functional Requirements

### Core Features

1. **Save Current Tab**
   - Get URL, title, favicon from active tab
   - Save to selected Notion database instance

2. **Multi-Instance Support**
   - Support for N Notion instances (scalable)
   - Instance selection via dropdown
   - Remember last used instance

3. **Auto-Detection**
   - Content type (Video, Blog, News, Code, Docs, Article)
   - Tags based on domain patterns
   - Source (domain name)

4. **Custom Tags**
   - Auto-detected tags displayed
   - Manual tag input (comma-separated)
   - Remove auto-detected tags

5. **Settings Page**
   - Add/Edit/Delete instances
   - Store: name, token, databaseId, color, properties (configurable field names)

### User Flow

1. User on any webpage → Click extension icon
2. Popup shows: URL, title, auto-detected type & tags
3. User selects instance (or uses last saved)
4. User modifies type/tags if needed
5. Click "Save" → Page created in Notion
6. Success/error message displayed

## Technical Architecture

### Components

| Component | File | Responsibility |
|-----------|------|---------------|
| Popup UI | `popup/popup.html` | Form UI, event handling |
| Popup Logic | `popup/popup.js` | Tab data, form validation |
| Settings UI | `settings/settings.html` | Instance management |
| Settings Logic | `settings/settings.js` | CRUD instances |
| Background Worker | `background/background.js` | Notion API calls |
| Detector | `utils/detector.js` | Auto-detect type/tags |
| Storage | `utils/storage.js` | chrome.storage wrapper |

### Data Flow

```
User Click → Popup.js → chrome.runtime.sendMessage → Background.js → Notion API
                                     ↓                             
                               Response → Popup.js → Show success/error

Fallback: If background worker doesn't respond in 3s → Direct fetch from popup
```

### Storage Schema

```javascript
{
  instances: [
    {
      id: "inst_xxx",
      name: "Personal",
      token: "secret_xxx",
      databaseId: "32charid",
      color: "#6366f1",
      properties: {
        title: "Name",    // configurable
        url: "URL",       // configurable
        date: "Added",    // configurable
        type: "Type",     // configurable
        tags: ""          // configurable (optional)
      }
    }
  ],
  lastInstanceId: "inst_xxx"
}
```

## Security Requirements

- [x] No hardcoded tokens
- [x] Tokens in chrome.storage.local
- [x] Restrictive CSP in manifest
- [x] Minimal permissions (tabs, storage)
- [x] No host_permissions
- [x] HTTPS only (Notion API)

## Notion Database Schema

**Note**: Property names are configurable from Settings. Default values:

| Property | Default Name | Type | Required |
|----------|--------------|------|----------|
| Name | Name | Title | Yes |
| URL | URL | URL | Yes |
| Date | Added | Date | Yes |
| Type | Type | Select | No |
| Tags | (configurable) | Multi-select | No |
| Source | (optional) | Select | No |

## Acceptance Criteria

- [ ] Extension loads in Chrome without errors
- [ ] Popup displays current tab URL and title
- [ ] Instance dropdown shows all configured instances
- [ ] Last used instance is pre-selected
- [ ] Auto-detection works for YouTube, Medium, GitHub, etc.
- [ ] Manual tags can be added and removed
- [ ] Save creates page in correct Notion database
- [ ] Settings page allows add/edit/delete instances
- [ ] Error messages are clear and actionable
