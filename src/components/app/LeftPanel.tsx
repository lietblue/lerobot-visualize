import { Panel } from 'react-resizable-panels'

import { ROBOT_ENTITY_TREE } from '@/constants/robotEntities'
import { RobotEntityManagerPanel } from '@/features/panels/RobotEntityManagerPanel'
import { useRobotStore } from '@/stores/robotStore'

export function LeftPanel() {
  const selectedEntityId = useRobotStore(state => state.selectedEntityId)
  const selectedFromScene = useRobotStore(state => state.selectedFromScene)
  const selectEntityFromUi = useRobotStore(state => state.selectEntityFromUi)

  return (
    <Panel defaultSize={16} minSize={16}>
      <div className="h-full w-full rounded-xl bg-neutral-50/80 text-neutral-900 shadow-2xl backdrop-blur-md dark:bg-neutral-950/80 dark:text-neutral-50">
        <div className="h-full flex flex-col gap-4 overflow-hidden p-4">
          <div className="border-b border-neutral-200/70 pb-3 dark:border-neutral-800/80">
            <h1 className="text-xl font-semibold">SO-ARM101</h1>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Robot Arm Control</p>
          </div>

          <RobotEntityManagerPanel
            nodes={ROBOT_ENTITY_TREE}
            selectedEntityId={selectedEntityId}
            selectedFromScene={selectedFromScene}
            onSelect={(node) => {
              selectEntityFromUi(node.robotId, node.id, node.kind)
            }}
          />

          <div className="min-h-0 flex-1 overflow-y-auto pr-1" />
        </div>
      </div>
    </Panel>
  )
}
