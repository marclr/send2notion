# Save2Notion

Chrome extension to save articles and URLs directly to a Notion database.

## Features

- Save URL and metadata from current tab to Notion
- Auto-detect content type (Video, Blog, News, Code, Docs, Article)
- Auto-detect tags based on domain
- Support for multiple Notion instances (personal, work, etc.)
- Persist last used instance
- Customizable tags (auto + manual)

## Requirements

- Chrome (version 88+) or Chromium-based browser
- Notion account
- Notion database with correct properties

## Project Structure

```
save2notion/
├── manifest.json          # Extension configuration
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
2. Create icons (see section below)
3. Open Chrome and navigate to `chrome://extensions/`
4. Enable "Developer mode" (top right corner)
5. Click "Load unpacked" and select the `save2notion` folder

## Initial Setup

### 1. Create Notion Integration

1. Go to [notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Click "New integration"
3. Give it a name (e.g., "Save2Notion")
4. Copy the **Internal Integration Token**

### 2. Create the Database

Create a database in Notion with these properties:

| Property | Type |
|----------|------|
| Name | Title |
| URL | URL |
| Date Added | Date |
| Type | Select |
| Tags | Multi-select |
| Source | Select |

### 3. Share the Database

1. Click the three dots on the database
2. Select "Connect to"
3. Find your integration and select it

### 4. Configure in Extension

1. Click the Save2Notion icon
2. Click the gear icon (⚙️)
3. Click "Add Instance"
4. Fill in:
   - **Name**: Personal/Work/etc.
   - **Token**: Your integration token
   - **Database ID**: The database ID (32 characters from the URL)
5. Save

## Usage

1. Navigate to any page you want to save
2. Click the Save2Notion icon
3. Verify URL and title are correct
4. Select instance if you don't have a default
5. Type and tags are auto-detected, but you can modify them
6. Click "Save to Notion"

## Icons

The extension requires icons in `icons/`. Create these files:

- `icon16.png` (16x16)
- `icon48.png` (48x48)
- `icon128.png` (128x128)

You can use any PNG image or generate with online tools.

## Security

- Tokens stored in `chrome.storage.local` (not synced)
- No hardcoded credentials
- Restrictive CSP in manifest
- Only `tabs` + `storage` permissions

## Troubleshooting

### "Database not found"
- Verify Database ID is correct (32 characters)
- Ensure database is shared with the integration

### "Invalid token"
- Verify token starts with `secret_`
- Recreate token if necessary

### "Validation error"
- Ensure database has all required properties
- Property names must match exactly

## License

MIT
