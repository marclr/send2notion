# Feature TODO - Save2Notion

## Status: Implemented ✅

### Implemented Features (v1.0.0)

- [x] Save current URL to Notion
- [x] Multi-instance (support N instances)
- [x] Auto-detect content type
- [x] Auto-detect tags by domain
- [x] Manual tags
- [x] Remember last used instance
- [x] Instance configuration UI
- [x] Success/error messages
- [x] Security (tokens in local storage)

## Roadmap / Future Features

### Pending

- [ ] Export/import instance configuration
- [ saves ] Recent history
- [ ] Duplicate prevention (check existing URL)
- [ ] Content detection with fetch (meta tags)
- [ ] Keyboard shortcut to save
- [ ] Custom icons

### Alternative Ideas

1. **Advanced detection**: Use external API (Wappalyzer) to detect technology type
2. **Preview**: Show article preview before saving
3. **Sync**: Export/import encrypted tokens
4. **Queue**: Save multiple URLs before sending to Notion

## Design Decisions

### Auto-Detection System

**Decision**: Domain pattern-based detector (regex/map)

**Alternatives considered**:
- External API (Wappalyzer) - costs, complexity
- Content scraping - slow, requires content script

**Selected**: Domain pattern map

**Reconsideration trigger**: If users request more accurate detection

### Storage

**Decision**: chrome.storage.local (not synced)

**Alternatives considered**:
- chrome.storage.sync - syncs across devices
- IndexedDB - overkill

**Selected**: Local to keep tokens secure on single device

**Reconsideration trigger**: If multi-device sync is requested

### Permissions

**Decision**: Only tabs + storage, no host_permissions

**Alternative**: Access to all URLs

**Selected**: Minimum privilege necessary

**Reconsideration trigger**: If more page data access is needed
