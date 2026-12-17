export class RoomManager {
  constructor() {
    this.rooms = new Map();
  }

  getOrCreateRoom(roomId, type = 'room') {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, {
        id: roomId,
        type: type,
        members: new Set(),
        history: []
      });
    }
    return this.rooms.get(roomId);
  }

  removeMemberFromAllRooms(userId) {
    for (const room of this.rooms.values()) {
      room.members.forEach(member => {
        if (member.userId === userId) {
          room.members.delete(member);
        }
      });
      if (room.members.size === 0) {
        this.rooms.delete(room.id);
      }
    }
  }

  getRoom(roomId) {
    return this.rooms.get(roomId);
  }
}
