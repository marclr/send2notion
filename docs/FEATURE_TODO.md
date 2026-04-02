# Feature TODO - Save2Notion

## Status: v1.1.0 ✅

### Implemented Features (v1.1.0)

Core:
- [x] Save current URL to Notion
- [x] Multi-instance (support N instances)
- [x] Auto-detect content type
- [x] Auto-detect tags by domain
- [x] Manual tags
- [x] Remember last used instance
- [x] Instance configuration UI
- [x] Success/error messages
- [x] Security (tokens in local storage)

New in v1.1.0:
- [x] **Open in Notion** link after save
- [x] **Keyboard shortcut** (Alt+S) for quick-save
- [x] **Duplicate detection** - warns if URL exists in database
- [x] **Chrome notifications** for keyboard shortcut feedback

### Removed Features

- Page content extraction (removed - unreliable due to anti-scraping measures)

## Roadmap / Future Features

### High Priority

- [ ] Dark mode support (auto-detect system theme)
- [ ] Save timestamp (exact time, not just date)
- [ ] Favicon as Notion page icon
- [ ] Export/import instance configuration

### Medium Priority

- [ ] Bulk save (save all open tabs)
- [ ] Offline queue (sync when online)
- [ ] Search saved items
- [ ] Templates (custom Notion layouts)

### Low Priority

- [ ] Custom icons
- [ ] Notion page creation (not just database entries)
- [ ] Sync back (edit from Notion)
- [ ] AI summarization

## Design Decisions

### Content Extraction

**Decision**: Removed - save metadata only

**Rationale**:
- Most websites have anti-scraping measures
- Readability cannot reliably extract clean content
- User can click the saved link to read the full article
- Notion already has a good reader experience

**Reconsideration trigger**: If Chrome introduces native reader mode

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

**Decision**: Minimal - tabs, storage, notifications

**Rationale**:
- `tabs` - Get current tab URL/title
- `storage` - Store instances and tokens
- `notifications` - Show keyboard shortcut feedback

**Reconsideration trigger**: If more features require broader access
