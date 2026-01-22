import { Panel } from 'react-resizable-panels'

import { RobotEntityManagerPanel } from '@/features/panels/RobotEntityManagerPanel'
import { useRobotStore } from '@/stores/robotStore'

export function LeftPanel() {
  const selectedEntityId = useRobotStore(state => state.selectedEntityId)
  const selectedFromScene = useRobotStore(state => state.selectedFromScene)
  const selectEntityFromUi = useRobotStore(state => state.selectEntityFromUi)
  const robotEntities = useRobotStore(state => state.robotEntities)
  const clearAllData = useRobotStore(state => state.clearAllData)
  const theme = useRobotStore(state => state.theme)
  const toggleTheme = useRobotStore(state => state.toggleTheme)

  return (
    <Panel defaultSize={16} minSize={16}>
      <div className="h-full w-full rounded-xl bg-neutral-50/80 text-neutral-900 shadow-2xl backdrop-blur-md dark:bg-neutral-950/80 dark:text-neutral-50">
        <div className="h-full flex flex-col gap-4 overflow-hidden p-4">
          <div className="border-b border-neutral-200/70 pb-3 dark:border-neutral-800/80">
            <h1 className="text-xl font-semibold">SO-ARM101</h1>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Robot Arm Control</p>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto pr-1 space-y-4">
            <RobotEntityManagerPanel
              nodes={robotEntities}
              selectedEntityId={selectedEntityId}
              selectedFromScene={selectedFromScene}
              onSelect={(node) => {
                selectEntityFromUi(node.robotId, node.id, node.kind)
              }}
            />
          </div>

          <div className="border-t border-neutral-200/70 pt-3 space-y-2 dark:border-neutral-800/70">
            <button
              type="button"
              onClick={() => {
                if (!window.confirm('Clear all saved data and reset the environment?'))
                  return
                clearAllData()
              }}
              className="flex w-full items-center justify-between rounded-lg border border-neutral-200/70 bg-neutral-50/80 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-600 transition hover:border-rose-400/60 hover:text-rose-600 dark:border-neutral-800/70 dark:bg-neutral-900/80 dark:text-neutral-300 dark:hover:text-rose-300"
            >
              Clear All Data
              <span className="i-ph:trash-bold text-sm" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => toggleTheme()}
              className="flex w-full items-center justify-between rounded-lg border border-neutral-200/70 bg-neutral-50/80 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-600 transition hover:border-amber-400/60 hover:text-amber-600 dark:border-neutral-800/70 dark:bg-neutral-900/80 dark:text-neutral-300 dark:hover:text-amber-300"
            >
              {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
              <span className={theme === 'dark' ? 'i-ph:sun-bold text-sm' : 'i-ph:moon-bold text-sm'} aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </Panel>
  )
}
