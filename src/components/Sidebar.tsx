import React, { useRef, useState } from 'react';
import { useEditor } from '../hooks/useEditorStore';
import { PositionTemplates } from './PositionTemplates';
import './Sidebar.css';

export function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1 className="sidebar-title">
          <span className="logo-icon">📸</span>
          Screenshot Studio
        </h1>
      </div>
      <div className="sidebar-content">
        <ImageUpload />
        <PositionTemplates />
        <AddTextButton />
        <CanvasSizeSelector />
        <BackgroundColorPicker />
        <LayerList />
      </div>
    </aside>
  );
}

function ImageUpload() {
  const { addImageLayer } = useEditor();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    for (const file of Array.from(files))
    {
      if (file.type.startsWith('image/'))
      {
        await addImageLayer(file);
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  return (
    <section className="sidebar-section">
      <h3 className="section-title">Images</h3>
      <div
        className={`upload-zone ${isDragOver ? 'drag-over' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => inputRef.current?.click()}
      >
        <div className="upload-icon">📁</div>
        <p className="upload-text">Drop images here</p>
        <p className="upload-subtext">or click to browse</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          style={{ display: 'none' }}
        />
      </div>
    </section>
  );
}

function AddTextButton() {
  const { addTextLayer } = useEditor();

  return (
    <section className="sidebar-section">
      <h3 className="section-title">Text</h3>
      <button
        className="btn btn-secondary full-width"
        onClick={() => addTextLayer()}
      >
        <span>✏️</span>
        Add Text Layer
      </button>
    </section>
  );
}

function CanvasSizeSelector() {
  const { canvasSettings, setCanvasSize } = useEditor();
  const [isCustom, setIsCustom] = useState(false);

  const presets = [
    { name: 'App Store', width: 1242, height: 2688 },
    { name: 'Play Store', width: 1080, height: 1920 },
    { name: 'Twitter', width: 1200, height: 675 },
    { name: 'Instagram', width: 1080, height: 1080 },
    { name: 'Dribbble', width: 1600, height: 1200 },
    { name: 'Wide', width: 1920, height: 1080 },
  ];

  return (
    <section className="sidebar-section">
      <h3 className="section-title">Canvas Size</h3>
      <div className="preset-grid">
        {presets.map((preset) => (
          <button
            key={preset.name}
            className={`preset-btn ${canvasSettings.width === preset.width &&
              canvasSettings.height === preset.height ? 'active' : ''
              }`}
            onClick={() => {
              setCanvasSize(preset.width, preset.height);
              setIsCustom(false);
            }}
          >
            {preset.name}
          </button>
        ))}
        <button
          className={`preset-btn ${isCustom ? 'active' : ''}`}
          onClick={() => setIsCustom(true)}
        >
          Custom
        </button>
      </div>
      {isCustom && (
        <div className="custom-size-inputs">
          <div className="input-group">
            <label className="label">Width</label>
            <input
              type="number"
              value={canvasSettings.width}
              onChange={(e) => setCanvasSize(parseInt(e.target.value) || 100, canvasSettings.height)}
              min={100}
              max={4096}
            />
          </div>
          <span className="size-separator">×</span>
          <div className="input-group">
            <label className="label">Height</label>
            <input
              type="number"
              value={canvasSettings.height}
              onChange={(e) => setCanvasSize(canvasSettings.width, parseInt(e.target.value) || 100)}
              min={100}
              max={4096}
            />
          </div>
        </div>
      )}
    </section>
  );
}

function BackgroundColorPicker() {
  const { canvasSettings, setBackgroundColor } = useEditor();

  const presetColors = [
    '#1a1a2e', '#16213e', '#0f3460', '#533483',
    '#e94560', '#ff6b6b', '#ffa502', '#2ed573',
    '#1e90ff', '#00d9ff', '#ff00ff', '#ffffff',
    '#000000', '#2c2c2c', '#f5f5f5', '#fffbe6',
  ];

  return (
    <section className="sidebar-section">
      <h3 className="section-title">Background</h3>
      <div className="color-picker-row">
        <input
          type="color"
          value={canvasSettings.backgroundColor}
          onChange={(e) => setBackgroundColor(e.target.value)}
          className="color-input"
        />
        <input
          type="text"
          value={canvasSettings.backgroundColor}
          onChange={(e) => setBackgroundColor(e.target.value)}
          className="hex-input"
          placeholder="#000000"
        />
      </div>
      <div className="color-swatches">
        {presetColors.map((color) => (
          <button
            key={color}
            className={`color-swatch ${canvasSettings.backgroundColor === color ? 'active' : ''}`}
            style={{ backgroundColor: color }}
            onClick={() => setBackgroundColor(color)}
            title={color}
          />
        ))}
      </div>
    </section>
  );
}

function LayerList() {
  const { state, selectLayer, removeLayer, updateLayer, moveLayerUp, moveLayerDown } = useEditor();

  // Reverse to show top layers first
  const sortedLayers = [...state.layers].sort((a, b) => b.zIndex - a.zIndex);

  if (sortedLayers.length === 0)
  {
    return (
      <section className="sidebar-section">
        <h3 className="section-title">Layers</h3>
        <p className="empty-message">No layers yet. Add an image or text to get started.</p>
      </section>
    );
  }

  return (
    <section className="sidebar-section">
      <h3 className="section-title">Layers ({state.layers.length})</h3>
      <div className="layer-list">
        {sortedLayers.map((layer) => (
          <div
            key={layer.id}
            className={`layer-item-row ${state.selectedLayerId === layer.id ? 'selected' : ''}`}
            onClick={() => selectLayer(layer.id)}
          >
            <div className="layer-thumb-container">
              {layer.type === 'image' ? (
                <img src={layer.src} alt="" className="layer-thumb" />
              ) : (
                <div className="layer-thumb text-thumb">T</div>
              )}
            </div>
            <div className="layer-info">
              <span className="layer-name">
                {layer.type === 'image' ? layer.name : layer.content.slice(0, 20)}
              </span>
              <span className="layer-type">{layer.type}</span>
            </div>
            <div className="layer-actions">
              <button
                className="btn-icon btn-ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  updateLayer(layer.id, { visible: !layer.visible });
                }}
                title={layer.visible ? 'Hide' : 'Show'}
              >
                {layer.visible ? '👁️' : '🙈'}
              </button>
              <button
                className="btn-icon btn-ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  moveLayerUp(layer.id);
                }}
                title="Move up"
              >
                ⬆️
              </button>
              <button
                className="btn-icon btn-ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  moveLayerDown(layer.id);
                }}
                title="Move down"
              >
                ⬇️
              </button>
              <button
                className="btn-icon btn-ghost danger"
                onClick={(e) => {
                  e.stopPropagation();
                  removeLayer(layer.id);
                }}
                title="Delete"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
