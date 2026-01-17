import type { ImageLayer, DeviceFrameType, DeviceFrame } from '../types';
import { DEVICE_FRAMES, getDeviceFrameCategories } from '../deviceFrames';
import { useEditor } from '../hooks/useEditorStore';
import './DeviceFrameSelector.css';

interface DeviceFrameSelectorProps {
  layer: ImageLayer;
}

export function DeviceFrameSelector({ layer }: DeviceFrameSelectorProps) {
  const { updateLayer } = useEditor();
  const categories = getDeviceFrameCategories();

  const categoryLabels: Record<string, string> = {
    phone: 'Phones',
    tablet: 'Tablets',
    desktop: 'Desktop',
    browser: 'Windows',
  };

  const currentFrame = layer.deviceFrame;
  const currentConfig = currentFrame ? DEVICE_FRAMES[currentFrame.type] : null;

  const handleFrameChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;

    if (value === 'none')
    {
      updateLayer(layer.id, { deviceFrame: undefined });
      return;
    }

    const frameType = value as DeviceFrameType;
    const config = DEVICE_FRAMES[frameType];

    const newFrame: DeviceFrame = {
      type: frameType,
      color: config.defaultColor,
      shadowDepth: 20,
      scale: 1,
      imageOffsetX: 0,
      imageOffsetY: 0,
    };

    updateLayer(layer.id, { deviceFrame: newFrame });
  };

  const handleColorChange = (color: string) => {
    if (!currentFrame) return;
    updateLayer(layer.id, {
      deviceFrame: { ...currentFrame, color },
    });
  };

  const handleShadowChange = (shadowDepth: number) => {
    if (!currentFrame) return;
    updateLayer(layer.id, {
      deviceFrame: { ...currentFrame, shadowDepth },
    });
  };

  const handleScaleChange = (scale: number) => {
    if (!currentFrame) return;
    updateLayer(layer.id, {
      deviceFrame: { ...currentFrame, scale },
    });
  };

  const handleOffsetXChange = (imageOffsetX: number) => {
    if (!currentFrame) return;
    updateLayer(layer.id, {
      deviceFrame: { ...currentFrame, imageOffsetX },
    });
  };

  const handleOffsetYChange = (imageOffsetY: number) => {
    if (!currentFrame) return;
    updateLayer(layer.id, {
      deviceFrame: { ...currentFrame, imageOffsetY },
    });
  };

  const resetOffset = () => {
    if (!currentFrame) return;
    updateLayer(layer.id, {
      deviceFrame: { ...currentFrame, imageOffsetX: 0, imageOffsetY: 0 },
    });
  };

  const removeFrame = () => {
    updateLayer(layer.id, { deviceFrame: undefined });
  };

  return (
    <div className="properties-section device-frame-section">
      <h3 className="section-title">Device Frame</h3>

      <div className="frame-select-wrapper">
        <select
          value={currentFrame?.type || 'none'}
          onChange={handleFrameChange}
        >
          <option value="none">No frame</option>
          {Object.entries(categories).map(([category, frames]) => (
            <optgroup key={category} label={categoryLabels[category] || category}>
              {frames.map(frame => (
                <option key={frame.type} value={frame.type}>
                  {frame.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>

      {currentFrame && currentConfig && (
        <div className="frame-options">
          {currentConfig.colorCustomizable && (
            <div className="frame-option-row">
              <label className="label">Frame Color</label>
              <div className="frame-color-picker">
                <input
                  type="color"
                  value={currentFrame.color || currentConfig.defaultColor}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="color-input"
                />
                <input
                  type="text"
                  value={currentFrame.color || currentConfig.defaultColor}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="hex-input"
                />
              </div>
            </div>
          )}

          <div className="frame-option-row">
            <div className="slider-header">
              <label className="label">Shadow</label>
              <span className="slider-value">{currentFrame.shadowDepth}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={60}
              step={1}
              value={currentFrame.shadowDepth}
              onChange={(e) => handleShadowChange(parseInt(e.target.value))}
            />
          </div>

          <div className="frame-option-row">
            <div className="slider-header">
              <label className="label">Scale</label>
              <span className="slider-value">{Math.round(currentFrame.scale * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2}
              step={0.05}
              value={currentFrame.scale}
              onChange={(e) => handleScaleChange(parseFloat(e.target.value))}
            />
          </div>

          <div className="frame-option-row">
            <div className="slider-header">
              <label className="label">Image X Offset</label>
              <span className="slider-value">{currentFrame.imageOffsetX ?? 0}%</span>
            </div>
            <input
              type="range"
              min={-100}
              max={100}
              step={1}
              value={currentFrame.imageOffsetX ?? 0}
              onChange={(e) => handleOffsetXChange(parseInt(e.target.value))}
            />
          </div>

          <div className="frame-option-row">
            <div className="slider-header">
              <label className="label">Image Y Offset</label>
              <span className="slider-value">{currentFrame.imageOffsetY ?? 0}%</span>
            </div>
            <input
              type="range"
              min={-100}
              max={100}
              step={1}
              value={currentFrame.imageOffsetY ?? 0}
              onChange={(e) => handleOffsetYChange(parseInt(e.target.value))}
            />
          </div>

          <button className="btn btn-ghost btn-sm" onClick={resetOffset} style={{ marginBottom: 8 }}>
            Reset Image Position
          </button>

          <button className="remove-frame-btn" onClick={removeFrame}>
            Remove Frame
          </button>
        </div>
      )}
    </div>
  );
}
