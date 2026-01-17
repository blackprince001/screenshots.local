import React from 'react';
import type { DeviceFrame } from '../types';
import { DEVICE_FRAMES } from '../deviceFrames';

interface DeviceFrameRendererProps {
  frame: DeviceFrame;
  imageSrc: string;
  imageAlt: string;
}

/**
 * Renders a device frame with the image scaled to fit inside the device's screen area.
 * The frame dimensions are determined by the frame scale setting.
 * The image is scaled and centered to fill the screen area.
 */
export function DeviceFrameRenderer({
  frame,
  imageSrc,
  imageAlt,
}: DeviceFrameRendererProps) {
  const config = DEVICE_FRAMES[frame.type];
  const scale = frame.scale;
  const color = frame.color || config.defaultColor;
  const shadow = frame.shadowDepth;

  // Calculate scaled dimensions
  const frameWidth = config.frameWidth * scale;
  const frameHeight = config.frameHeight * scale;
  const paddingTop = config.paddingTop * scale;
  const paddingBottom = config.paddingBottom * scale;
  const paddingLeft = config.paddingLeft * scale;
  const paddingRight = config.paddingRight * scale;
  const screenWidth = config.screenWidth * scale;
  const screenHeight = config.screenHeight * scale;
  const frameRadius = config.frameRadius * scale;
  const screenRadius = config.screenRadius * scale;

  // Calculate object-position from offset percentages
  // offset 0 = center (50%), offset -100 = left/top (0%), offset 100 = right/bottom (100%)
  const offsetX = frame.imageOffsetX ?? 0;
  const offsetY = frame.imageOffsetY ?? 0;
  const objectPositionX = 50 + (offsetX / 2);
  const objectPositionY = 50 + (offsetY / 2);

  // Image style: fill the screen area with offset
  const imageStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: `${objectPositionX}% ${objectPositionY}%`,
    display: 'block',
  };

  // Render based on frame category
  if (config.category === 'phone' || config.category === 'tablet')
  {
    return (
      <div
        className="device-frame device-frame-phone"
        style={{
          width: frameWidth,
          height: frameHeight,
          position: 'relative',
          borderRadius: frameRadius,
          backgroundColor: color,
          boxShadow: shadow > 0 ? `0 ${shadow}px ${shadow * 2}px rgba(0,0,0,0.4)` : 'none',
          overflow: 'hidden',
        }}
      >
        {/* Dynamic Island for iPhones */}
        {frame.type.includes('iphone') && (
          <div
            style={{
              position: 'absolute',
              top: paddingTop + 10 * scale,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 100 * scale,
              height: 32 * scale,
              backgroundColor: '#000',
              borderRadius: 16 * scale,
              zIndex: 10,
            }}
          />
        )}

        {/* Screen area */}
        <div
          style={{
            position: 'absolute',
            top: paddingTop,
            left: paddingLeft,
            right: paddingRight,
            bottom: paddingBottom,
            width: screenWidth,
            height: screenHeight,
            borderRadius: screenRadius,
            overflow: 'hidden',
            backgroundColor: '#000',
          }}
        >
          <img
            src={imageSrc}
            alt={imageAlt}
            style={imageStyle}
            draggable={false}
          />
        </div>
      </div>
    );
  }

  if (config.category === 'desktop')
  {
    return (
      <div
        className="device-frame device-frame-desktop"
        style={{
          position: 'relative',
          width: frameWidth,
          boxShadow: shadow > 0 ? `0 ${shadow}px ${shadow * 2}px rgba(0,0,0,0.4)` : 'none',
        }}
      >
        {/* Screen bezel */}
        <div
          style={{
            width: frameWidth,
            backgroundColor: color,
            borderRadius: `${frameRadius}px ${frameRadius}px 0 0`,
            paddingTop: paddingTop * 0.4,
            paddingBottom: paddingTop * 0.3,
            paddingLeft: paddingLeft,
            paddingRight: paddingRight,
            boxSizing: 'border-box',
          }}
        >
          {/* Camera */}
          <div
            style={{
              width: 8 * scale,
              height: 8 * scale,
              backgroundColor: '#1a1a1a',
              borderRadius: '50%',
              margin: '0 auto',
              marginBottom: 8 * scale,
            }}
          />
          {/* Screen */}
          <div
            style={{
              width: screenWidth,
              height: screenHeight,
              borderRadius: screenRadius,
              overflow: 'hidden',
              backgroundColor: '#000',
            }}
          >
            <img
              src={imageSrc}
              alt={imageAlt}
              style={imageStyle}
              draggable={false}
            />
          </div>
        </div>
        {/* Laptop base/hinge */}
        <div
          style={{
            width: frameWidth * 0.35,
            height: 12 * scale,
            backgroundColor: color,
            margin: '0 auto',
            borderRadius: `0 0 ${3 * scale}px ${3 * scale}px`,
          }}
        />
        <div
          style={{
            width: frameWidth * 0.7,
            height: 6 * scale,
            backgroundColor: color,
            margin: '0 auto',
            borderRadius: `0 0 ${6 * scale}px ${6 * scale}px`,
          }}
        />
      </div>
    );
  }

  if (config.category === 'browser')
  {
    const isDark = frame.type.includes('dark') || color === '#2c2c2e' || color === '#1a1a1a';
    const buttonColors = ['#ff5f57', '#ffbd2e', '#28c840'];

    return (
      <div
        className="device-frame device-frame-browser"
        style={{
          width: frameWidth,
          position: 'relative',
          borderRadius: frameRadius,
          overflow: 'hidden',
          boxShadow: shadow > 0 ? `0 ${shadow}px ${shadow * 2}px rgba(0,0,0,0.3)` : 'none',
          backgroundColor: color,
        }}
      >
        {/* Title bar */}
        <div
          style={{
            height: paddingTop,
            display: 'flex',
            alignItems: 'center',
            padding: `0 ${12 * scale}px`,
            gap: 8 * scale,
          }}
        >
          {/* Window controls */}
          {frame.type.includes('macos') || frame.type.includes('browser') ? (
            <div style={{ display: 'flex', gap: 6 * scale }}>
              {buttonColors.map((bg, i) => (
                <div
                  key={i}
                  style={{
                    width: 12 * scale,
                    height: 12 * scale,
                    borderRadius: '50%',
                    backgroundColor: bg,
                  }}
                />
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 4 * scale, marginLeft: 'auto' }}>
              {['−', '□', '×'].map((icon, i) => (
                <div
                  key={i}
                  style={{
                    width: 24 * scale,
                    height: 20 * scale,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14 * scale,
                    color: isDark ? '#aaa' : '#555',
                    cursor: 'default',
                    fontWeight: i === 2 ? 'bold' : 'normal',
                  }}
                >
                  {icon}
                </div>
              ))}
            </div>
          )}

          {/* Address bar for browser frames */}
          {frame.type.includes('browser') && (
            <div
              style={{
                flex: 1,
                height: 26 * scale,
                backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
                borderRadius: 6 * scale,
                marginLeft: 40 * scale,
                marginRight: 40 * scale,
              }}
            />
          )}
        </div>

        {/* Content area */}
        <div
          style={{
            width: screenWidth,
            height: screenHeight,
            overflow: 'hidden',
            backgroundColor: '#fff',
          }}
        >
          <img
            src={imageSrc}
            alt={imageAlt}
            style={imageStyle}
            draggable={false}
          />
        </div>
      </div>
    );
  }

  // Fallback: render with a simple border
  return (
    <div
      style={{
        padding: 16 * scale,
        backgroundColor: color,
        borderRadius: 12 * scale,
        boxShadow: shadow > 0 ? `0 ${shadow}px ${shadow * 2}px rgba(0,0,0,0.3)` : 'none',
      }}
    >
      <img
        src={imageSrc}
        alt={imageAlt}
        style={{ ...imageStyle, borderRadius: 8 * scale }}
        draggable={false}
      />
    </div>
  );
}

/**
 * Get the visible dimensions of the frame (for positioning calculations).
 */
export function getFrameDimensions(frame: DeviceFrame): { width: number; height: number } {
  const config = DEVICE_FRAMES[frame.type];
  return {
    width: config.frameWidth * frame.scale,
    height: config.frameHeight * frame.scale,
  };
}
