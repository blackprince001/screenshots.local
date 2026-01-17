import { useEditor } from '../hooks/useEditorStore';
import { POSITION_TEMPLATES } from '../types';
import { getFrameDimensions } from './DeviceFrameRenderer';
import type { PositionTemplateId, ImageLayer } from '../types';
import './PositionTemplates.css';

export function PositionTemplates() {
  const { selectedLayer, canvasSettings, updateLayer } = useEditor();

  const isImageLayer = selectedLayer?.type === 'image';

  const applyTemplate = (templateId: PositionTemplateId) => {
    if (!selectedLayer || selectedLayer.type !== 'image') return;

    const imageLayer = selectedLayer as ImageLayer;
    const { width: canvasWidth, height: canvasHeight } = canvasSettings;

    // Determine visible dimensions (frame dimensions if framed, otherwise image size)
    let visibleWidth: number;
    let visibleHeight: number;

    if (imageLayer.deviceFrame)
    {
      const frameDims = getFrameDimensions(imageLayer.deviceFrame);
      visibleWidth = frameDims.width;
      visibleHeight = frameDims.height;
    } else
    {
      visibleWidth = imageLayer.size.width;
      visibleHeight = imageLayer.size.height;
    }

    const padding = 40; // Padding from edges for top/bottom/left/right positions

    let newPosition = { ...imageLayer.position };
    let newSize = { ...imageLayer.size };

    switch (templateId)
    {
      case 'center':
        newPosition = {
          x: Math.round((canvasWidth - visibleWidth) / 2),
          y: Math.round((canvasHeight - visibleHeight) / 2),
        };
        break;

      case 'top-center':
        newPosition = {
          x: Math.round((canvasWidth - visibleWidth) / 2),
          y: padding,
        };
        break;

      case 'bottom-center':
        newPosition = {
          x: Math.round((canvasWidth - visibleWidth) / 2),
          y: canvasHeight - visibleHeight - padding,
        };
        break;

      case 'left-center':
        newPosition = {
          x: padding,
          y: Math.round((canvasHeight - visibleHeight) / 2),
        };
        break;

      case 'right-center':
        newPosition = {
          x: canvasWidth - visibleWidth - padding,
          y: Math.round((canvasHeight - visibleHeight) / 2),
        };
        break;

      case 'fill': {
        // Scale to fill entire canvas (may crop)
        const scaleX = canvasWidth / imageLayer.originalSize.width;
        const scaleY = canvasHeight / imageLayer.originalSize.height;
        const scale = Math.max(scaleX, scaleY);

        newSize = {
          width: Math.round(imageLayer.originalSize.width * scale),
          height: Math.round(imageLayer.originalSize.height * scale),
        };
        newPosition = {
          x: Math.round((canvasWidth - newSize.width) / 2),
          y: Math.round((canvasHeight - newSize.height) / 2),
        };
        break;
      }

      case 'fit': {
        // Scale to fit within canvas (letterbox)
        const fitPadding = 60;
        const availableWidth = canvasWidth - fitPadding * 2;
        const availableHeight = canvasHeight - fitPadding * 2;

        const scaleX = availableWidth / imageLayer.originalSize.width;
        const scaleY = availableHeight / imageLayer.originalSize.height;
        const scale = Math.min(scaleX, scaleY, 1); // Don't upscale beyond original

        newSize = {
          width: Math.round(imageLayer.originalSize.width * scale),
          height: Math.round(imageLayer.originalSize.height * scale),
        };
        newPosition = {
          x: Math.round((canvasWidth - newSize.width) / 2),
          y: Math.round((canvasHeight - newSize.height) / 2),
        };
        break;
      }
    }

    updateLayer(selectedLayer.id, {
      position: newPosition,
      size: newSize,
    });
  };

  return (
    <section className="sidebar-section">
      <h3 className="section-title">Position</h3>
      {isImageLayer ? (
        <div className="position-templates">
          {POSITION_TEMPLATES.map((template) => (
            <button
              key={template.id}
              className="position-btn"
              onClick={() => applyTemplate(template.id)}
              title={template.description}
            >
              <span className="icon">{template.icon}</span>
              <span className="label">{template.name}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="position-templates-empty">
          Select an image to use position templates
        </div>
      )}
    </section>
  );
}
