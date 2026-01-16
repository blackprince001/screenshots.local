import { EditorProvider } from './hooks/useEditorStore';
import { Sidebar } from './components/Sidebar';
import { Canvas } from './components/Canvas';
import { PropertiesPanel } from './components/PropertiesPanel';
import { ExportPanel } from './components/ExportPanel';
import './App.css';

function App() {
  return (
    <EditorProvider>
      <div className="app">
        <Sidebar />
        <main className="main-area">
          <Canvas />
        </main>
        <aside className="right-panel">
          <PropertiesPanel />
          <ExportPanel />
        </aside>
      </div>
    </EditorProvider>
  );
}

export default App;
