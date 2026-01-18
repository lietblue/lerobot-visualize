import { WebSocketServer } from 'ws';
import RobotSimulator from './robotSimulator.js';

const PORT = process.env.PORT || 8080;

// Create WebSocket server
const wss = new WebSocketServer({ port: PORT });

// Create robot simulator instance
const robot = new RobotSimulator();

// Track subscribed clients
const subscribers = new Map();

console.log(`SO-ARM101 WebSocket Server started on port ${PORT}`);

wss.on('connection', (ws) => {
  console.log('Client connected');

  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data.toString());
      handleMessage(ws, message);
    } catch (error) {
      sendError(ws, 1002, 'Invalid JSON message');
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
    // Clean up subscription
    if (subscribers.has(ws)) {
      clearInterval(subscribers.get(ws));
      subscribers.delete(ws);
    }
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

function handleMessage(ws, message) {
  console.log('Received:', message.type);

  switch (message.type) {
    case 'list_motors':
      handleListMotors(ws);
      break;

    case 'get_positions':
      handleGetPositions(ws);
      break;

    case 'set_position':
      handleSetPosition(ws, message);
      break;

    case 'set_all_positions':
      handleSetAllPositions(ws, message);
      break;

    case 'subscribe':
      handleSubscribe(ws, message);
      break;

    case 'unsubscribe':
      handleUnsubscribe(ws);
      break;

    case 'freeup':
      handleFreeup(ws, message);
      break;

    case 'lock':
      handleLock(ws, message);
      break;

    default:
      sendError(ws, 1001, `Unknown message type: ${message.type}`);
  }
}

function handleListMotors(ws) {
  const motors = robot.getMotorsList();
  send(ws, {
    type: 'motors_list',
    count: motors.length,
    motors: motors,
  });
}

function handleGetPositions(ws) {
  send(ws, {
    type: 'positions',
    timestamp: Date.now(),
    joints: robot.getJointsState(),
  });
}

function handleSetPosition(ws, message) {
  const { motor_id, position, speed } = message;

  if (motor_id === undefined || position === undefined) {
    sendError(ws, 1003, 'Missing required field: motor_id or position');
    return;
  }

  const result = robot.setMotorPosition(motor_id, position, speed || 1.0);

  if (result.success) {
    send(ws, {
      type: 'ack',
      request_type: 'set_position',
      success: true,
    });
  } else {
    sendError(ws, 2002, result.error);
  }
}

function handleSetAllPositions(ws, message) {
  const { positions, speed } = message;

  if (!positions) {
    sendError(ws, 1003, 'Missing required field: positions');
    return;
  }

  const result = robot.setAllPositions(positions, speed || 1.0);

  if (result.success) {
    send(ws, {
      type: 'ack',
      request_type: 'set_all_positions',
      success: true,
    });
  } else {
    sendError(ws, 2002, result.error);
  }
}

function handleSubscribe(ws, message) {
  const interval = message.interval || 50;

  // Clear existing subscription if any
  if (subscribers.has(ws)) {
    clearInterval(subscribers.get(ws));
  }

  // Set up new subscription
  const intervalId = setInterval(() => {
    if (ws.readyState === ws.OPEN) {
      send(ws, {
        type: 'positions',
        timestamp: Date.now(),
        joints: robot.getJointsState(),
      });
    }
  }, interval);

  subscribers.set(ws, intervalId);

  send(ws, {
    type: 'ack',
    request_type: 'subscribe',
    success: true,
  });

  console.log(`Client subscribed with ${interval}ms interval`);
}

function handleUnsubscribe(ws) {
  if (subscribers.has(ws)) {
    clearInterval(subscribers.get(ws));
    subscribers.delete(ws);
    console.log('Client unsubscribed');
  }

  send(ws, {
    type: 'ack',
    request_type: 'unsubscribe',
    success: true,
  });
}

function handleFreeup(ws, message) {
  const { motor_id } = message;

  robot.setTorqueEnabled(false, motor_id);

  console.log(`Freeup: ${motor_id ? `motor ${motor_id}` : 'all motors'}`);

  send(ws, {
    type: 'torque_status',
    enabled: false,
    motors: motor_id ? [motor_id] : [1, 2, 3, 4, 5, 6],
  });
}

function handleLock(ws, message) {
  const { motor_id } = message;

  robot.setTorqueEnabled(true, motor_id);

  console.log(`Lock: ${motor_id ? `motor ${motor_id}` : 'all motors'}`);

  send(ws, {
    type: 'torque_status',
    enabled: true,
    motors: motor_id ? [motor_id] : [1, 2, 3, 4, 5, 6],
  });
}

function send(ws, message) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(message));
  }
}

function sendError(ws, code, message) {
  send(ws, {
    type: 'error',
    code: code,
    message: message,
  });
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  robot.stopUpdateLoop();
  wss.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
