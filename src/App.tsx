import { ConnectionPanel } from '@/components/connection/ConnectionPanel';
import { JointControlPanel } from '@/components/controls/JointControlPanel';
import { RobotViewer } from '@/components/viewer/RobotViewer';

function App() {
  return (
    <div className="w-full h-full bg-gray-900 flex">
      {/* Left sidebar - Control panels */}
      <div className="w-80 flex-shrink-0 h-full overflow-y-auto p-4 space-y-4 border-r border-gray-700">
        {/* Header */}
        <div className="pb-2 border-b border-gray-700">
          <h1 className="text-xl font-bold text-white">SO-ARM101</h1>
          <p className="text-sm text-gray-400">Robot Arm Control</p>
        </div>

        {/* Connection panel */}
        <ConnectionPanel />

        {/* Joint control panel */}
        <JointControlPanel />
      </div>

      {/* Right side - 3D Viewer */}
      <div className="flex-1 h-full p-4">
        <RobotViewer />
      </div>
    </div>
  );
}

export default App;
