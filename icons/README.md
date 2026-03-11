# Save2Notion Icons

The extension requires three icons in PNG format.

## Required Files

- `icon16.png` - 16x16 px
- `icon48.png` - 48x48 px  
- `icon128.png` - 128x128 px

## How to Generate

### Option 1: Online Tools
Use a tool like https://www.favicon.cc/ or https://realfavicongenerator.net/

### Option 2: ImageMagick
```bash
convert -size 128x128 xc:"#6366f1" icon128.png
convert -size 48x48 xc:"#6366f1" icon48.png
convert -size 16x16 xc:"#6366f1" icon16.png
```

### Option 3: Python
```python
from PIL import Image

for size in [16, 48, 128]:
    img = Image.new('RGB', (size, size), '#6366f1')
    img.save(f'icon{size}.png')
```

## Note

If there are no icons, Chrome will show a default icon. The extension will work correctly without them.
