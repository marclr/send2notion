# Save2Notion

<p align="center">
  <img src="logo.png" alt="Save2Notion" width="200">
</p>

Chrome extension to save articles and URLs directly to a Notion database.

## Features

- Save URLs with metadata (title, type, tags) to Notion
- Auto-detect content type (Video, Blog, News, Code, Docs, Article)
- Auto-detect tags based on domain
- Multiple Notion instances (personal, work, etc.)
- Duplicate URL detection - warns before saving
- Keyboard shortcut (Alt+S) for quick save
- Customizable property names per instance
- Success/error notifications

## Requirements

- Chrome 88+ or Chromium-based browser
- Notion account
- Notion database with required properties

## Project Structure

```
save2notion/
├── manifest.json          # Extension configuration (MV3)
├── popup/                 # Popup UI
│   ├── popup.html
│   ├── popup.js
│   └── popup.css
├── settings/              # Settings page
│   ├── settings.html
│   ├── settings.js
│   └── settings.css
├── background/            # Service worker
│   └── background.js
├── utils/                 # Utilities
│   ├── detector.js       # Auto-detect type/tags
│   └── storage.js        # chrome.storage wrapper
└── icons/                 # Extension icons
```

## Installation

1. Clone or download this project
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (top right)
4. Click "Load unpacked" and select the `save2notion` folder

## Initial Setup

### 1. Create Notion Integration

1. Go to [notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Click "New integration"
3. Name it (e.g., "Save2Notion")
4. Copy the **Internal Integration Token**

### 2. Create the Database

Create a Notion database with these properties:

| Property | Type | Required | Example |
|----------|------|----------|---------|
| Name | Title | Yes | "My Article" |
| URL | URL | Yes | https://example.com |
| Added | Date | Yes | 2024-01-15 |
| Type | Select | No | Video, Blog... |
| Tags | Multi-select | No | github, dev |
| Source | Select | No | youtube, medium |

**Notes:**
- Property names must match exactly (case-sensitive)
- Rename properties in settings if yours differ
- Share the database with your integration

### 3. Share the Database

1. Click ⋯ on the database header
2. Select "Connect to"
3. Choose your integration

### 4. Configure in Extension

1. Click the Save2Notion icon
2. Click the gear icon (⚙️)
3. Click "Add Instance"
4. Enter:
   - **Name**: Personal, Work, etc.
   - **Token**: Your integration token
   - **Database ID**: 32-character ID from the URL
5. Save

## Usage

### Popup

1. Navigate to any page
2. Click the Save2Notion icon
3. Verify URL and title
4. Select instance if needed
5. Modify type/tags if desired
6. Click "Save to Notion"

### Keyboard Shortcut

Press **Alt+S** (or **Option+S** on Mac) to quick-save without opening the popup. Uses your last used instance.

## Keyboard Shortcuts

- **Enter**: Save (when not in tags input)
- **Escape**: Close popup
- **Alt+S / Option+S**: Quick save current tab

## Troubleshooting

### "Database not found"
- Verify Database ID (32 characters)
- Ensure database is shared with integration

### "Invalid token"
- Token should start with `secret_`
- Recreate if necessary

### "Validation error"
- Check database has all required properties
- Property names must match exactly

### Extension not loading
- Ensure Developer mode is enabled
- Check for errors in `chrome://extensions/` → "Errors"

## Security

- Tokens stored in `chrome.storage.local` (local, not synced)
- No hardcoded credentials
- Restricted CSP in manifest
- Minimal permissions: `tabs`, `storage`, `notifications`

## License

MIT
