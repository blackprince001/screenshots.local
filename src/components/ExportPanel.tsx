import { useState } from 'react';
import domtoimage from 'dom-to-image-more';
import { useEditor } from '../hooks/useEditorStore';
import './ExportPanel.css';

export function ExportPanel() {
  const { canvasSettings, selectLayer } = useEditor();
  const [isExporting, setIsExporting] = useState(false);
  const [format, setFormat] = useState<'png' | 'jpeg'>('png');
  const [quality, setQuality] = useState(0.9);

  const handleExport = async () => {
    const canvasElement = document.getElementById('export-canvas');
    if (!canvasElement) return;

    setIsExporting(true);

    try
    {
      // Deselect any layer to hide selection UI (resize handles, selection borders)
      selectLayer(null);

      // Wait for React to re-render without selection UI
      await new Promise(resolve => setTimeout(resolve, 100));

      // Get the current scale transform
      const currentTransform = canvasElement.style.transform;

      // Temporarily reset transform for clean export
      canvasElement.style.transform = 'scale(1)';

      // Force a layout recalculation
      canvasElement.offsetHeight;

      // Small delay to ensure styles are applied
      await new Promise(resolve => setTimeout(resolve, 50));

      // Use dom-to-image-more which properly supports CSS filters like blur
      const options = {
        width: canvasSettings.width,
        height: canvasSettings.height,
        style: {
          transform: 'scale(1)',
          transformOrigin: 'top left',
        },
        filter: (node: Element) => {
          // Ignore selection UI elements
          if (node.classList)
          {
            return !node.classList.contains('selection-border') &&
              !node.classList.contains('resize-handle');
          }
          return true;
        },
      };

      let dataUrl: string;

      if (format === 'png')
      {
        dataUrl = await domtoimage.toPng(canvasElement, options);
      } else
      {
        dataUrl = await domtoimage.toJpeg(canvasElement, {
          ...options,
          quality: quality,
        });
      }

      // Restore transform
      canvasElement.style.transform = currentTransform;

      // Create download link
      const link = document.createElement('a');
      link.download = `screenshot-${Date.now()}.${format}`;
      link.href = dataUrl;
      link.click();
    } catch (error)
    {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    } finally
    {
      setIsExporting(false);
    }
  };

  return (
    <div className="export-panel">
      <div className="export-options">
        <div className="format-selector">
          <button
            className={`format-btn ${format === 'png' ? 'active' : ''}`}
            onClick={() => setFormat('png')}
          >
            PNG
          </button>
          <button
            className={`format-btn ${format === 'jpeg' ? 'active' : ''}`}
            onClick={() => setFormat('jpeg')}
          >
            JPG
          </button>
        </div>

        {format === 'jpeg' && (
          <div className="quality-slider">
            <span className="quality-label">Quality: {Math.round(quality * 100)}%</span>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.1}
              value={quality}
              onChange={(e) => setQuality(parseFloat(e.target.value))}
            />
          </div>
        )}
      </div>

      <button
        className="btn btn-primary export-btn"
        onClick={handleExport}
        disabled={isExporting}
      >
        {isExporting ? (
          <>
            <span className="spinner" />
            Exporting...
          </>
        ) : (
          <>
            📥 Export Image
          </>
        )}
      </button>
    </div>
  );
}
