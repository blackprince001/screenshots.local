import React, { createContext, useContext, useReducer, useCallback, type ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type {
  Layer,
  ImageLayer,
  TextLayer,
  EditorState,
  EditorAction,
  CanvasSettings
} from '../types';

const initialState: EditorState = {
  layers: [],
  selectedLayerId: null,
  canvasSettings: {
    width: 1200,
    height: 800,
    backgroundColor: '#1a1a2e',
  },
};

function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type)
  {
    case 'ADD_LAYER': {
      const newLayer = {
        ...action.payload,
        zIndex: state.layers.length,
      };
      return {
        ...state,
        layers: [...state.layers, newLayer],
        selectedLayerId: newLayer.id,
      };
    }

    case 'REMOVE_LAYER': {
      const newLayers = state.layers.filter(l => l.id !== action.payload);
      const reindexedLayers = newLayers.map((l, i) => ({ ...l, zIndex: i }));
      return {
        ...state,
        layers: reindexedLayers,
        selectedLayerId: state.selectedLayerId === action.payload ? null : state.selectedLayerId,
      };
    }

    case 'UPDATE_LAYER': {
      return {
        ...state,
        layers: state.layers.map(l =>
          l.id === action.payload.id
            ? { ...l, ...action.payload.updates } as Layer
            : l
        ),
      };
    }

    case 'SELECT_LAYER': {
      return {
        ...state,
        selectedLayerId: action.payload,
      };
    }

    case 'REORDER_LAYERS': {
      const orderedIds = action.payload;
      const reorderedLayers = orderedIds
        .map((id, index) => {
          const layer = state.layers.find(l => l.id === id);
          return layer ? { ...layer, zIndex: index } : null;
        })
        .filter((l): l is Layer => l !== null);
      return {
        ...state,
        layers: reorderedLayers,
      };
    }

    case 'MOVE_LAYER_UP': {
      const currentIndex = state.layers.findIndex(l => l.id === action.payload);
      if (currentIndex === state.layers.length - 1) return state;

      const newLayers = [...state.layers];
      [newLayers[currentIndex], newLayers[currentIndex + 1]] =
        [newLayers[currentIndex + 1], newLayers[currentIndex]];

      return {
        ...state,
        layers: newLayers.map((l, i) => ({ ...l, zIndex: i })),
      };
    }

    case 'MOVE_LAYER_DOWN': {
      const currentIndex = state.layers.findIndex(l => l.id === action.payload);
      if (currentIndex === 0) return state;

      const newLayers = [...state.layers];
      [newLayers[currentIndex], newLayers[currentIndex - 1]] =
        [newLayers[currentIndex - 1], newLayers[currentIndex]];

      return {
        ...state,
        layers: newLayers.map((l, i) => ({ ...l, zIndex: i })),
      };
    }

    case 'SET_BACKGROUND_COLOR': {
      return {
        ...state,
        canvasSettings: {
          ...state.canvasSettings,
          backgroundColor: action.payload,
        },
      };
    }

    case 'SET_CANVAS_SIZE': {
      return {
        ...state,
        canvasSettings: {
          ...state.canvasSettings,
          width: action.payload.width,
          height: action.payload.height,
        },
      };
    }

    default:
      return state;
  }
}

interface EditorContextValue {
  state: EditorState;
  dispatch: React.Dispatch<EditorAction>;
  addImageLayer: (file: File) => Promise<void>;
  addTextLayer: (content?: string) => void;
  removeLayer: (id: string) => void;
  updateLayer: (id: string, updates: Partial<Layer>) => void;
  selectLayer: (id: string | null) => void;
  moveLayerUp: (id: string) => void;
  moveLayerDown: (id: string) => void;
  setBackgroundColor: (color: string) => void;
  setCanvasSize: (width: number, height: number) => void;
  selectedLayer: Layer | null;
  canvasSettings: CanvasSettings;
}

const EditorContext = createContext<EditorContextValue | null>(null);

export function EditorProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(editorReducer, initialState);

  const addImageLayer = useCallback(async (file: File) => {
    return new Promise<void>((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const layer: ImageLayer = {
            id: uuidv4(),
            type: 'image',
            src: e.target?.result as string,
            name: file.name,
            position: { x: 100, y: 100 },
            size: { width: img.width, height: img.height },
            originalSize: { width: img.width, height: img.height },
            zIndex: 0,
            visible: true,
            opacity: 1,
            blur: 0,
            borderRadius: 0,
            borderWidth: 0,
            borderColor: '#ffffff',
          };
          dispatch({ type: 'ADD_LAYER', payload: layer });
          resolve();
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const addTextLayer = useCallback((content: string = 'Double-click to edit') => {
    const layer: TextLayer = {
      id: uuidv4(),
      type: 'text',
      content,
      position: { x: 100, y: 100 },
      fontFamily: 'Inter',
      fontSize: 48,
      fontWeight: 600,
      color: '#ffffff',
      textAlign: 'left',
      zIndex: 0,
      visible: true,
      opacity: 1,
      blur: 0,
      borderRadius: 0,
    };
    dispatch({ type: 'ADD_LAYER', payload: layer });
  }, []);

  const removeLayer = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_LAYER', payload: id });
  }, []);

  const updateLayer = useCallback((id: string, updates: Partial<Layer>) => {
    dispatch({ type: 'UPDATE_LAYER', payload: { id, updates } });
  }, []);

  const selectLayer = useCallback((id: string | null) => {
    dispatch({ type: 'SELECT_LAYER', payload: id });
  }, []);

  const moveLayerUp = useCallback((id: string) => {
    dispatch({ type: 'MOVE_LAYER_UP', payload: id });
  }, []);

  const moveLayerDown = useCallback((id: string) => {
    dispatch({ type: 'MOVE_LAYER_DOWN', payload: id });
  }, []);

  const setBackgroundColor = useCallback((color: string) => {
    dispatch({ type: 'SET_BACKGROUND_COLOR', payload: color });
  }, []);

  const setCanvasSize = useCallback((width: number, height: number) => {
    dispatch({ type: 'SET_CANVAS_SIZE', payload: { width, height } });
  }, []);

  const selectedLayer = state.layers.find(l => l.id === state.selectedLayerId) || null;

  const value: EditorContextValue = {
    state,
    dispatch,
    addImageLayer,
    addTextLayer,
    removeLayer,
    updateLayer,
    selectLayer,
    moveLayerUp,
    moveLayerDown,
    setBackgroundColor,
    setCanvasSize,
    selectedLayer,
    canvasSettings: state.canvasSettings,
  };

  return (
    <EditorContext.Provider value={value}>
      {children}
    </EditorContext.Provider>
  );
}

export function useEditor() {
  const context = useContext(EditorContext);
  if (!context)
  {
    throw new Error('useEditor must be used within an EditorProvider');
  }
  return context;
}
