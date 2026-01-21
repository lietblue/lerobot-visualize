import { useState } from 'react';
import { ConnectionPanel } from '@/components/connection/ConnectionPanel';
import { JointControlPanel } from '@/components/controls/JointControlPanel';
import { CalibrationPanel } from '@/components/calibration/CalibrationPanel';
import { RobotViewer } from '@/components/viewer/RobotViewer';

type Tab = 'control' | 'calibration';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('control');

  return (
    <div className="w-full h-full bg-neutral-900 flex">
      {/* Left sidebar - Control panels */}
      <div className="w-80 flex-shrink-0 h-full overflow-y-auto p-4 space-y-4 border-r border-neutral-700">
        {/* Header */}
        <div className="pb-2 border-b border-neutral-700">
          <h1 className="text-xl font-bold text-white">SO-ARM101</h1>
          <p className="text-sm text-neutral-400">Robot Arm Control</p>
        </div>

        {/* Connection panel */}
        <ConnectionPanel />

        {/* Tab switcher */}
        <div className="flex bg-neutral-700 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('control')}
            className={`flex-1 py-2 text-sm rounded transition-colors ${
              activeTab === 'control'
                ? 'bg-blue-600 text-white'
                : 'text-neutral-300 hover:text-white'
            }`}
          >
            Control
          </button>
          <button
            onClick={() => setActiveTab('calibration')}
            className={`flex-1 py-2 text-sm rounded transition-colors ${
              activeTab === 'calibration'
                ? 'bg-blue-600 text-white'
                : 'text-neutral-300 hover:text-white'
            }`}
          >
            Calibration
          </button>
        </div>

        {/* Tab content */}
        {activeTab === 'control' ? (
          <JointControlPanel />
        ) : (
          <CalibrationPanel />
        )}
      </div>

      {/* Right side - 3D Viewer */}
      <div className="flex-1 h-full p-4">
        <RobotViewer />
      </div>
    </div>
  );
}

export default App;
