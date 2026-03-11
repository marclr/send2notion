# Incremental Plan v1 - Save2Notion

**Date**: 2026-03-11  
**Status**: ✅ Completed  
**Objective**: Basic functional Chrome extension

---

## Scope

Develop a Chrome extension (Manifest V3) that allows saving URLs from the current tab to a Notion database, with support for multiple configurable instances and auto-detection of type/tags.

---

## Requirements Collected

1. **Browser**: Chrome/Chromium
2. **Auth**: Integration Token (no OAuth)
3. **Instances**: Scalable to N instances (runtime selection)
4. **Data to save**: URL + title + date + type + tags (complete)
5. **Auto-detection**: Content type and tags by domain
6. **Name**: Save2Notion
7. **Save**: One at a time (no queue)
8. **Persistence**: Remember last used instance

---

## Design Decisions

### Architecture

| Decision | Option | Justification |
|----------|--------|---------------|
| Manifest V3 | vs V2 | Current Chrome standard |
| Popup UI | vs Direct button | Need to edit type/tags |
| Service Worker | vs Background page | Required in V3 |

### Security

| Decision | Option | Justification |
|----------|--------|---------------|
| Storage | local (no sync) | Tokens don't leave device |
| Permissions | tabs + storage | Minimum privilege |
| CSP | Restrictive | Defense in depth |

### Auto-detection

| Decision | Option | Justification |
|----------|--------|---------------|
| Method | Pattern map | Simple, no external APIs |
| Tags | Predefined by domain | Major sites coverage |

---

## Decision Log

1. **Token Auth vs OAuth**
   - Selected: Token (Integration Token)
   - Not selected: OAuth
   - Justification: Simpler for personal use, no web flow required
   - Trigger: If user requests OAuth auth

2. **Save one at a time vs Queue**
   - Selected: One at a time
   - Not selected: URL queue
   - Justification: Simplicity, more direct UX
   - Trigger: If users request save while browsing

3. **Single browser vs Multi**
   - Selected: Chrome (extension)
   - Not selected: Firefox, Safari
   - Justification: User request
   - Trigger: If user requests support for other browsers

---

## Implementation Tasks

- [x] 1. Scaffold project (directories, manifest.json)
- [x] 2. Popup UI (HTML/CSS/JS)
- [x] 3. Type/tag detector (utils/detector.js)
- [x] 4. Storage wrapper (utils/storage.js)
- [x] 5. Settings page (HTML/CSS/JS)
- [x] 6. Background service worker (API calls)
- [x] 7. Manual testing
- [x] 8. Documentation (README, SPEC, RUNBOOK, CODE_MAP, FEATURE_TODO)

---

## Deliverables

```
save2notion/
├── manifest.json
├── popup/
│   ├── popup.html
│   ├── popup.js
│   └── popup.css
├── settings/
│   ├── settings.html
│   ├── settings.js
│   └── settings.css
├── background/
│   └── background.js
├── utils/
│   ├── detector.js
│   └── storage.js
├── docs/
│   ├── CODE_MAP.md
│   ├── RUNBOOK.md
│   ├── FEATURE_TODO.md
│   └── plans/
│       ├── INDEX.md
│       └── plan-v1.md
└── README.md
```

---

## Post-v1 Pending

1. PNG icons (16, 48, 128 px)
2. Testing in multiple Notion workspaces
3. Document database setup

---

## Notes

- Tokens are stored in chrome.storage.local
- The extension does NOT have access to sensitive data beyond the active tab
- Requires user to create integrations at notion.so/my-integrations
- Database must have properties: Name (Title), URL, Date Added, Type, Tags, Source
