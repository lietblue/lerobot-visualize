# SO-ARM101 WebSocket Protocol

WebSocket communication protocol for SO-ARM101 robotic arm control.

Default server: `ws://localhost:8080`

## Message Format

All messages are JSON objects with a `type` field indicating the message type.

---

## Client Requests

### list_motors
Query the number and information of available motors.

```json
{
  "type": "list_motors"
}
```

### get_positions
Request current positions of all joints (one-time).

```json
{
  "type": "get_positions"
}
```

### set_position
Set target position for a single motor.

```json
{
  "type": "set_position",
  "motor_id": 1,
  "position": 0.5,
  "speed": 1.0
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| motor_id | number (1-6) | Yes | Motor ID |
| position | number | Yes | Target position in radians |
| speed | number | No | Movement speed (default: 1.0) |

### set_all_positions
Set target positions for all joints simultaneously.

```json
{
  "type": "set_all_positions",
  "positions": {
    "shoulder_pan": 0.0,
    "shoulder_lift": 0.5,
    "elbow_flex": -0.3,
    "wrist_flex": 0.2,
    "wrist_roll": 0.0,
    "gripper": 1.0
  },
  "speed": 1.0
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| positions | object | Yes | Joint name to position mapping |
| speed | number | No | Movement speed (default: 1.0) |

### subscribe
Subscribe to real-time position updates.

```json
{
  "type": "subscribe",
  "interval": 50
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| interval | number | No | Update interval in ms (default: 50) |

### unsubscribe
Stop receiving real-time position updates.

```json
{
  "type": "unsubscribe"
}
```

### freeup
Disable motor torque to allow manual movement.

```json
{
  "type": "freeup",
  "motor_id": 1
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| motor_id | number (1-6) | No | Specific motor ID, or omit for all motors |

### lock
Enable motor torque for servo control.

```json
{
  "type": "lock",
  "motor_id": 1
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| motor_id | number (1-6) | No | Specific motor ID, or omit for all motors |

---

## Server Responses

### motors_list
Response to `list_motors` request.

```json
{
  "type": "motors_list",
  "count": 6,
  "motors": [
    { "id": 1, "name": "Motor 1", "joint": "shoulder_pan", "torqueEnabled": true },
    { "id": 2, "name": "Motor 2", "joint": "shoulder_lift", "torqueEnabled": true },
    { "id": 3, "name": "Motor 3", "joint": "elbow_flex", "torqueEnabled": true },
    { "id": 4, "name": "Motor 4", "joint": "wrist_flex", "torqueEnabled": true },
    { "id": 5, "name": "Motor 5", "joint": "wrist_roll", "torqueEnabled": true },
    { "id": 6, "name": "Motor 6", "joint": "gripper", "torqueEnabled": true }
  ]
}
```

### positions
Real-time position data (sent periodically when subscribed, or as response to `get_positions`).

```json
{
  "type": "positions",
  "timestamp": 1705123456789,
  "joints": {
    "shoulder_pan": {
      "position": 0.523,
      "velocity": 0.0,
      "load": 12.5,
      "torqueEnabled": true
    },
    "shoulder_lift": {
      "position": 0.0,
      "velocity": 0.1,
      "load": 8.2,
      "torqueEnabled": true
    },
    "elbow_flex": {
      "position": -0.3,
      "velocity": 0.0,
      "load": 5.0,
      "torqueEnabled": true
    },
    "wrist_flex": {
      "position": 0.2,
      "velocity": 0.0,
      "load": 3.1,
      "torqueEnabled": true
    },
    "wrist_roll": {
      "position": 0.0,
      "velocity": 0.0,
      "load": 2.0,
      "torqueEnabled": true
    },
    "gripper": {
      "position": 1.0,
      "velocity": 0.0,
      "load": 15.0,
      "torqueEnabled": true
    }
  }
}
```

| Field | Type | Description |
|-------|------|-------------|
| timestamp | number | Unix timestamp in milliseconds |
| joints | object | Joint states keyed by joint name |
| joints[].position | number | Current position in radians |
| joints[].velocity | number | Current velocity in rad/s |
| joints[].load | number | Current load percentage |
| joints[].torqueEnabled | boolean | Whether torque is enabled (locked) |

### torque_status
Response to `freeup` or `lock` request.

```json
{
  "type": "torque_status",
  "enabled": false,
  "motors": [1, 2, 3, 4, 5, 6]
}
```

| Field | Type | Description |
|-------|------|-------------|
| enabled | boolean | Torque state (true=locked, false=free) |
| motors | number[] | Affected motor IDs |

### ack
Acknowledgment of successful request.

```json
{
  "type": "ack",
  "request_type": "set_position",
  "success": true
}
```

### error
Error response.

```json
{
  "type": "error",
  "code": 2002,
  "message": "Position out of joint limits"
}
```

#### Error Codes

| Code | Description |
|------|-------------|
| 1001 | Unknown message type |
| 1002 | Invalid JSON message |
| 1003 | Missing required field |
| 2001 | Invalid motor ID |
| 2002 | Position out of joint limits |
| 2003 | Motor torque disabled (cannot set position) |

---

## Joint Configuration

| Motor ID | Joint Name | Display Name | Lower Limit (rad) | Upper Limit (rad) |
|----------|------------|--------------|-------------------|-------------------|
| 1 | shoulder_pan | Shoulder Pan | -1.91986 | 1.91986 |
| 2 | shoulder_lift | Shoulder Lift | -1.74533 | 1.74533 |
| 3 | elbow_flex | Elbow Flex | -1.69 | 1.69 |
| 4 | wrist_flex | Wrist Flex | -1.65806 | 1.65806 |
| 5 | wrist_roll | Wrist Roll | -2.74385 | 2.84121 |
| 6 | gripper | Gripper | -0.174533 | 1.74533 |

---

## Connection Flow

1. Client connects to WebSocket server
2. Client sends `list_motors` to get motor info
3. Client sends `subscribe` to receive real-time updates
4. Server sends `positions` messages at configured interval
5. Client sends `set_position` or `set_all_positions` to control robot
6. Client sends `freeup` to release motors for manual calibration
7. Client sends `lock` to re-enable motor control
8. Client sends `unsubscribe` before disconnect

---

## TypeScript Types

```typescript
// Joint names
type JointName
  = | 'shoulder_pan'
    | 'shoulder_lift'
    | 'elbow_flex'
    | 'wrist_flex'
    | 'wrist_roll'
    | 'gripper'

// Motor IDs
type MotorId = 1 | 2 | 3 | 4 | 5 | 6

// Joint state
interface JointState {
  position: number
  velocity: number
  load: number
  torqueEnabled?: boolean
}

// All joints state
type JointsState = Record<JointName, JointState>

// Target positions
type TargetPositions = Record<JointName, number>
```
