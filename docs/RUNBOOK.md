# Runbook - Save2Notion

## Installation

### Prerequisites
- Chrome 88+ or Chromium browser
- Node.js (optional, for development)

### Step 1: Load Extension

```bash
# In Chrome:
chrome://extensions/
```

1. Enable "Developer mode" (top right corner)
2. Click "Load unpacked"
3. Select the `save2notion/` folder

### Step 2: Configure Icons

If you don't have icons, the extension will work but show a default icon. To add custom icons:

1. Create PNG images in `save2notion/icons/`:
   - `icon16.png` (16x16)
   - `icon48.png` (48x48)
   - `icon128.png` (128x128)
2. Reload the extension at `chrome://extensions/`

## Initial Setup

### Create Notion Integration

1. Go to https://www.notion.so/my-integrations
2. Click "New integration"
3. Name: "Save2Notion" (or your preference)
4. Capabilities: Read, Write, Insert
5. Copy the **Internal Integration Token** (starts with `secret_`)

### Create/Prepare Database

The database must have these properties:

| Name | Type |
|------|------|
| Name | Title |
| URL | URL |
| Date Added | Date |
| Type | Select |
| Tags | Multi-select |
| Source | Select |

### Share Database

1. In Notion, open the database
2. Click on `⋯` (three dots)
3. "Connect to" → Find your integration
4. Confirm

### Add Instance in Extension

1. Click on Save2Notion icon
2. Click ⚙️ (settings)
3. Click "Add Instance"
4. Fill in:
   - **Name**: "Personal", "Work", etc.
   - **Token**: Your integration token
   - **Database ID**: From Notion URL (32 characters)
   - **Color**: Choose a color (optional)
5. Click "Save"

## Daily Use

### Save a URL

1. Navigate to the page you want to save
2. Click Save2Notion icon
3. Verify URL and title
4. Select instance (if no default)
5. Adjust type and tags if needed
6. Click "Save to Notion"
7. Verify success message

### Change Instance

1. In the popup, use the "Instance" dropdown
2. Select another configured instance
3. The selection is saved for next time

### Tag Management

- **Auto-detected**: Shown automatically based on domain
- **Add**: Type in input and press Enter or comma
- **Remove**: Click the × on the tag

## Troubleshooting

### Error: "Database not found"

**Cause**: Incorrect Database ID or not shared

**Solution**:
1. Verify Database ID (32 characters, no dashes)
2. Go to Notion → Database → ⋯ → Connect to → Your integration
3. Verify integration has access

### Error: "Invalid token"

**Cause**: Incorrect or expired token

**Solution**:
1. Go to notion.so/my-integrations
2. Edit your integration
3. In "Internal Integration Secrets", regenerate token
4. Update in extension Settings

### Error: "Validation error"

**Cause**: Database doesn't have the correct properties

**Solution**:
1. Verify database has: Name, URL, Date Added
2. Names must match exactly (case sensitive)

### Instances not showing

**Cause**: No instances configured

**Solution**:
1. Click ⚙️
2. Add new instance

## Expected Results

### Success

- Popup shows green message: "Saved correctly to [instance]"
- New page appears in Notion database
- Page has: title, URL, date, type, tags

### Failure

- Popup shows red message with error description
- No page created in Notion
- Check troubleshooting section

## Update

To update the extension:

1. Go to `chrome://extensions/`
2. Click the refresh icon on the extension
3. Or delete and reload

## Notes

- Tokens are stored locally in the browser
- Not synced with Google Account
- Each Chrome profile has its own configuration
