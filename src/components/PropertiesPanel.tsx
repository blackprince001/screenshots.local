import { useEditor } from '../hooks/useEditorStore';
import { DeviceFrameSelector } from './DeviceFrameSelector';
import type { ImageLayer, TextLayer } from '../types';
import { FONT_OPTIONS } from '../types';
import './PropertiesPanel.css';

export function PropertiesPanel() {
  const { selectedLayer, updateLayer, removeLayer } = useEditor();

  if (!selectedLayer)
  {
    return (
      <aside className="properties-panel">
        <div className="properties-empty">
          <div className="empty-icon">🎯</div>
          <p>Select a layer to edit its properties</p>
        </div>
      </aside>
    );
  }

  return (
    <aside className="properties-panel">
      <div className="properties-header">
        <h2>Properties</h2>
        <span className="layer-badge">{selectedLayer.type}</span>
      </div>
      <div className="properties-content">
        <CommonProperties layer={selectedLayer} updateLayer={updateLayer} />

        {selectedLayer.type === 'image' && (
          <>
            <ImageProperties layer={selectedLayer as ImageLayer} updateLayer={updateLayer} />
            <DeviceFrameSelector layer={selectedLayer as ImageLayer} />
          </>
        )}

        {selectedLayer.type === 'text' && (
          <TextProperties layer={selectedLayer as TextLayer} updateLayer={updateLayer} />
        )}

        <div className="properties-section">
          <button
            className="btn btn-secondary danger full-width"
            onClick={() => removeLayer(selectedLayer.id)}
          >
            🗑️ Delete Layer
          </button>
        </div>
      </div>
    </aside>
  );
}

interface CommonPropertiesProps {
  layer: ImageLayer | TextLayer;
  updateLayer: (id: string, updates: Partial<ImageLayer | TextLayer>) => void;
}

function CommonProperties({ layer, updateLayer }: CommonPropertiesProps) {
  return (
    <>
      <div className="properties-section">
        <h3 className="section-title">Position</h3>
        <div className="input-row">
          <div className="input-group">
            <label className="label">X</label>
            <input
              type="number"
              value={layer.position.x}
              onChange={(e) => updateLayer(layer.id, {
                position: { ...layer.position, x: parseInt(e.target.value) || 0 }
              })}
            />
          </div>
          <div className="input-group">
            <label className="label">Y</label>
            <input
              type="number"
              value={layer.position.y}
              onChange={(e) => updateLayer(layer.id, {
                position: { ...layer.position, y: parseInt(e.target.value) || 0 }
              })}
            />
          </div>
        </div>
      </div>

      <div className="properties-section">
        <h3 className="section-title">Appearance</h3>
        <div className="input-group">
          <div className="slider-header">
            <label className="label">Opacity</label>
            <span className="slider-value">{Math.round(layer.opacity * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={layer.opacity}
            onChange={(e) => updateLayer(layer.id, { opacity: parseFloat(e.target.value) })}
          />
        </div>
        <div className="input-group">
          <div className="slider-header">
            <label className="label">Blur</label>
            <span className="slider-value">{layer.blur}px</span>
          </div>
          <input
            type="range"
            min={0}
            max={30}
            step={1}
            value={layer.blur}
            onChange={(e) => updateLayer(layer.id, { blur: parseInt(e.target.value) })}
          />
        </div>
        <div className="input-group">
          <div className="slider-header">
            <label className="label">Border Radius</label>
            <span className="slider-value">{layer.borderRadius}px</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={layer.borderRadius}
            onChange={(e) => updateLayer(layer.id, { borderRadius: parseInt(e.target.value) })}
          />
        </div>
      </div>
    </>
  );
}

interface ImagePropertiesProps {
  layer: ImageLayer;
  updateLayer: (id: string, updates: Partial<ImageLayer>) => void;
}

function ImageProperties({ layer, updateLayer }: ImagePropertiesProps) {
  const aspectRatio = layer.originalSize.width / layer.originalSize.height;

  const handleWidthChange = (newWidth: number) => {
    updateLayer(layer.id, {
      size: {
        width: newWidth,
        height: Math.round(newWidth / aspectRatio),
      }
    });
  };

  const handleHeightChange = (newHeight: number) => {
    updateLayer(layer.id, {
      size: {
        width: Math.round(newHeight * aspectRatio),
        height: newHeight,
      }
    });
  };

  const resetSize = () => {
    updateLayer(layer.id, {
      size: { ...layer.originalSize }
    });
  };

  return (
    <>
      <div className="properties-section">
        <h3 className="section-title">Size</h3>
        <div className="input-row">
          <div className="input-group">
            <label className="label">Width</label>
            <input
              type="number"
              value={layer.size.width}
              onChange={(e) => handleWidthChange(parseInt(e.target.value) || 100)}
              min={10}
            />
          </div>
          <div className="input-group">
            <label className="label">Height</label>
            <input
              type="number"
              value={layer.size.height}
              onChange={(e) => handleHeightChange(parseInt(e.target.value) || 100)}
              min={10}
            />
          </div>
        </div>
        <button
          className="btn btn-ghost btn-sm"
          onClick={resetSize}
        >
          Reset to original size ({layer.originalSize.width}×{layer.originalSize.height})
        </button>
      </div>

      <div className="properties-section">
        <h3 className="section-title">Border</h3>
        <div className="input-group">
          <div className="slider-header">
            <label className="label">Width</label>
            <span className="slider-value">{layer.borderWidth}px</span>
          </div>
          <input
            type="range"
            min={0}
            max={20}
            step={1}
            value={layer.borderWidth}
            onChange={(e) => updateLayer(layer.id, { borderWidth: parseInt(e.target.value) })}
          />
        </div>
        <div className="input-group">
          <label className="label">Color</label>
          <div className="color-picker-row">
            <input
              type="color"
              value={layer.borderColor}
              onChange={(e) => updateLayer(layer.id, { borderColor: e.target.value })}
              className="color-input"
            />
            <input
              type="text"
              value={layer.borderColor}
              onChange={(e) => updateLayer(layer.id, { borderColor: e.target.value })}
              className="hex-input"
            />
          </div>
        </div>
      </div>
    </>
  );
}

interface TextPropertiesProps {
  layer: TextLayer;
  updateLayer: (id: string, updates: Partial<TextLayer>) => void;
}

function TextProperties({ layer, updateLayer }: TextPropertiesProps) {
  return (
    <>
      <div className="properties-section">
        <h3 className="section-title">Text</h3>
        <div className="input-group">
          <label className="label">Content</label>
          <textarea
            value={layer.content}
            onChange={(e) => updateLayer(layer.id, { content: e.target.value })}
            rows={3}
          />
        </div>
      </div>

      <div className="properties-section">
        <h3 className="section-title">Font</h3>
        <div className="input-group">
          <label className="label">Family</label>
          <select
            value={layer.fontFamily}
            onChange={(e) => updateLayer(layer.id, { fontFamily: e.target.value })}
          >
            {FONT_OPTIONS.map((font) => (
              <option key={font} value={font} style={{ fontFamily: font }}>
                {font}
              </option>
            ))}
          </select>
        </div>
        <div className="input-row">
          <div className="input-group">
            <label className="label">Size</label>
            <input
              type="number"
              value={layer.fontSize}
              onChange={(e) => updateLayer(layer.id, { fontSize: parseInt(e.target.value) || 16 })}
              min={8}
              max={200}
            />
          </div>
          <div className="input-group">
            <label className="label">Weight</label>
            <select
              value={layer.fontWeight}
              onChange={(e) => updateLayer(layer.id, { fontWeight: parseInt(e.target.value) })}
            >
              <option value={300}>Light</option>
              <option value={400}>Regular</option>
              <option value={500}>Medium</option>
              <option value={600}>Semibold</option>
              <option value={700}>Bold</option>
            </select>
          </div>
        </div>
      </div>

      <div className="properties-section">
        <h3 className="section-title">Color</h3>
        <div className="color-picker-row">
          <input
            type="color"
            value={layer.color}
            onChange={(e) => updateLayer(layer.id, { color: e.target.value })}
            className="color-input"
          />
          <input
            type="text"
            value={layer.color}
            onChange={(e) => updateLayer(layer.id, { color: e.target.value })}
            className="hex-input"
          />
        </div>
      </div>

      <div className="properties-section">
        <h3 className="section-title">Alignment</h3>
        <div className="align-buttons">
          <button
            className={`btn btn-icon ${layer.textAlign === 'left' ? 'active' : ''}`}
            onClick={() => updateLayer(layer.id, { textAlign: 'left' })}
          >
            ⬅️
          </button>
          <button
            className={`btn btn-icon ${layer.textAlign === 'center' ? 'active' : ''}`}
            onClick={() => updateLayer(layer.id, { textAlign: 'center' })}
          >
            ↔️
          </button>
          <button
            className={`btn btn-icon ${layer.textAlign === 'right' ? 'active' : ''}`}
            onClick={() => updateLayer(layer.id, { textAlign: 'right' })}
          >
            ➡️
          </button>
        </div>
      </div>
    </>
  );
}
