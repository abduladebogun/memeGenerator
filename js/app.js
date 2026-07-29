(function () {
  'use strict';

  const canvas = document.getElementById('memeCanvas');
  const ctx = canvas.getContext('2d');
  const placeholder = document.getElementById('canvasPlaceholder');

  const imageUpload = document.getElementById('imageUpload');
  const addTextBtn = document.getElementById('addTextBtn');
  const deleteTextBtn = document.getElementById('deleteTextBtn');
  const downloadBtn = document.getElementById('downloadBtn');

  const imageScaleInput = document.getElementById('imageScale');
  const imageScaleValue = document.getElementById('imageScaleValue');
  const textControls = document.getElementById('textControls');

  const textContentInput = document.getElementById('textContent');
  const fontSizeInput = document.getElementById('fontSize');
  const fontSizeValue = document.getElementById('fontSizeValue');
  const textColorInput = document.getElementById('textColor');
  const borderColorInput = document.getElementById('borderColor');
  const borderThicknessInput = document.getElementById('borderThickness');
  const borderThicknessValue = document.getElementById('borderThicknessValue');
  const uppercaseToggle = document.getElementById('uppercaseToggle');
  const layerList = document.getElementById('layerList');

  let image = null;
  let imageScale = 1;
  let textLayers = [];
  let selectedId = null;
  let nextId = 1;

  let isDragging = false;
  let dragLayerId = null;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  function getSelectedLayer() {
    return textLayers.find((layer) => layer.id === selectedId) || null;
  }

  function displayText(layer) {
    return layer.uppercase ? layer.content.toUpperCase() : layer.content;
  }

  function setCanvasSizeFromImage(img) {
    const maxWidth = Math.min(800, window.innerWidth - 80);
    const maxHeight = 560;
    const ratio = Math.min(maxWidth / img.width, maxHeight / img.height, 1);
    canvas.width = Math.round(img.width * ratio);
    canvas.height = Math.round(img.height * ratio);
  }

  function getImageDrawMetrics() {
    if (!image) {
      return { x: 0, y: 0, width: canvas.width, height: canvas.height };
    }

    const scaledWidth = canvas.width * imageScale;
    const scaledHeight = canvas.height * imageScale;
    const x = (canvas.width - scaledWidth) / 2;
    const y = (canvas.height - scaledHeight) / 2;

    return { x, y, width: scaledWidth, height: scaledHeight };
  }

  function getLayerFont(layer) {
    return `${layer.fontSize}px Impact, sans-serif`;
  }

  function measureLayer(layer) {
    const text = displayText(layer);
    ctx.font = getLayerFont(layer);
    const metrics = ctx.measureText(text);
    const width = metrics.width;
    const height = layer.fontSize * 1.2;
    return { text, width, height };
  }

  function getLayerBounds(layer) {
    const { text, width, height } = measureLayer(layer);
    return {
      text,
      left: layer.x - width / 2,
      right: layer.x + width / 2,
      top: layer.y - height / 2,
      bottom: layer.y + height / 2,
      width,
      height,
    };
  }

  function hitTest(x, y) {
    for (let i = textLayers.length - 1; i >= 0; i -= 1) {
      const bounds = getLayerBounds(textLayers[i]);
      if (x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom) {
        return textLayers[i];
      }
    }
    return null;
  }

  function canvasPointFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clientX = event.touches ? event.touches[0].clientX : event.clientX;
    const clientY = event.touches ? event.touches[0].clientY : event.clientY;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (image) {
      const metrics = getImageDrawMetrics();
      ctx.drawImage(image, metrics.x, metrics.y, metrics.width, metrics.height);
    } else {
      ctx.fillStyle = '#151821';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    textLayers.forEach((layer) => {
      const { text } = measureLayer(layer);
      ctx.font = getLayerFont(layer);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;

      if (layer.strokeWidth > 0) {
        ctx.strokeStyle = layer.stroke;
        ctx.lineWidth = layer.strokeWidth;
        ctx.strokeText(text, layer.x, layer.y);
      }

      ctx.fillStyle = layer.fill;
      ctx.fillText(text, layer.x, layer.y);

      if (layer.id === selectedId) {
        const bounds = getLayerBounds(layer);
        ctx.save();
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.9)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(
          bounds.left - 6,
          bounds.top - 6,
          bounds.width + 12,
          bounds.height + 12
        );
        ctx.restore();
      }
    });
  }

  function updateLayerList() {
    layerList.innerHTML = '';

    if (textLayers.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'layer-empty';
      empty.textContent = 'No text layers yet';
      layerList.appendChild(empty);
      return;
    }

    textLayers.forEach((layer, index) => {
      const item = document.createElement('li');
      item.className = 'layer-item' + (layer.id === selectedId ? ' selected' : '');
      item.dataset.id = String(layer.id);

      const label = document.createElement('span');
      label.className = 'layer-item-text';
      label.textContent = `${index + 1}. ${displayText(layer) || '(empty)'}`;

      item.appendChild(label);
      item.addEventListener('click', () => selectLayer(layer.id));
      layerList.appendChild(item);
    });
  }

  function syncControlsFromSelection() {
    const layer = getSelectedLayer();
    const hasSelection = Boolean(layer);

    textControls.disabled = !hasSelection;
    deleteTextBtn.disabled = !hasSelection;

    if (!layer) {
      textContentInput.value = '';
      return;
    }

    textContentInput.value = layer.content;
    fontSizeInput.value = String(layer.fontSize);
    fontSizeValue.textContent = `${layer.fontSize}px`;
    textColorInput.value = layer.fill;
    borderColorInput.value = layer.stroke;
    borderThicknessInput.value = String(layer.strokeWidth);
    borderThicknessValue.textContent = `${layer.strokeWidth}px`;
    uppercaseToggle.checked = layer.uppercase;
  }

  function selectLayer(id) {
    selectedId = id;
    syncControlsFromSelection();
    updateLayerList();
    draw();
  }

  function addTextLayer(content = 'Your text here') {
    const layer = {
      id: nextId++,
      content,
      x: canvas.width / 2,
      y: canvas.height / 2,
      fontSize: 48,
      fill: '#ffffff',
      stroke: '#000000',
      strokeWidth: 4,
      uppercase: true,
    };

    textLayers.push(layer);
    selectLayer(layer.id);
    draw();
  }

  function deleteSelectedLayer() {
    if (!selectedId) return;
    textLayers = textLayers.filter((layer) => layer.id !== selectedId);
    selectedId = textLayers.length ? textLayers[textLayers.length - 1].id : null;
    syncControlsFromSelection();
    updateLayerList();
    draw();
  }

  function updateSelectedLayer(updates) {
    const layer = getSelectedLayer();
    if (!layer) return;
    Object.assign(layer, updates);
    syncControlsFromSelection();
    updateLayerList();
    draw();
  }

  function setToolbarState(hasImage) {
    addTextBtn.disabled = !hasImage;
    downloadBtn.disabled = !hasImage;
    imageScaleInput.disabled = !hasImage;
    placeholder.classList.toggle('hidden', hasImage);
  }

  function loadImageFromFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        image = img;
        imageScale = 1;
        imageScaleInput.value = '100';
        imageScaleValue.textContent = '100%';
        textLayers = [];
        selectedId = null;
        setCanvasSizeFromImage(img);
        setToolbarState(true);
        syncControlsFromSelection();
        updateLayerList();
        draw();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function downloadMeme() {
    const link = document.createElement('a');
    link.download = `meme-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  imageUpload.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (file) loadImageFromFile(file);
  });

  addTextBtn.addEventListener('click', () => addTextLayer());

  deleteTextBtn.addEventListener('click', deleteSelectedLayer);

  downloadBtn.addEventListener('click', downloadMeme);

  imageScaleInput.addEventListener('input', () => {
    imageScale = Number(imageScaleInput.value) / 100;
    imageScaleValue.textContent = `${imageScaleInput.value}%`;
    draw();
  });

  textContentInput.addEventListener('input', () => {
    updateSelectedLayer({ content: textContentInput.value });
  });

  fontSizeInput.addEventListener('input', () => {
    const fontSize = Number(fontSizeInput.value);
    fontSizeValue.textContent = `${fontSize}px`;
    updateSelectedLayer({ fontSize });
  });

  textColorInput.addEventListener('input', () => {
    updateSelectedLayer({ fill: textColorInput.value });
  });

  borderColorInput.addEventListener('input', () => {
    updateSelectedLayer({ stroke: borderColorInput.value });
  });

  borderThicknessInput.addEventListener('input', () => {
    const strokeWidth = Number(borderThicknessInput.value);
    borderThicknessValue.textContent = `${strokeWidth}px`;
    updateSelectedLayer({ strokeWidth });
  });

  uppercaseToggle.addEventListener('change', () => {
    updateSelectedLayer({ uppercase: uppercaseToggle.checked });
  });

  function startDrag(point, layer) {
    isDragging = true;
    dragLayerId = layer.id;
    dragOffsetX = point.x - layer.x;
    dragOffsetY = point.y - layer.y;
    selectLayer(layer.id);
  }

  function moveDrag(point) {
    if (!isDragging || dragLayerId == null) return;
    const layer = textLayers.find((item) => item.id === dragLayerId);
    if (!layer) return;
    layer.x = point.x - dragOffsetX;
    layer.y = point.y - dragOffsetY;
    draw();
  }

  function endDrag() {
    isDragging = false;
    dragLayerId = null;
    updateLayerList();
  }

  canvas.addEventListener('mousedown', (event) => {
    const point = canvasPointFromEvent(event);
    const layer = hitTest(point.x, point.y);
    if (layer) {
      startDrag(point, layer);
    } else {
      selectedId = null;
      syncControlsFromSelection();
      updateLayerList();
      draw();
    }
  });

  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPointFromEvent(event);
    if (isDragging) {
      moveDrag(point);
      return;
    }
    canvas.style.cursor = hitTest(point.x, point.y) ? 'grab' : 'default';
  });

  canvas.addEventListener('mouseup', endDrag);
  canvas.addEventListener('mouseleave', endDrag);

  canvas.addEventListener('dblclick', (event) => {
    const point = canvasPointFromEvent(event);
    const layer = hitTest(point.x, point.y);
    if (!layer) return;
    selectLayer(layer.id);
    textContentInput.focus();
    textContentInput.select();
  });

  canvas.addEventListener('touchstart', (event) => {
    event.preventDefault();
    const point = canvasPointFromEvent(event);
    const layer = hitTest(point.x, point.y);
    if (layer) startDrag(point, layer);
  }, { passive: false });

  canvas.addEventListener('touchmove', (event) => {
    event.preventDefault();
    moveDrag(canvasPointFromEvent(event));
  }, { passive: false });

  canvas.addEventListener('touchend', endDrag);

  setToolbarState(false);
  syncControlsFromSelection();
  updateLayerList();
  draw();
})();
