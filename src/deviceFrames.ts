import type { DeviceFrameType } from './types';

export interface DeviceFrameConfig {
  type: DeviceFrameType;
  name: string;
  category: 'phone' | 'tablet' | 'desktop' | 'browser';
  // Screen area dimensions (where the screenshot goes)
  screenWidth: number;
  screenHeight: number;
  // Total frame dimensions
  frameWidth: number;
  frameHeight: number;
  // Padding from frame edge to screen
  paddingTop: number;
  paddingBottom: number;
  paddingLeft: number;
  paddingRight: number;
  // Frame corner radius
  frameRadius: number;
  screenRadius: number;
  // Default frame color
  defaultColor: string;
  // Whether color is customizable
  colorCustomizable: boolean;
}

export const DEVICE_FRAMES: Record<DeviceFrameType, DeviceFrameConfig> = {
  'iphone-15-pro': {
    type: 'iphone-15-pro',
    name: 'iPhone 15 Pro',
    category: 'phone',
    screenWidth: 393,
    screenHeight: 852,
    frameWidth: 433,
    frameHeight: 892,
    paddingTop: 20,
    paddingBottom: 20,
    paddingLeft: 20,
    paddingRight: 20,
    frameRadius: 55,
    screenRadius: 47,
    defaultColor: '#1c1c1e',
    colorCustomizable: true,
  },
  'iphone-15': {
    type: 'iphone-15',
    name: 'iPhone 15',
    category: 'phone',
    screenWidth: 393,
    screenHeight: 852,
    frameWidth: 433,
    frameHeight: 892,
    paddingTop: 20,
    paddingBottom: 20,
    paddingLeft: 20,
    paddingRight: 20,
    frameRadius: 55,
    screenRadius: 47,
    defaultColor: '#f5f5f7',
    colorCustomizable: true,
  },
  'android-phone': {
    type: 'android-phone',
    name: 'Android Phone',
    category: 'phone',
    screenWidth: 412,
    screenHeight: 915,
    frameWidth: 448,
    frameHeight: 951,
    paddingTop: 18,
    paddingBottom: 18,
    paddingLeft: 18,
    paddingRight: 18,
    frameRadius: 40,
    screenRadius: 32,
    defaultColor: '#1a1a1a',
    colorCustomizable: true,
  },
  'ipad': {
    type: 'ipad',
    name: 'iPad Pro',
    category: 'tablet',
    screenWidth: 1024,
    screenHeight: 1366,
    frameWidth: 1084,
    frameHeight: 1426,
    paddingTop: 30,
    paddingBottom: 30,
    paddingLeft: 30,
    paddingRight: 30,
    frameRadius: 35,
    screenRadius: 20,
    defaultColor: '#1c1c1e',
    colorCustomizable: true,
  },
  'macbook': {
    type: 'macbook',
    name: 'MacBook Pro',
    category: 'desktop',
    screenWidth: 1512,
    screenHeight: 982,
    frameWidth: 1552,
    frameHeight: 1062,
    paddingTop: 40,
    paddingBottom: 40,
    paddingLeft: 20,
    paddingRight: 20,
    frameRadius: 15,
    screenRadius: 10,
    defaultColor: '#2c2c2e',
    colorCustomizable: true,
  },
  'browser-light': {
    type: 'browser-light',
    name: 'Browser (Light)',
    category: 'browser',
    screenWidth: 1280,
    screenHeight: 800,
    frameWidth: 1280,
    frameHeight: 848,
    paddingTop: 48,
    paddingBottom: 0,
    paddingLeft: 0,
    paddingRight: 0,
    frameRadius: 12,
    screenRadius: 0,
    defaultColor: '#f5f5f5',
    colorCustomizable: false,
  },
  'browser-dark': {
    type: 'browser-dark',
    name: 'Browser (Dark)',
    category: 'browser',
    screenWidth: 1280,
    screenHeight: 800,
    frameWidth: 1280,
    frameHeight: 848,
    paddingTop: 48,
    paddingBottom: 0,
    paddingLeft: 0,
    paddingRight: 0,
    frameRadius: 12,
    screenRadius: 0,
    defaultColor: '#2c2c2e',
    colorCustomizable: false,
  },
  'window-macos': {
    type: 'window-macos',
    name: 'macOS Window',
    category: 'browser',
    screenWidth: 1280,
    screenHeight: 800,
    frameWidth: 1280,
    frameHeight: 836,
    paddingTop: 36,
    paddingBottom: 0,
    paddingLeft: 0,
    paddingRight: 0,
    frameRadius: 10,
    screenRadius: 0,
    defaultColor: '#e5e5e5',
    colorCustomizable: true,
  },
  'window-windows': {
    type: 'window-windows',
    name: 'Windows Window',
    category: 'browser',
    screenWidth: 1280,
    screenHeight: 800,
    frameWidth: 1280,
    frameHeight: 832,
    paddingTop: 32,
    paddingBottom: 0,
    paddingLeft: 0,
    paddingRight: 0,
    frameRadius: 8,
    screenRadius: 0,
    defaultColor: '#ffffff',
    colorCustomizable: true,
  },
};

export function getDeviceFrameCategories() {
  const categories: Record<string, DeviceFrameConfig[]> = {};

  Object.values(DEVICE_FRAMES).forEach(frame => {
    if (!categories[frame.category])
    {
      categories[frame.category] = [];
    }
    categories[frame.category].push(frame);
  });

  return categories;
}

export function computeFrameDimensions(
  config: DeviceFrameConfig,
  scale: number
): { width: number; height: number; screenOffsetX: number; screenOffsetY: number } {
  return {
    width: config.frameWidth * scale,
    height: config.frameHeight * scale,
    screenOffsetX: config.paddingLeft * scale,
    screenOffsetY: config.paddingTop * scale,
  };
}
