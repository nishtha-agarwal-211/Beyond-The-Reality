import { useState, useCallback, useRef } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { DialogueUI } from './components/DialogueUI';
import { RainSystem } from './components/RainSystem';
import { SkillBar } from './components/SkillBar';
import { GameEngine } from './game/GameEngine';
import type { SceneID } from './game/SceneManager';
import './App.css';

function App() {
  const [currentScene, setCurrentScene] = useState<SceneID>('CLASSROOM');
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [showIntroDialogue, setShowIntroDialogue] = useState(true);

  const engineRef = useRef<GameEngine | null>(null);

  const introDialogue = [
    { name: 'System', text: 'You zone out. Everything feels grey and distant today.' },
    { name: 'System', text: '[F] or [Enter] to interact with objects with a yellow border.' },
    { name: 'System', text: 'Try to pick up your notebook and read the assignment before leaving.' },
  ];

  const handleSceneChange = useCallback((scene: SceneID) => {
    setCurrentScene(scene);
  }, []);

  const handleTaskCompleted = useCallback((taskId: string) => {
    if (taskId === 'killed_cat') {
      triggerShapeshift();
      setTimeout(() => {
        if (engineRef.current) {
          engineRef.current.sceneManager.switchScene('HOUSE', engineRef.current.player);
          setCompletedTasks([]);
        }
      }, 2000);
      return;
    }
    setCompletedTasks(prev => (prev.includes(taskId) ? prev : [...prev, taskId]));
  }, []);

  const handleEngineReady = useCallback((engine: GameEngine) => {
    engineRef.current = engine;
  }, []);

  const triggerShapeshift = () => {
    engineRef.current?.triggerPossession();
  };

  const renderTaskPanel = () => {
    if (currentScene === 'CLASSROOM') {
      return (
        <div className="task-panel">
          <h4>Current Tasks</h4>
          <ul>
            <li className={completedTasks.includes('desk') ? 'task-done' : 'task-pending'}>
              {completedTasks.includes('desk') ? '☑' : '☐'} Pick up Notebook
            </li>
            <li className={completedTasks.includes('chalkboard') ? 'task-done' : 'task-pending'}>
              {completedTasks.includes('chalkboard') ? '☑' : '☐'} Read Assignment
            </li>
            <li className="task-locked">☐ Go to Courtyard</li>
          </ul>
        </div>
      );
    }
    if (currentScene === 'STREET') {
      return (
        <div className="task-panel">
          <h4>Street Tasks</h4>
          <ul>
            <li className="task-pending">Interact with the Cat (Umbrella / Food)</li>
          </ul>
        </div>
      );
    }
    if (currentScene === 'HOUSE') {
      return (
        <div className="task-panel">
          <h4>House Tasks</h4>
          <ul>
            <li className={completedTasks.includes('clothes') ? 'task-done' : 'task-pending'}>
              {completedTasks.includes('clothes') ? '☑' : '☐'} Pick up Laundry
            </li>
            <li className={completedTasks.includes('pc') ? 'task-done' : 'task-pending'}>
              {completedTasks.includes('pc') ? '☑' : '☐'} Check Computer
            </li>
            <li className={completedTasks.includes('pc') && completedTasks.includes('clothes') ? 'task-pending' : 'task-locked'}>
              ☐ Go to Sleep (Bed)
            </li>
          </ul>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="app-container">

      {/* ── Title + controls above the canvas ── */}
      <header className="game-header">
        <h1>Reality &nbsp;({currentScene})</h1>
        <p>WASD to Move. &nbsp;SPACE to Dodge. &nbsp;E/Enter to attack. &nbsp;F to Interact. &nbsp;Q to Possess.</p>
      </header>

      {/* ── Game stage: canvas + all overlaying HUD elements ── */}
      <main className="game-stage">

        {/* Rain effect — STREET only */}
        {currentScene === 'STREET' && <RainSystem />}

        {/* Task list — scene-specific */}
        {renderTaskPanel()}

        {/* Shapeshift / Possess button */}
        <SkillBar
          onShapeshiftClick={triggerShapeshift}
          isImagination={currentScene === 'IMAGINATION'}
        />

        {/* The game canvas */}
        <GameCanvas
          onSceneChange={handleSceneChange}
          onTaskCompleted={handleTaskCompleted}
          onEngineReady={handleEngineReady}
          width={800}
          height={600}
        />

        {/* Intro dialogue overlay */}
        {showIntroDialogue && (
          <DialogueUI
            dialogue={introDialogue}
            onComplete={() => setShowIntroDialogue(false)}
          />
        )}
      </main>

    </div>
  );
}

export default App;
