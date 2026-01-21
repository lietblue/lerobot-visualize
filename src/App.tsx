import { useState } from 'react'

import { CalibrationPanel } from '@/components/calibration/CalibrationPanel'
import { ConnectionPanel } from '@/components/connection/ConnectionPanel'
import { JointControlPanel } from '@/components/controls/JointControlPanel'
import { Button, Card } from '@/components/foundation'
import { RobotViewer } from '@/components/viewer/RobotViewer'

type Tab = 'control' | 'calibration'

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('control')

  return (
    <div className="h-full w-full flex bg-neutral-950/80">
      {/* Left sidebar - Control panels */}
      <div className="h-full w-80 flex-shrink-0 overflow-y-auto border-r border-neutral-900/80 bg-neutral-950/70 p-4 space-y-4 backdrop-blur-md">
        {/* Header */}
        <div className="border-b border-neutral-900/80 pb-3">
          <h1 className="text-xl text-neutral-50 font-semibold">SO-ARM101</h1>
          <p className="text-xs text-neutral-400">Robot Arm Control</p>
        </div>

        {/* Connection panel */}
        <ConnectionPanel />

        {/* Tab switcher */}
        <Card variant="subtle" className="flex gap-1 p-1">
          <Button
            onClick={() => setActiveTab('control')}
            variant="secondary-muted"
            toggled={activeTab === 'control'}
            block
          >
            Control
          </Button>
          <Button
            onClick={() => setActiveTab('calibration')}
            variant="secondary-muted"
            toggled={activeTab === 'calibration'}
            block
          >
            Calibration
          </Button>
        </Card>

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
