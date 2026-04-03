Technical Usage Guide
Overview
The Sprite Animation Editor is a browser‑based tool for preparing 2D sprite animations. It allows you to load a sprite sheet, define per‑frame crop regions, adjust anchor points, preview the animation, and export the processed frames as a new sprite sheet or as individual PNG files.

1. Loading a Sprite Sheet
- Click “Sprite‑Sheet” and select an image file.
- Set the number of Rows and Columns to match the layout of your sprite sheet.
- The tool automatically initializes all frames based on the grid.

2. Navigating Frames
- Use the ◀ / ▶ buttons or the numeric input to switch between frames.
- Enable “Inherit crop from previous frame” if you want new frames to copy the previous crop settings.

3. Editing Frame Crops
Each frame has its own crop region:
- X / Y define the top‑left offset inside the original frame.
- Width / Height define the cropped area.
- Changing the height automatically adjusts the crop upward to keep the anchor at the bottom.
All changes update the editor view in real time.

4. Anchor Point
- Only the X‑anchor is editable; the Y‑anchor is always aligned to the bottom of the crop.
- The anchor determines how the sprite is positioned in the animation preview and in exported frames.

5. Editor View
- The editor displays the full sprite sheet, the current frame, and all crop regions.
- Editor Zoom controls the scale of the sheet inside the editor window.
- Middle‑mouse dragging pans the view.

6. Animation Preview
- The preview shows the animation using the defined crops and anchor points.
- The sprite is automatically centered, with the anchor aligned near the bottom of the preview window.
- Preview Zoom adjusts the display scale without affecting the editor.
- Duration sets the total playback time for one animation loop.
Use Start and Stop to control playback.

7. Export Options
Export Sprite Sheet (PNG)
- Generates a new sprite sheet where all frames share a uniform size.
- Frames are padded and aligned based on their crop and anchor settings.
- You can choose the number of rows for the exported sheet.
Export Frames (ZIP)
- Exports each frame as an individual PNG file.
- All frames are rendered with consistent dimensions and padding.
- Files are packaged into a ZIP archive.

8. File Structure
The tool consists of:
- SpriteAnimationEditor.html — main interface
- style.css — UI layout and theme
- editor.js — frame editing logic
- preview.js — animation preview logic
- export.js — export functionality
All files work together without external dependencies except JSZip for ZIP export.

Wenn du willst, kann ich dir auch eine kurze Version, eine Setup‑Sektion, oder ein Feature‑List‑Block für GitHub ergänzen.

