export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface BaseLayer {
  id: string;
  type: 'image' | 'text';
  position: Position;
  zIndex: number;
  visible: boolean;
  opacity: number;
  blur: number;
  borderRadius: number;
}

export interface ImageLayer extends BaseLayer {
  type: 'image';
  src: string;
  name: string;
  size: Size;
  originalSize: Size;
  borderWidth: number;
  borderColor: string;
  deviceFrame?: DeviceFrame;
}

export interface TextLayer extends BaseLayer {
  type: 'text';
  content: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  color: string;
  textAlign: 'left' | 'center' | 'right';
}

export type Layer = ImageLayer | TextLayer;

export interface CanvasSettings {
  width: number;
  height: number;
  backgroundColor: string;
}

export interface EditorState {
  layers: Layer[];
  selectedLayerId: string | null;
  canvasSettings: CanvasSettings;
}

export type EditorAction =
  | { type: 'ADD_LAYER'; payload: Layer }
  | { type: 'REMOVE_LAYER'; payload: string }
  | { type: 'UPDATE_LAYER'; payload: { id: string; updates: Partial<Layer> } }
  | { type: 'SELECT_LAYER'; payload: string | null }
  | { type: 'REORDER_LAYERS'; payload: string[] }
  | { type: 'SET_BACKGROUND_COLOR'; payload: string }
  | { type: 'SET_CANVAS_SIZE'; payload: { width: number; height: number } }
  | { type: 'MOVE_LAYER_UP'; payload: string }
  | { type: 'MOVE_LAYER_DOWN'; payload: string };

export const CANVAS_PRESETS = [
  { name: 'App Store (1242×2688)', width: 1242, height: 2688 },
  { name: 'Play Store (1080×1920)', width: 1080, height: 1920 },
  { name: 'Twitter Post (1200×675)', width: 1200, height: 675 },
  { name: 'Instagram Post (1080×1080)', width: 1080, height: 1080 },
  { name: 'LinkedIn Post (1200×627)', width: 1200, height: 627 },
  { name: 'Dribbble Shot (1600×1200)', width: 1600, height: 1200 },
  { name: 'Wide (1920×1080)', width: 1920, height: 1080 },
  { name: 'Custom', width: 1200, height: 800 },
] as const;

export const FONT_OPTIONS = [
  'Inter',
  'Arial',
  'Helvetica',
  'Georgia',
  'Times New Roman',
  'Courier New',
  'Verdana',
  'Trebuchet MS',
] as const;

// Position Templates
export type PositionTemplateId =
  | 'center'
  | 'top-center'
  | 'bottom-center'
  | 'left-center'
  | 'right-center'
  | 'fill'
  | 'fit';

export interface PositionTemplate {
  id: PositionTemplateId;
  name: string;
  icon: string;
  description: string;
}

export const POSITION_TEMPLATES: PositionTemplate[] = [
  { id: 'center', name: 'Center', icon: '⊕', description: 'Center horizontally and vertically' },
  { id: 'top-center', name: 'Top', icon: '⬆', description: 'Centered at top' },
  { id: 'bottom-center', name: 'Bottom', icon: '⬇', description: 'Centered at bottom' },
  { id: 'left-center', name: 'Left', icon: '⬅', description: 'Centered on left' },
  { id: 'right-center', name: 'Right', icon: '➡', description: 'Centered on right' },
  { id: 'fill', name: 'Fill', icon: '⛶', description: 'Scale to fill canvas' },
  { id: 'fit', name: 'Fit', icon: '⊡', description: 'Scale to fit within canvas' },
];

// Device Frames
export type DeviceFrameType =
  | 'iphone-15-pro'
  | 'iphone-15'
  | 'android-phone'
  | 'ipad'
  | 'macbook'
  | 'browser-light'
  | 'browser-dark'
  | 'window-macos'
  | 'window-windows';

export interface DeviceFrame {
  type: DeviceFrameType;
  color?: string;
  shadowDepth: number;
  scale: number;
  imageOffsetX: number;  // Horizontal offset of image within frame (percentage, -100 to 100)
  imageOffsetY: number;  // Vertical offset of image within frame (percentage, -100 to 100)
}
