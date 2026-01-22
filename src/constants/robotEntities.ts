import type { RobotEntityNode } from '@/types/robot'

export const DEFAULT_ROBOT_ID = 'so-arm101'
export const DEFAULT_ARM_ENTITY_ID = 'arm-primary'

export const ROBOT_ENTITY_TREE: RobotEntityNode[] = [
  {
    id: DEFAULT_ROBOT_ID,
    name: 'SO-ARM101',
    kind: 'robot',
    robotId: DEFAULT_ROBOT_ID,
    children: [
      {
        id: 'parts',
        name: 'Parts',
        kind: 'group',
        robotId: DEFAULT_ROBOT_ID,
        children: [
          {
            id: DEFAULT_ARM_ENTITY_ID,
            name: 'Arm A',
            kind: 'part',
            subtype: 'arm',
            robotId: DEFAULT_ROBOT_ID,
          },
          {
            id: 'body-core',
            name: 'Body Core',
            kind: 'part',
            subtype: 'body',
            robotId: DEFAULT_ROBOT_ID,
          },
        ],
      },
      {
        id: 'motion-inputs',
        name: 'Motion Input',
        kind: 'group',
        robotId: DEFAULT_ROBOT_ID,
        children: [
          {
            id: 'teleop-console',
            name: 'Teleop Console',
            kind: 'motion-input',
            subtype: 'teleop',
            robotId: DEFAULT_ROBOT_ID,
          },
          {
            id: 'joycon-motion',
            name: 'Joy-Con Motion',
            kind: 'motion-input',
            subtype: 'joycon',
            robotId: DEFAULT_ROBOT_ID,
          },
          {
            id: 'intervention-loop',
            name: 'Intervention Loop',
            kind: 'motion-input',
            subtype: 'intervention',
            robotId: DEFAULT_ROBOT_ID,
          },
        ],
      },
      {
        id: 'sensors',
        name: 'Sensors',
        kind: 'group',
        robotId: DEFAULT_ROBOT_ID,
        children: [
          {
            id: 'visual-sensors',
            name: 'Visual Sensors',
            kind: 'group',
            robotId: DEFAULT_ROBOT_ID,
            children: [
              {
                id: 'camera-wrist',
                name: 'Wrist Cam',
                kind: 'sensor',
                subtype: 'camera',
                robotId: DEFAULT_ROBOT_ID,
              },
              {
                id: 'camera-overhead',
                name: 'Overhead Cam',
                kind: 'sensor',
                subtype: 'camera',
                robotId: DEFAULT_ROBOT_ID,
              },
            ],
          },
        ],
      },
    ],
  },
]

export function findEntityById(tree: RobotEntityNode[], id: string): RobotEntityNode | undefined {
  for (const node of tree) {
    if (node.id === id)
      return node
    if (node.children) {
      const match = findEntityById(node.children, id)
      if (match)
        return match
    }
  }
  return undefined
}
