import React from 'react';
import type { DeviceFrame } from '../types';
import { DEVICE_FRAMES } from '../deviceFrames';

interface DeviceFrameRendererProps {
  frame: DeviceFrame;
  children: React.ReactNode;
  imageWidth: number;
  imageHeight: number;
}

export function DeviceFrameRenderer({
  frame,
  children,
  imageWidth,
  imageHeight
}: DeviceFrameRendererProps) {
  const config = DEVICE_FRAMES[frame.type];
  const scale = frame.scale;
  const color = frame.color || config.defaultColor;
  const shadow = frame.shadowDepth;

  // Calculate dimensions based on the image size
  const screenAspect = config.screenWidth / config.screenHeight;
  const imageAspect = imageWidth / imageHeight;

  // Determine scale factor to fit image in frame screen area
  let screenScale: number;
  if (imageAspect > screenAspect)
  {
    // Image is wider - fit by width
    screenScale = (config.screenWidth * scale) / imageWidth;
  } else
  {
    // Image is taller - fit by height
    screenScale = (config.screenHeight * scale) / imageHeight;
  }

  const frameWidth = config.frameWidth * scale;
  const frameHeight = config.frameHeight * scale;
  const paddingTop = config.paddingTop * scale;
  const paddingLeft = config.paddingLeft * scale;
  const screenWidth = config.screenWidth * scale;
  const screenHeight = config.screenHeight * scale;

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
          borderRadius: config.frameRadius * scale,
          backgroundColor: color,
          boxShadow: shadow > 0 ? `0 ${shadow}px ${shadow * 2}px rgba(0,0,0,0.4)` : 'none',
          overflow: 'hidden',
        }}
      >
        {/* Notch/Dynamic Island for iPhones */}
        {frame.type.includes('iphone') && (
          <div
            style={{
              position: 'absolute',
              top: paddingTop + 8 * scale,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 120 * scale,
              height: 36 * scale,
              backgroundColor: color,
              borderRadius: 20 * scale,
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
            width: screenWidth,
            height: screenHeight,
            borderRadius: config.screenRadius * scale,
            overflow: 'hidden',
            backgroundColor: '#000',
          }}
        >
          <div
            style={{
              width: imageWidth * screenScale,
              height: imageHeight * screenScale,
              transform: `scale(${1 / screenScale})`,
              transformOrigin: 'top left',
            }}
          >
            {children}
          </div>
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
          boxShadow: shadow > 0 ? `0 ${shadow}px ${shadow * 2}px rgba(0,0,0,0.4)` : 'none',
        }}
      >
        {/* Screen bezel */}
        <div
          style={{
            width: frameWidth,
            height: frameHeight - 40 * scale,
            backgroundColor: color,
            borderRadius: `${config.frameRadius * scale}px ${config.frameRadius * scale}px 0 0`,
            padding: `${paddingTop * 0.5}px ${config.paddingLeft * scale}px ${paddingTop * 0.5}px`,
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
              borderRadius: config.screenRadius * scale,
              overflow: 'hidden',
              backgroundColor: '#000',
            }}
          >
            <div
              style={{
                width: imageWidth * screenScale,
                height: imageHeight * screenScale,
                transform: `scale(${1 / screenScale})`,
                transformOrigin: 'top left',
              }}
            >
              {children}
            </div>
          </div>
        </div>
        {/* Base */}
        <div
          style={{
            width: frameWidth * 0.4,
            height: 20 * scale,
            backgroundColor: color,
            margin: '0 auto',
            borderRadius: `0 0 ${4 * scale}px ${4 * scale}px`,
          }}
        />
        <div
          style={{
            width: frameWidth * 0.6,
            height: 8 * scale,
            backgroundColor: color,
            margin: '0 auto',
            borderRadius: `0 0 ${8 * scale}px ${8 * scale}px`,
          }}
        />
      </div>
    );
  }

  if (config.category === 'browser')
  {
    const isDark = frame.type.includes('dark') || color === '#2c2c2e' || color === '#1a1a1a';
    const titleBarBg = isDark ? color : color;
    const buttonColors = ['#ff5f57', '#ffbd2e', '#28c840'];

    return (
      <div
        className="device-frame device-frame-browser"
        style={{
          width: frameWidth,
          position: 'relative',
          borderRadius: config.frameRadius * scale,
          overflow: 'hidden',
          boxShadow: shadow > 0 ? `0 ${shadow}px ${shadow * 2}px rgba(0,0,0,0.3)` : 'none',
          backgroundColor: titleBarBg,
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
            <div style={{ display: 'flex', gap: 8 * scale, marginLeft: 'auto' }}>
              {['–', '□', '×'].map((icon, i) => (
                <div
                  key={i}
                  style={{
                    width: 28 * scale,
                    height: 20 * scale,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12 * scale,
                    color: isDark ? '#999' : '#666',
                    cursor: 'default',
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
                height: 28 * scale,
                backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
                borderRadius: 6 * scale,
                marginLeft: 60 * scale,
                marginRight: 60 * scale,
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
          <div
            style={{
              width: imageWidth * screenScale,
              height: imageHeight * screenScale,
              transform: `scale(${1 / screenScale})`,
              transformOrigin: 'top left',
            }}
          >
            {children}
          </div>
        </div>
      </div>
    );
  }

  // Fallback: just render children with a border
  return (
    <div
      style={{
        padding: 20 * scale,
        backgroundColor: color,
        borderRadius: 12 * scale,
        boxShadow: shadow > 0 ? `0 ${shadow}px ${shadow * 2}px rgba(0,0,0,0.3)` : 'none',
      }}
    >
      {children}
    </div>
  );
}
