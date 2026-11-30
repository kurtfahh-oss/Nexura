import { useState, useEffect } from 'react';
import { Homepage } from './components/Homepage';
import { Editor } from './components/Editor';
import { AIStudio } from './components/AIStudio';
import type { View, Project } from './lib/types';

function App() {
  const [view, setView] = useState<View>('home');
  const [projectId, setProjectId] = useState<string | null>(null);

  // Support deep-linking via ?project=<id>
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pid = params.get('project');
    if (pid) {
      setProjectId(pid);
      setView('editor');
    }
  }, []);

  function navigate(v: View, pid?: string) {
    if (v === 'editor' && pid) {
      setProjectId(pid);
      setView('editor');
      return;
    }
    setView(v);
  }

  function openProject(p: Project) {
    setProjectId(p.id);
    setView('editor');
  }

  if (view === 'editor' && projectId) {
    return <Editor projectId={projectId} onNavigate={navigate} />;
  }
  if (view === 'ai') {
    return <AIStudio view={view} onNavigate={navigate} />;
  }
  return <Homepage view={view} onNavigate={navigate} onOpenProject={openProject} />;
}

export default App;
