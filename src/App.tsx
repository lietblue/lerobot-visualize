import { useState } from 'react'

import { CalibrationPanel } from '@/components/calibration/CalibrationPanel'
import { ConnectionPanel } from '@/components/connection/ConnectionPanel'
import { JointControlPanel } from '@/components/controls/JointControlPanel'
import { RobotViewer } from '@/components/viewer/RobotViewer'

type Tab = 'control' | 'calibration'

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('control')

  return (
    <div className="h-full w-full flex bg-neutral-900">
      {/* Left sidebar - Control panels */}
      <div className="h-full w-80 flex-shrink-0 overflow-y-auto border-r border-neutral-700 p-4 space-y-4">
        {/* Header */}
        <div className="border-b border-neutral-700 pb-2">
          <h1 className="text-xl text-white font-bold">SO-ARM101</h1>
          <p className="text-sm text-neutral-400">Robot Arm Control</p>
        </div>

        {/* Connection panel */}
        <ConnectionPanel />

        {/* Tab switcher */}
        <div className="flex rounded-lg bg-neutral-700 p-1">
          <button
            onClick={() => setActiveTab('control')}
            className={`flex-1 rounded py-2 text-sm transition-colors ${
              activeTab === 'control'
                ? 'bg-blue-600 text-white'
                : 'text-neutral-300 hover:text-white'
            }`}
          >
            Control
          </button>
          <button
            onClick={() => setActiveTab('calibration')}
            className={`flex-1 rounded py-2 text-sm transition-colors ${
              activeTab === 'calibration'
                ? 'bg-blue-600 text-white'
                : 'text-neutral-300 hover:text-white'
            }`}
          >
            Calibration
          </button>
        </div>

        {/* Tab content */}
        {activeTab === 'control'
          ? (
              <JointControlPanel />
            )
          : (
              <CalibrationPanel />
            )}
      </div>

      {/* Right side - 3D Viewer */}
      <div className="h-full flex-1 p-4">
        <RobotViewer />
      </div>
    </div>
  )
}

export default App
