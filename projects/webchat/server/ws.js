// Since we don't have uuid in package.json, use a simple generator.
const generateId = () => Math.random().toString(36).substring(2, 15);

export function handleWsConnection(ws, rooms, wss) {
  ws.userId = generateId();
  ws.currentRoomId = null;
  ws.userName = '';

  console.log(`[WS] New connection: ${ws.userId}`);

  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data);
      console.log(`[WS] Received: ${JSON.stringify(message)}`);

      switch (message.type) {
        case 'join': {
          const { room: roomId, from: userName } = message;
          ws.currentRoomId = roomId;
          ws.userName = userName || ws.userId;

          const room = rooms.getOrCreateRoom(roomId, 'room');
          room.members.add(ws);

          const systemMsg = {
            type: 'system',
            room: roomId,
            from: 'System',
            text: `${ws.userName} joined the room.`
          };
          broadcastToRoom(rooms, roomId, systemMsg, wss);
          break;
        }

        case 'msg': {
          const { room: roomId, from: userName, text } = message;
          if (ws.currentRoomId !== roomId) {
            console.warn(`[WS] User ${ws.userId} tried to send message to wrong room: ${roomId}`);
            return;
          }

          const outgoingMsg = {
            type: 'msg',
            room: roomId,
            from: userName || ws.userName,
            text: text,
            ts: Date.now(),
            id: generateId()
          };

          broadcastToRoom(rooms, roomId, outgoingMsg, wss);
          break;
        }

        default:
          console.warn(`[WS] Unknown message type: ${message.type}`);
      }
    } catch (err) {
      console.error('[WS] Error processing message:', err);
    }
  });

  ws.on('close', () => {
    console.log(`[WS] Connection closed: ${ws.userId}`);
    if (ws.currentRoomId) {
      const room = rooms.getOrCreateRoom(ws.currentRoomId); // Ensure we have access to the room object
      if (room) {
        room.members.delete(ws);
        // If room is empty, we might want to clean it up in RoomManager
        // But for now, let's just handle the leave message.
        if (room.members.size > 0) {
          const leaveMsg = {
            type: 'system',
            room: ws.currentRoomId,
            from: 'System',
            text: `${ws.userName} left the room.`
          };
          broadcastToRoom(rooms, ws.currentRoomId, leaveMsg, wss);
        }
      }
    }
  });

  ws.on('error', (err) => {
    console.error(`[WS] Socket error (${ws.userId}):`, err);
  });
}

function broadcastToRoom(rooms, roomId, message, wss) {
  const room = rooms.getOrCreateRoom(roomId); // Use getOrCreate to safely get the room object
  if (!room) return;

  const payload = JSON.stringify(message);
  for (const member of room.members) {
    if (member.readyState === 1) { // WebSocket.OPEN
      member.send(payload);
    }
  }
}
