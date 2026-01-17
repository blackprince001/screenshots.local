import React, { useRef, useEffect, useState } from 'react';
import { useEditor } from '../hooks/useEditorStore';
import { DeviceFrameRenderer } from './DeviceFrameRenderer';
import type { Layer, ImageLayer, TextLayer } from '../types';
import './Canvas.css';

interface DragState {
  isDragging: boolean;
  layerId: string | null;
  startX: number;
  startY: number;
  startLayerX: number;
  startLayerY: number;
}

interface ResizeState {
  isResizing: boolean;
  layerId: string | null;
  handle: string | null;
  startX: number;
  startY: number;
  startWidth: number;
  startHeight: number;
  aspectRatio: number;
}

export function Canvas() {
  const { state, selectLayer, updateLayer, canvasSettings } = useEditor();
  const canvasRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    layerId: null,
    startX: 0,
    startY: 0,
    startLayerX: 0,
    startLayerY: 0,
  });
  const [resizeState, setResizeState] = useState<ResizeState>({
    isResizing: false,
    layerId: null,
    handle: null,
    startX: 0,
    startY: 0,
    startWidth: 0,
    startHeight: 0,
    aspectRatio: 1,
  });

  // Calculate scale to fit canvas in viewport
  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const padding = 80;
      const availableWidth = containerRect.width - padding;
      const availableHeight = containerRect.height - padding;

      const scaleX = availableWidth / canvasSettings.width;
      const scaleY = availableHeight / canvasSettings.height;
      const newScale = Math.min(scaleX, scaleY, 1);
      setScale(newScale);
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [canvasSettings.width, canvasSettings.height]);

  const handleMouseDown = (e: React.MouseEvent, layer: Layer) => {
    e.stopPropagation();
    selectLayer(layer.id);

    setDragState({
      isDragging: true,
      layerId: layer.id,
      startX: e.clientX,
      startY: e.clientY,
      startLayerX: layer.position.x,
      startLayerY: layer.position.y,
    });
  };

  const handleResizeStart = (e: React.MouseEvent, layer: ImageLayer, handle: string) => {
    e.stopPropagation();
    e.preventDefault();

    setResizeState({
      isResizing: true,
      layerId: layer.id,
      handle,
      startX: e.clientX,
      startY: e.clientY,
      startWidth: layer.size.width,
      startHeight: layer.size.height,
      aspectRatio: layer.size.width / layer.size.height,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (resizeState.isResizing && resizeState.layerId)
    {
      const deltaX = (e.clientX - resizeState.startX) / scale;
      const deltaY = (e.clientY - resizeState.startY) / scale;

      let newWidth = resizeState.startWidth;
      let newHeight = resizeState.startHeight;

      // Calculate new size based on handle direction
      if (resizeState.handle?.includes('e'))
      {
        newWidth = Math.max(50, resizeState.startWidth + deltaX);
      }
      if (resizeState.handle?.includes('w'))
      {
        newWidth = Math.max(50, resizeState.startWidth - deltaX);
      }
      if (resizeState.handle?.includes('s'))
      {
        newHeight = Math.max(50, resizeState.startHeight + deltaY);
      }
      if (resizeState.handle?.includes('n'))
      {
        newHeight = Math.max(50, resizeState.startHeight - deltaY);
      }

      // Maintain aspect ratio for corner handles
      if (resizeState.handle?.length === 2)
      {
        const widthRatio = newWidth / resizeState.startWidth;
        const heightRatio = newHeight / resizeState.startHeight;
        const ratio = Math.max(widthRatio, heightRatio);
        newWidth = Math.round(resizeState.startWidth * ratio);
        newHeight = Math.round(newWidth / resizeState.aspectRatio);
      }

      updateLayer(resizeState.layerId, {
        size: {
          width: Math.round(newWidth),
          height: Math.round(newHeight),
        },
      });
      return;
    }

    if (dragState.isDragging && dragState.layerId)
    {
      const deltaX = (e.clientX - dragState.startX) / scale;
      const deltaY = (e.clientY - dragState.startY) / scale;

      updateLayer(dragState.layerId, {
        position: {
          x: Math.round(dragState.startLayerX + deltaX),
          y: Math.round(dragState.startLayerY + deltaY),
        },
      });
    }
  };

  const handleMouseUp = () => {
    setDragState({
      isDragging: false,
      layerId: null,
      startX: 0,
      startY: 0,
      startLayerX: 0,
      startLayerY: 0,
    });
    setResizeState({
      isResizing: false,
      layerId: null,
      handle: null,
      startX: 0,
      startY: 0,
      startWidth: 0,
      startHeight: 0,
      aspectRatio: 1,
    });
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === canvasRef.current)
    {
      selectLayer(null);
    }
  };

  const sortedLayers = [...state.layers].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div
      ref={containerRef}
      className="canvas-container"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div
        ref={canvasRef}
        id="export-canvas"
        className="canvas"
        style={{
          width: canvasSettings.width,
          height: canvasSettings.height,
          backgroundColor: canvasSettings.backgroundColor,
          transform: `scale(${scale})`,
        }}
        onClick={handleCanvasClick}
      >
        {sortedLayers.map((layer) => (
          <LayerRenderer
            key={layer.id}
            layer={layer}
            isSelected={layer.id === state.selectedLayerId}
            onMouseDown={(e) => handleMouseDown(e, layer)}
            onResizeStart={handleResizeStart}
            isDragging={dragState.isDragging && dragState.layerId === layer.id}
            isResizing={resizeState.isResizing && resizeState.layerId === layer.id}
          />
        ))}
      </div>
      <div className="canvas-info">
        {canvasSettings.width} × {canvasSettings.height} • {Math.round(scale * 100)}%
      </div>
    </div>
  );
}

interface LayerRendererProps {
  layer: Layer;
  isSelected: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
  onResizeStart: (e: React.MouseEvent, layer: ImageLayer, handle: string) => void;
  isDragging: boolean;
  isResizing: boolean;
}

function LayerRenderer({ layer, isSelected, onMouseDown, onResizeStart, isDragging }: LayerRendererProps) {
  const { updateLayer } = useEditor();
  const [isEditing, setIsEditing] = useState(false);

  if (!layer.visible) return null;

  const baseStyle: React.CSSProperties = {
    position: 'absolute',
    left: layer.position.x,
    top: layer.position.y,
    opacity: layer.opacity,
    filter: layer.blur > 0 ? `blur(${layer.blur}px)` : undefined,
    zIndex: layer.zIndex,
    cursor: isDragging ? 'grabbing' : 'grab',
    userSelect: 'none',
  };

  if (layer.type === 'image')
  {
    const imageLayer = layer as ImageLayer;

    // If image has a device frame, render with the frame
    if (imageLayer.deviceFrame)
    {
      return (
        <div
          className={`layer-item ${isSelected ? 'selected' : ''}`}
          style={{
            ...baseStyle,
            overflow: 'visible',
          }}
          onMouseDown={onMouseDown}
        >
          <DeviceFrameRenderer
            frame={imageLayer.deviceFrame}
            imageSrc={imageLayer.src}
            imageAlt={imageLayer.name}
          />
          {isSelected && (
            <>
              <div className="selection-border" />
              {/* Resize handles */}
              <div className="resize-handle resize-handle-n" onMouseDown={(e) => onResizeStart(e, imageLayer, 'n')} />
              <div className="resize-handle resize-handle-s" onMouseDown={(e) => onResizeStart(e, imageLayer, 's')} />
              <div className="resize-handle resize-handle-e" onMouseDown={(e) => onResizeStart(e, imageLayer, 'e')} />
              <div className="resize-handle resize-handle-w" onMouseDown={(e) => onResizeStart(e, imageLayer, 'w')} />
              <div className="resize-handle resize-handle-ne" onMouseDown={(e) => onResizeStart(e, imageLayer, 'ne')} />
              <div className="resize-handle resize-handle-nw" onMouseDown={(e) => onResizeStart(e, imageLayer, 'nw')} />
              <div className="resize-handle resize-handle-se" onMouseDown={(e) => onResizeStart(e, imageLayer, 'se')} />
              <div className="resize-handle resize-handle-sw" onMouseDown={(e) => onResizeStart(e, imageLayer, 'sw')} />
            </>
          )}
        </div>
      );
    }

    // Regular image without frame
    return (
      <div
        className={`layer-item ${isSelected ? 'selected' : ''}`}
        style={{
          ...baseStyle,
          borderRadius: layer.borderRadius,
          overflow: 'hidden',
          border: imageLayer.borderWidth > 0
            ? `${imageLayer.borderWidth}px solid ${imageLayer.borderColor}`
            : undefined,
        }}
        onMouseDown={onMouseDown}
      >
        <img
          src={imageLayer.src}
          alt={imageLayer.name}
          style={{
            width: imageLayer.size.width,
            height: imageLayer.size.height,
            display: 'block',
            pointerEvents: 'none',
          }}
          draggable={false}
        />
        {isSelected && (
          <>
            <div className="selection-border" style={{ borderRadius: layer.borderRadius }} />
            <div className="resize-handle resize-handle-n" onMouseDown={(e) => onResizeStart(e, imageLayer, 'n')} />
            <div className="resize-handle resize-handle-s" onMouseDown={(e) => onResizeStart(e, imageLayer, 's')} />
            <div className="resize-handle resize-handle-e" onMouseDown={(e) => onResizeStart(e, imageLayer, 'e')} />
            <div className="resize-handle resize-handle-w" onMouseDown={(e) => onResizeStart(e, imageLayer, 'w')} />
            <div className="resize-handle resize-handle-ne" onMouseDown={(e) => onResizeStart(e, imageLayer, 'ne')} />
            <div className="resize-handle resize-handle-nw" onMouseDown={(e) => onResizeStart(e, imageLayer, 'nw')} />
            <div className="resize-handle resize-handle-se" onMouseDown={(e) => onResizeStart(e, imageLayer, 'se')} />
            <div className="resize-handle resize-handle-sw" onMouseDown={(e) => onResizeStart(e, imageLayer, 'sw')} />
          </>
        )}
      </div>
    );
  }

  if (layer.type === 'text')
  {
    const textLayer = layer as TextLayer;

    const handleDoubleClick = () => {
      setIsEditing(true);
    };

    const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
      setIsEditing(false);
      updateLayer(layer.id, { content: e.target.innerText || 'Text' });
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey)
      {
        e.preventDefault();
        (e.target as HTMLElement).blur();
      }
    };

    return (
      <div
        className={`layer-item text-layer ${isSelected ? 'selected' : ''}`}
        style={{
          ...baseStyle,
          fontFamily: textLayer.fontFamily,
          fontSize: textLayer.fontSize,
          fontWeight: textLayer.fontWeight,
          color: textLayer.color,
          textAlign: textLayer.textAlign,
          whiteSpace: 'pre-wrap',
          minWidth: 50,
          minHeight: 20,
          outline: isEditing ? 'none' : undefined,
          borderRadius: layer.borderRadius,
        }}
        onMouseDown={isEditing ? undefined : onMouseDown}
        onDoubleClick={handleDoubleClick}
        contentEditable={isEditing}
        suppressContentEditableWarning
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      >
        {textLayer.content}
        {isSelected && !isEditing && <div className="selection-border" />}
      </div>
    );
  }

  return null;
}
