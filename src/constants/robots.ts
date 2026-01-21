export interface RobotListItem {
  id: string
  name: string
  status: 'online' | 'offline'
}

export const ROBOT_LIST: RobotListItem[] = [
  {
    id: 'so-arm101',
    name: 'SO-ARM101',
    status: 'online',
  },
]
