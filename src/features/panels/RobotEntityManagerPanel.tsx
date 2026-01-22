import type { RobotEntityKind, RobotEntityNode } from '@/types/robot'

import { Collapsible } from '@base-ui/react/collapsible'
import { Menu } from '@base-ui/react/menu'

import { cn } from '@/utils/cn'
import { useRobotStore } from '@/stores/robotStore'

interface RobotEntityManagerPanelProps {
  nodes: RobotEntityNode[]
  selectedEntityId: string | null
  selectedFromScene: boolean
  onSelect: (node: RobotEntityNode) => void
}

const kindIcons: Record<RobotEntityKind, string> = {
  'robot': 'i-ph:finn-the-human-fill',
  'group': 'i-ph:rectangle-dashed',
  'part': 'i-ph:cube-fill',
  'motion-input': 'i-ph:person-simple-walk-fill',
  'sensor': 'i-ph:swap-fill',
}

function subtypeIcon(node: RobotEntityNode) {
  if (node.kind === 'sensor' && node.subtype === 'camera')
    return 'i-ph:camera-fill'
  return kindIcons[node.kind]
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width="10" height="10" viewBox="0 0 10 10" fill="none">
      <path d="M3.5 9L7.5 5L3.5 1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

function EntityLeaf({ node, selectedEntityId, selectedFromScene, onSelect, depth }: {
  node: RobotEntityNode
  selectedEntityId: string | null
  selectedFromScene: boolean
  onSelect: (node: RobotEntityNode) => void
  depth: number
}) {
  const isSelected = selectedEntityId === node.id
  const paddingLeft = 12 + depth * 12

  return (
    <button
      type="button"
      onClick={() => onSelect(node)}
      className={cn(
        'flex w-full items-center justify-between rounded-md border px-2 py-1.5 text-left text-xs transition-colors',
        'border-transparent hover:border-neutral-200/70 hover:bg-white/80 dark:hover:border-neutral-800/70 dark:hover:bg-neutral-900/60',
        isSelected ? 'border-amber-400/40 bg-amber-200/20 text-amber-900 dark:bg-amber-400/10 dark:text-amber-100' : 'text-neutral-700 dark:text-neutral-200',
      )}
      style={{ paddingLeft }}
    >
      <div className="flex items-center gap-2">
        <span className={cn('h-4 w-4 text-neutral-400', subtypeIcon(node))} />
        <div className="font-medium">{node.name}</div>
      </div>
      <div className="flex items-center gap-2 text-[9px] text-neutral-400">
        {isSelected && selectedFromScene && <span className="rounded-full bg-amber-400/20 px-2 py-0.5">Scene</span>}
      </div>
    </button>
  )
}

function EntityGroup({ node, selectedEntityId, selectedFromScene, onSelect, depth }: {
  node: RobotEntityNode
  selectedEntityId: string | null
  selectedFromScene: boolean
  onSelect: (node: RobotEntityNode) => void
  depth: number
}) {
  const isSelected = selectedEntityId === node.id
  const paddingLeft = 10 + depth * 12

  return (
    <Collapsible.Root className="space-y-1">
      <Collapsible.Trigger
        className={cn(
          'group flex w-full items-center justify-between rounded-md border px-2 py-1.5 text-left text-xs transition-colors',
          'border-transparent hover:border-neutral-200/70 hover:bg-white/80 dark:hover:border-neutral-800/70 dark:hover:bg-neutral-900/60',
          isSelected ? 'border-amber-400/40 bg-amber-200/20 text-amber-900 dark:bg-amber-400/10 dark:text-amber-100' : 'text-neutral-700 dark:text-neutral-200',
        )}
        style={{ paddingLeft }}
        onClick={() => onSelect(node)}
      >
        <div className="flex items-center gap-2">
          <ChevronIcon className="h-3 w-3 text-neutral-400 transition-transform group-data-[panel-open]:rotate-90" />
          <span className={cn('h-4 w-4 text-neutral-400', subtypeIcon(node))} />
          <div className="font-medium">{node.name}</div>
        </div>
        <div className="flex items-center gap-2 text-[9px] text-neutral-400">
          {isSelected && selectedFromScene && <span className="rounded-full bg-amber-400/20 px-2 py-0.5">Scene</span>}
        </div>
      </Collapsible.Trigger>
      <Collapsible.Panel className="h-[var(--collapsible-panel-height)] flex flex-col justify-end overflow-hidden text-sm transition-all ease-out data-[ending-style]:h-0 data-[starting-style]:h-0">
        <div className="border-l border-neutral-200/70 py-1 pl-2 space-y-1 dark:border-neutral-800/70">
          {node.children?.map(child => (
            <EntityNode
              key={child.id}
              node={child}
              selectedEntityId={selectedEntityId}
              selectedFromScene={selectedFromScene}
              onSelect={onSelect}
              depth={depth + 1}
            />
          ))}
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}

function EntityNode({ node, selectedEntityId, selectedFromScene, onSelect, depth }: {
  node: RobotEntityNode
  selectedEntityId: string | null
  selectedFromScene: boolean
  onSelect: (node: RobotEntityNode) => void
  depth: number
}) {
  const hasChildren = Boolean(node.children && node.children.length > 0)
  if (hasChildren) {
    return (
      <EntityGroup
        node={node}
        selectedEntityId={selectedEntityId}
        selectedFromScene={selectedFromScene}
        onSelect={onSelect}
        depth={depth}
      />
    )
  }
  return (
    <EntityLeaf
      node={node}
      selectedEntityId={selectedEntityId}
      selectedFromScene={selectedFromScene}
      onSelect={onSelect}
      depth={depth}
    />
  )
}

export function RobotEntityManagerPanel({ nodes, selectedEntityId, selectedFromScene, onSelect }: RobotEntityManagerPanelProps) {
  return (
    <div className="space-y-1">
      {nodes.map(node => (
        <EntityNode
          key={node.id}
          node={node}
          selectedEntityId={selectedEntityId}
          selectedFromScene={selectedFromScene}
          onSelect={onSelect}
          depth={0}
        />
      ))}
    </div>
  )
}

const addOptions: Array<{
  label: string
  kind: RobotEntityKind
  subtype?: string
  defaultName: string
  description: string
}> = [
  {
    label: 'Part',
    kind: 'part',
    defaultName: 'New Part',
    description: 'Physical piece or attachment',
  },
  {
    label: 'Motion Input',
    kind: 'motion-input',
    defaultName: 'New Input',
    description: 'Teleop or control source',
  },
  {
    label: 'Sensor',
    kind: 'sensor',
    subtype: 'camera',
    defaultName: 'New Sensor',
    description: 'Camera or telemetry feed',
  },
]

export function RobotEntityAddMenu() {
  const addRobotEntity = useRobotStore(state => state.addRobotEntity)

  const handleAdd = (option: typeof addOptions[number]) => {
    const label = option.label.toLowerCase()
    const name = window.prompt(`Name this ${label}:`, option.defaultName)
    if (!name)
      return
    addRobotEntity(option.kind, name, option.subtype)
  }

  return (
    <Menu.Root>
      <Menu.Trigger
        className={cn(
          'flex items-center gap-2 rounded-full border border-neutral-200/70 bg-neutral-50/90 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-600',
          'shadow-xl backdrop-blur-md transition hover:border-amber-400/60 hover:text-amber-600',
          'dark:border-neutral-800/70 dark:bg-neutral-900/85 dark:text-neutral-300 dark:hover:text-amber-300',
        )}
      >
        <div className="i-ph:plus-bold text-base" aria-hidden />
        Add
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="top" sideOffset={12} align="center">
          <Menu.Popup className="w-56 rounded-xl border border-neutral-200/70 bg-neutral-50/95 p-2 text-neutral-900 shadow-2xl backdrop-blur-md outline-none dark:border-neutral-800/70 dark:bg-neutral-950/95 dark:text-neutral-50">
            <div className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-neutral-400">
              Add to environment
            </div>
            <div className="space-y-1">
              {addOptions.map(option => (
                <Menu.Item
                  key={option.label}
                  onClick={() => handleAdd(option)}
                  className={cn(
                    'flex w-full cursor-default items-center justify-between gap-3 rounded-lg px-3 py-2 text-xs outline-none transition',
                    'text-neutral-700 data-[highlighted]:bg-amber-400/10 data-[highlighted]:text-amber-700',
                    'dark:text-neutral-200 dark:data-[highlighted]:bg-amber-400/15 dark:data-[highlighted]:text-amber-200',
                  )}
                >
                  <div>
                    <div className="text-sm font-semibold">{option.label}</div>
                    <div className="text-[10px] text-neutral-400 dark:text-neutral-500">{option.description}</div>
                  </div>
                  <span className="i-ph:arrow-up-right text-sm text-neutral-400" aria-hidden />
                </Menu.Item>
              ))}
            </div>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
