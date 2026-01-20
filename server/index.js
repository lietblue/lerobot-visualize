import { WebSocketServer } from 'ws';
import RobotSimulator from './robotSimulator.js';

const PORT = process.env.PORT || 8080;

// Create WebSocket server
const wss = new WebSocketServer({ port: PORT });

// Create robot simulator instance
const robot = new RobotSimulator();

// Track all connected clients for telemetry broadcast
const clients = new Set();

// Telemetry broadcast interval (100ms = 10Hz)
const TELEMETRY_INTERVAL = 100;
let telemetryInterval = null;

console.log(`SO-ARM101 WebSocket Server (Rust Protocol) started on port ${PORT}`);

// Start telemetry broadcast
function startTelemetryBroadcast() {
  if (telemetryInterval) return;

  telemetryInterval = setInterval(() => {
    if (clients.size === 0) return;

    const telemetry = robot.getTelemetry();
    const message = JSON.stringify({
      type: 'telemetry:servos',
      data: telemetry,
    });

    clients.forEach((ws) => {
      if (ws.readyState === ws.OPEN) {
        ws.send(message);
      }
    });
  }, TELEMETRY_INTERVAL);

  console.log(`Telemetry broadcast started (${TELEMETRY_INTERVAL}ms interval)`);
}

// Stop telemetry broadcast when no clients
function stopTelemetryBroadcast() {
  if (telemetryInterval && clients.size === 0) {
    clearInterval(telemetryInterval);
    telemetryInterval = null;
    console.log('Telemetry broadcast stopped (no clients)');
  }
}

wss.on('connection', (ws) => {
  console.log('Client connected');
  clients.add(ws);

  // Start telemetry broadcast when first client connects
  startTelemetryBroadcast();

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
    clients.delete(ws);
    stopTelemetryBroadcast();
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

function handleMessage(ws, message) {
  const { type, data } = message;
  console.log('Received:', type, data);

  switch (type) {
    case 'servo:move':
      handleServoMove(ws, data);
      break;

    case 'servo:torque:enable':
      handleServoTorqueEnable(ws, data);
      break;

    case 'servo:torque:disable':
      handleServoTorqueDisable(ws, data);
      break;

    case 'servos:torque:enable':
      handleServosTorqueEnable(ws, data);
      break;

    case 'servos:torque:disable':
      handleServosTorqueDisable(ws, data);
      break;

    default:
      sendError(ws, 1001, `Unknown message type: ${type}`);
  }
}

function handleServoMove(ws, data) {
  const { id, pos, delta, speed, clamp } = data;

  if (id === undefined) {
    sendError(ws, 1003, 'Missing required field: id');
    return;
  }

  const result = robot.setServoPosition(id, pos, delta, speed, clamp);

  send(ws, {
    type: 'servo:move:ack',
    data: {
      id,
      pos: result.pos,
      speed: result.speed,
      requested: pos ?? delta,
      clamped: result.clamped,
      clamp: result.clamp,
    },
  });
}

function handleServoTorqueEnable(ws, data) {
  const { id } = data;

  if (id === undefined) {
    sendError(ws, 1003, 'Missing required field: id');
    return;
  }

  robot.setTorqueEnabled(true, id);
  console.log(`Torque enabled for motor ${id}`);

  send(ws, {
    type: 'servo:torque:enable:ack',
    data: {
      id,
      enabled: true,
      ok: true,
    },
  });
}

function handleServoTorqueDisable(ws, data) {
  const { id } = data;

  if (id === undefined) {
    sendError(ws, 1003, 'Missing required field: id');
    return;
  }

  robot.setTorqueEnabled(false, id);
  console.log(`Torque disabled for motor ${id}`);

  send(ws, {
    type: 'servo:torque:disable:ack',
    data: {
      id,
      enabled: false,
      ok: true,
    },
  });
}

function handleServosTorqueEnable(ws, data) {
  const { ids } = data;

  if (!ids || !Array.isArray(ids)) {
    sendError(ws, 1003, 'Missing required field: ids');
    return;
  }

  ids.forEach((id) => robot.setTorqueEnabled(true, id));
  console.log(`Torque enabled for motors: ${ids.join(', ')}`);

  send(ws, {
    type: 'servos:torque:enable:ack',
    data: {
      ids,
      enabled: true,
      ok: true,
    },
  });
}

function handleServosTorqueDisable(ws, data) {
  const { ids } = data;

  if (!ids || !Array.isArray(ids)) {
    sendError(ws, 1003, 'Missing required field: ids');
    return;
  }

  ids.forEach((id) => robot.setTorqueEnabled(false, id));
  console.log(`Torque disabled for motors: ${ids.join(', ')}`);

  send(ws, {
    type: 'servos:torque:disable:ack',
    data: {
      ids,
      enabled: false,
      ok: true,
    },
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
    data: {
      code,
      message,
    },
  });
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  if (telemetryInterval) {
    clearInterval(telemetryInterval);
  }
  robot.stopUpdateLoop();
  wss.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
