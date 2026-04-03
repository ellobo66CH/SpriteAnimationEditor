/* ============================================================
   EXPORT.JS — Generiert PNG-Sprite-Sheet + Einzelbilder + ZIP
   ============================================================ */

/*
  Erwartet globale Variablen aus editor.js:
  - sprite
  - spriteLoaded
  - frameData[]
  - rowsInput, colsInput
*/

/* ============================================================
   SPRITE SHEET EXPORTIEREN (PNG)
   ============================================================ */
async function exportSpriteSheet() {
  if (!sprite || !spriteLoaded || !frameData.length) return;

  /* --- 1) Frame-Größe bestimmen --- */
  let maxW = 0;
  let maxH = 0;

  for (const f of frameData) {
    if (f.cropW > maxW) maxW = f.cropW;
    if (f.cropH > maxH) maxH = f.cropH;
  }

  const frameW = maxW + 20;  // Padding links/rechts 10px
  const frameH = maxH + 20;  // Padding oben/unten 10px

  /* --- 2) Rows abfragen --- */
  let rows = parseInt(prompt("Wie viele Rows soll das neue Sheet haben?", "4"));
  if (!rows || rows < 1) rows = 1;

  const totalFrames = frameData.length;
  const cols = Math.ceil(totalFrames / rows);
  const totalSlots = rows * cols;

  /* --- 3) Neues Canvas erstellen --- */
  const sheetCanvas = document.createElement("canvas");
  sheetCanvas.width = cols * frameW;
  sheetCanvas.height = rows * frameH;

  const ctx = sheetCanvas.getContext("2d");
  ctx.clearRect(0, 0, sheetCanvas.width, sheetCanvas.height);

  /* --- 4) Originalsheet-Daten --- */
  const originalCols = parseInt(colsInput.value);
  const originalRows = parseInt(rowsInput.value);
  const originalFrameW = sprite.width / originalCols;
  const originalFrameH = sprite.height / originalRows;

  /* --- 5) Frames rendern --- */
  for (let i = 0; i < totalSlots; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);

    const dx = col * frameW;
    const dy = row * frameH;

    if (i >= totalFrames) continue; // leere Slots transparent

    const f = frameData[i];

    const srcCol = i % originalCols;
    const srcRow = Math.floor(i / originalCols);

    const sx = srcCol * originalFrameW + f.cropX;
    const sy = srcRow * originalFrameH + f.cropY;

    ctx.drawImage(
      sprite,
      sx, sy, f.cropW, f.cropH,
      dx + 10,
      dy + (frameH - 10 - f.cropH),
      f.cropW, f.cropH
    );
  }

  /* --- 6) PNG downloaden --- */
  sheetCanvas.toBlob(blob => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "export_sheet.png";
    a.click();
    URL.revokeObjectURL(url);
  });
}

/* ============================================================
   EINZELBILDER EXPORTIEREN (ZIP)
   ============================================================ */
async function exportFramesAsZip() {
  if (!sprite || !spriteLoaded || !frameData.length) return;

  /* --- Frame-Größe bestimmen --- */
  let maxW = 0;
  let maxH = 0;

  for (const f of frameData) {
    if (f.cropW > maxW) maxW = f.cropW;
    if (f.cropH > maxH) maxH = f.cropH;
  }

  const frameW = maxW + 20;
  const frameH = maxH + 20;

  const zip = new JSZip();

  /* --- Originalsheet-Daten --- */
  const originalCols = parseInt(colsInput.value);
  const originalRows = parseInt(rowsInput.value);
  const originalFrameW = sprite.width / originalCols;
  const originalFrameH = sprite.height / originalRows;

  /* --- Alle Frames einzeln rendern --- */
  for (let i = 0; i < frameData.length; i++) {
    const f = frameData[i];

    const canvas = document.createElement("canvas");
    canvas.width = frameW;
    canvas.height = frameH;

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, frameW, frameH);

    const srcCol = i % originalCols;
    const srcRow = Math.floor(i / originalCols);

    const sx = srcCol * originalFrameW + f.cropX;
    const sy = srcRow * originalFrameH + f.cropY;

    ctx.drawImage(
      sprite,
      sx, sy, f.cropW, f.cropH,
      10,
      frameH - 10 - f.cropH,
      f.cropW, f.cropH
    );

    const blob = await new Promise(resolve => canvas.toBlob(resolve));
    zip.file(`frame_${String(i).padStart(3, "0")}.png`, blob);
  }

  /* --- ZIP generieren + downloaden --- */
  const zipBlob = await zip.generateAsync({ type: "blob" });

  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "frames_export.zip";
  a.click();
  URL.revokeObjectURL(url);
}

/* ============================================================
   UI-Hooks
   ============================================================ */
document.getElementById("exportSheetBtn").onclick = exportSpriteSheet;
document.getElementById("exportZipBtn").onclick = exportFramesAsZip;