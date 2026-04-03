/* ============================================================
   EDITOR.JS — Frame-Editor mit globalem Sprite-Sheet Hintergrund
   ============================================================ */

/* --- DOM ELEMENTS --- */
const spriteInput = document.getElementById("spriteInput");
const rowsInput = document.getElementById("rowsInput");
const colsInput = document.getElementById("colsInput");

const frameIndexInput = document.getElementById("frameIndexInput");
const prevFrameBtn = document.getElementById("prevFrameBtn");
const nextFrameBtn = document.getElementById("nextFrameBtn");
const frameInfo = document.getElementById("frameInfo");

const inheritCropCheckbox = document.getElementById("inheritCropCheckbox");

const cropXInput = document.getElementById("cropXInput");
const cropYInput = document.getElementById("cropYInput");
const cropWInput = document.getElementById("cropWInput");
const cropHInput = document.getElementById("cropHInput");

const anchorXInput = document.getElementById("anchorXInput");

const editorZoomInput = document.getElementById("editorZoomInput");
const editorZoomLabel = document.getElementById("editorZoomLabel");

const editorCanvas = document.getElementById("editorCanvas");
const editorCtx = editorCanvas.getContext("2d");

/* --- STATE --- */
let sprite = null;
let spriteLoaded = false;

let frameData = [];
let currentFrameIndex = 0;

let panX = 0;
let panY = 0;

/* ============================================================
   SPRITE LOADING
   ============================================================ */
spriteInput.addEventListener("change", () => {
  const file = spriteInput.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = e => {
    sprite = new Image();
    sprite.src = e.target.result;
    sprite.onload = () => {

      /* --- RESET ALL STATE --- */
      panX = 0;
      panY = 0;
      currentFrameIndex = 0;

      editorZoomInput.value = 100;
      editorZoomLabel.textContent = "100%";

      zoomInput.value = 150;
      zoomLabel.textContent = "150%";

      durationInput.value = 1.5;
      durationLabel.textContent = "1.5 s";

      inheritCropCheckbox.checked = false;

      /* --- CONTINUE LOADING --- */
      spriteLoaded = true;
      initFrames();
      updateFrameInfo();
      syncUIFromFrame();
      drawEditor();

      if (typeof onSpriteLoadedForPreview === "function") {
        onSpriteLoadedForPreview();
      }
    };
  };
  reader.readAsDataURL(file);
});

/* ============================================================
   INITIALISIERE FRAMES
   ============================================================ */
function initFrames() {
  const rows = parseInt(rowsInput.value);
  const cols = parseInt(colsInput.value);
  const total = rows * cols;

  const frameW = sprite.width / cols;
  const frameH = sprite.height / rows;

  frameData = [];

  for (let i = 0; i < total; i++) {
    frameData.push({
      cropX: 0,
      cropY: 0,
      cropW: frameW,
      cropH: frameH,
      anchorX: frameW / 2
    });
  }

  currentFrameIndex = 0;
  frameIndexInput.value = 0;
}

/* ============================================================
   FIX: ROWS/COLS ÄNDERUNG → FRAMES NEU BERECHNEN
   ============================================================ */
rowsInput.addEventListener("change", () => {
  if (!spriteLoaded) return;
  initFrames();
  updateFrameInfo();
  syncUIFromFrame();
  drawEditor();
});

colsInput.addEventListener("change", () => {
  if (!spriteLoaded) return;
  initFrames();
  updateFrameInfo();
  syncUIFromFrame();
  drawEditor();
});

/* ============================================================
   FRAME NAVIGATION
   ============================================================ */
prevFrameBtn.addEventListener("click", () => {
  const total = frameData.length;
  currentFrameIndex = (currentFrameIndex - 1 + total) % total;
  frameIndexInput.value = currentFrameIndex;
  updateFrameInfo();
  syncUIFromFrame();
  drawEditor();
});

nextFrameBtn.addEventListener("click", () => {
  const total = frameData.length;
  const oldIndex = currentFrameIndex;

  currentFrameIndex = (currentFrameIndex + 1) % total;

  if (inheritCropCheckbox.checked && currentFrameIndex > 0) {
    const prev = frameData[oldIndex];
    const cur = frameData[currentFrameIndex];
    Object.assign(cur, JSON.parse(JSON.stringify(prev)));
  }

  frameIndexInput.value = currentFrameIndex;
  updateFrameInfo();
  syncUIFromFrame();
  drawEditor();
});

frameIndexInput.addEventListener("change", () => {
  const idx = parseInt(frameIndexInput.value);
  currentFrameIndex = Math.max(0, Math.min(frameData.length - 1, idx));
  frameIndexInput.value = currentFrameIndex;
  updateFrameInfo();
  syncUIFromFrame();
  drawEditor();
});

function updateFrameInfo() {
  frameInfo.textContent = `Frame ${currentFrameIndex} / ${frameData.length - 1}`;
}

/* ============================================================
   UI <-> FRAME DATA SYNC
   ============================================================ */
function syncUIFromFrame() {
  const f = frameData[currentFrameIndex];
  cropXInput.value = Math.round(f.cropX);
  cropYInput.value = Math.round(f.cropY);
  cropWInput.value = Math.round(f.cropW);
  cropHInput.value = Math.round(f.cropH);
  anchorXInput.value = Math.round(f.anchorX);
}

function syncFrameFromUI() {
  const f = frameData[currentFrameIndex];
  f.cropX = parseFloat(cropXInput.value) || 0;
  f.cropY = parseFloat(cropYInput.value) || 0;
  f.cropW = Math.max(1, parseFloat(cropWInput.value) || 1);
  f.cropH = Math.max(1, parseFloat(cropHInput.value) || 1);
  f.anchorX = parseFloat(anchorXInput.value) || 0;
  drawEditor();
}

[cropXInput, cropYInput, cropWInput, anchorXInput]
  .forEach(inp => inp.addEventListener("change", syncFrameFromUI));

/* ============================================================
   CROP HEIGHT GROWS UPWARDS
   ============================================================ */
cropHInput.addEventListener("change", () => {
  const f = frameData[currentFrameIndex];

  const newH = Math.max(1, parseFloat(cropHInput.value) || 1);
  const oldH = f.cropH;

  const delta = newH - oldH;
  f.cropY -= delta;
  f.cropH = newH;

  syncUIFromFrame();
  drawEditor();
});
/* ============================================================
   EDITOR CANVAS RENDERING
   ============================================================ */
editorZoomInput.addEventListener("input", () => {
  editorZoomLabel.textContent = editorZoomInput.value + "%";
  drawEditor();
});

function drawEditor() {
  editorCtx.clearRect(0, 0, editorCanvas.width, editorCanvas.height);
  if (!spriteLoaded) return;

  const sheetW = sprite.width;
  const sheetH = sprite.height;

  const baseScale = Math.min(
    editorCanvas.width / sheetW,
    editorCanvas.height / sheetH
  );

  const zoom = parseInt(editorZoomInput.value) / 100;
  const scale = baseScale * zoom;

  const drawW = sheetW * scale;
  const drawH = sheetH * scale;

  const offsetX = (editorCanvas.width - drawW) / 2 + panX;
  const offsetY = (editorCanvas.height - drawH) / 2 + panY;

  editorCtx.drawImage(sprite, offsetX, offsetY, drawW, drawH);

  const rows = parseInt(rowsInput.value);
  const cols = parseInt(colsInput.value);
  const frameW = sheetW / cols;
  const frameH = sheetH / rows;

  for (let i = 0; i < frameData.length; i++) {
    if (i === currentFrameIndex) continue;

    const f = frameData[i];
    const row = Math.floor(i / cols);
    const col = i % cols;

    const frameX = col * frameW;
    const frameY = row * frameH;

    const cropScreenX = offsetX + (frameX + f.cropX) * scale;
    const cropScreenY = offsetY + (frameY + f.cropY) * scale;
    const cropScreenW = f.cropW * scale;
    const cropScreenH = f.cropH * scale;

    editorCtx.strokeStyle = "rgba(255,255,255,0.25)";
    editorCtx.lineWidth = 1;
    editorCtx.strokeRect(cropScreenX, cropScreenY, cropScreenW, cropScreenH);
  }

  const idx = currentFrameIndex;
  const row = Math.floor(idx / cols);
  const col = idx % cols;

  const frameX = col * frameW;
  const frameY = row * frameH;

  const frameScreenX = offsetX + frameX * scale;
  const frameScreenY = offsetY + frameY * scale;

  editorCtx.strokeStyle = "rgba(0,255,255,0.8)";
  editorCtx.lineWidth = 2;
  editorCtx.strokeRect(
    frameScreenX,
    frameScreenY,
    frameW * scale,
    frameH * scale
  );

  const f = frameData[idx];

  const cropScreenX = offsetX + (frameX + f.cropX) * scale;
  const cropScreenY = offsetY + (frameY + f.cropY) * scale;
  const cropScreenW = f.cropW * scale;
  const cropScreenH = f.cropH * scale;

  editorCtx.strokeStyle = "lime";
  editorCtx.lineWidth = 2;
  editorCtx.strokeRect(cropScreenX, cropScreenY, cropScreenW, cropScreenH);

  const ax = cropScreenX + f.anchorX * scale;
  const ay = cropScreenY + f.cropH * scale;

  const triW = 12;
  const triH = 10;

  editorCtx.beginPath();
  editorCtx.moveTo(ax, ay - triH);
  editorCtx.lineTo(ax - triW / 2, ay);
  editorCtx.lineTo(ax + triW / 2, ay);
  editorCtx.closePath();

  editorCtx.fillStyle = "white";
  editorCtx.fill();

  editorCtx.strokeStyle = "#222";
  editorCtx.lineWidth = 2;
  editorCtx.stroke();
}

/* ============================================================
   MOUSE INTERACTION
   ============================================================ */
let dragMode = null;
let dragStart = {x:0,y:0};
let initial = {};

editorCanvas.addEventListener("mousedown", e => {
  if (!spriteLoaded) return;

  const rect = editorCanvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;

  if (e.button === 1) {
    e.preventDefault();
    dragMode = "pan";
    dragStart = { x: mx, y: my };
    return;
  }

  const sheetW = sprite.width;
  const sheetH = sprite.height;

  const baseScale = Math.min(
    editorCanvas.width / sheetW,
    editorCanvas.height / sheetH
  );
  const zoom = parseInt(editorZoomInput.value) / 100;
  const scale = baseScale * zoom;

  const drawW = sheetW * scale;
  const drawH = sheetH * scale;

  const offsetX = (editorCanvas.width - drawW) / 2 + panX;
  const offsetY = (editorCanvas.height - drawH) / 2 + panY;

  const rows = parseInt(rowsInput.value);
  const cols = parseInt(colsInput.value);
  const frameW = sheetW / cols;
  const frameH = sheetH / rows;

  const idx = currentFrameIndex;
  const f = frameData[idx];

  const frameX = (idx % cols) * frameW;
  const frameY = Math.floor(idx / cols) * frameH;

  const cropScreenX = offsetX + (frameX + f.cropX) * scale;
  const cropScreenY = offsetY + (frameY + f.cropY) * scale;
  const cropScreenW = f.cropW * scale;
  const cropScreenH = f.cropH * scale;

  const ax = cropScreenX + f.anchorX * scale;
  const ay = cropScreenY + f.cropH * scale;

  if (Math.hypot(mx - ax, my - ay) < 12) {
    dragMode = "anchor";
    dragStart = {x: mx, y: my};
    initial.anchorX = f.anchorX;
    return;
  }

  if (mx >= cropScreenX && mx <= cropScreenX + cropScreenW &&
      my >= cropScreenY && my <= cropScreenY + cropScreenH) {
    dragMode = "crop";
    dragStart = {x: mx, y: my};
    initial.cropX = f.cropX;
    initial.cropY = f.cropY;
    return;
  }

  dragMode = null;
});

editorCanvas.addEventListener("mousemove", e => {
  if (!dragMode) return;

  const rect = editorCanvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const my = e.clientY - rect.top;

  if (dragMode === "pan") {
    panX += (mx - dragStart.x);
    panY += (my - dragStart.y);
    dragStart = { x: mx, y: my };
    drawEditor();
    return;
  }

  const sheetW = sprite.width;
  const sheetH = sprite.height;

  const baseScale = Math.min(
    editorCanvas.width / sheetW,
    editorCanvas.height / sheetH
  );
  const zoom = parseInt(editorZoomInput.value) / 100;
  const scale = baseScale * zoom;

  const dxSheet = (mx - dragStart.x) / scale;
  const dySheet = (my - dragStart.y) / scale;

  const f = frameData[currentFrameIndex];

  if (dragMode === "anchor") {
    f.anchorX = initial.anchorX + dxSheet;
  }

  if (dragMode === "crop") {
    f.cropX = initial.cropX + dxSheet;
    f.cropY = initial.cropY + dySheet;
  }

  syncUIFromFrame();
  drawEditor();
});

editorCanvas.addEventListener("mouseup", () => dragMode = null);
editorCanvas.addEventListener("mouseleave", () => dragMode = null);