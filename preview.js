/* ============================================================
   PREVIEW.JS — Animation Preview Logik
   ============================================================ */

const previewCanvas = document.getElementById("previewCanvas");
const previewCtx = previewCanvas.getContext("2d");

const zoomInput = document.getElementById("zoomInput");
const zoomLabel = document.getElementById("zoomLabel");

const durationInput = document.getElementById("durationInput");
const durationLabel = document.getElementById("durationLabel");

const startPreviewBtn = document.getElementById("startPreviewBtn");
const stopPreviewBtn = document.getElementById("stopPreviewBtn");

let previewTimer = null;

/* ============================================================
   AUTOMATISCHER PREVIEW-ZOOM
   ============================================================ */
function autoPreviewZoom() {
  if (!spriteLoaded || !frameData.length) return;

  const f = frameData[0];

  const zoomX = previewCanvas.width  / f.cropW;
  const zoomY = previewCanvas.height / f.cropH;

  const autoZoom = Math.floor(Math.min(zoomX, zoomY) * 100);

  zoomInput.value = autoZoom;
  zoomLabel.textContent = autoZoom + "%";
}

/* ============================================================
   WIRD VON editor.js AUFGERUFEN
   ============================================================ */
function onSpriteLoadedForPreview() {
  startPreviewBtn.disabled = false;
  stopPreviewBtn.disabled = true;

  autoPreviewZoom();
  durationLabel.textContent = durationInput.value + " s";
}

/* ============================================================
   UI EVENTS
   ============================================================ */
zoomInput.addEventListener("input", () => {
  zoomLabel.textContent = zoomInput.value + "%";
  drawPreviewFrame(currentFrameIndex);
});

durationInput.addEventListener("input", () => {
  durationLabel.textContent = durationInput.value + " s";
});

/* ============================================================
   EINZELNES FRAME ZEICHNEN
   ============================================================ */
function drawPreviewFrame(idx) {
  previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
  if (!spriteLoaded || !frameData.length) return;

  const rows = parseInt(rowsInput.value);
  const cols = parseInt(colsInput.value);

  const frameW = sprite.width / cols;
  const frameH = sprite.height / rows;

  const row = Math.floor(idx / cols);
  const col = idx % cols;

  const sx = col * frameW;
  const sy = row * frameH;

  const f = frameData[idx];

  const zoom = parseInt(zoomInput.value) / 100;

  // Anchor unten, 10px Abstand
  const centerX = previewCanvas.width / 2;
  const centerY = previewCanvas.height - 10;

  const drawX = centerX - f.anchorX * zoom;
  const drawY = centerY - f.cropH * zoom;

  previewCtx.drawImage(
    sprite,
    sx + f.cropX,
    sy + f.cropY,
    f.cropW,
    f.cropH,
    drawX,
    drawY,
    f.cropW * zoom,
    f.cropH * zoom
  );
}

/* ============================================================
   ANIMATION STARTEN
   ============================================================ */
startPreviewBtn.addEventListener("click", () => {
  if (!spriteLoaded || !frameData.length) return;

  stopPreview();

  startPreviewBtn.disabled = true;
  stopPreviewBtn.disabled = false;

  const total = frameData.length;
  const duration = parseFloat(durationInput.value) * 1000;
  const frameTime = duration / total;

  let idx = 0;

  previewTimer = setInterval(() => {
    drawPreviewFrame(idx);
    idx = (idx + 1) % total;
  }, Math.max(frameTime, 30));
});

/* ============================================================
   ANIMATION STOPPEN
   ============================================================ */
stopPreviewBtn.addEventListener("click", stopPreview);

function stopPreview() {
  if (previewTimer) clearInterval(previewTimer);
  previewTimer = null;

  stopPreviewBtn.disabled = true;
  startPreviewBtn.disabled = false;
}