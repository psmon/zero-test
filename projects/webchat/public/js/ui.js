const UI = {
  escape: (str) => {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  appendMessage: (msg) => {
    const messagesArea = document.getElementById('messages');
    if (!messagesArea) return;

    const msgDiv = document.createElement('div');
    msgDiv.className = `msg ${msg.type || 'other'}`;
    
    const fromSpan = msg.from ? `<strong>${UI.escape(msg.from)}:</strong> ` : '';
    const textSpan = UI.escape(msg.text || '');
    
    msgDiv.innerHTML = `${fromSpan}${textSpan}`;
    messagesArea.appendChild(msgDiv);

    // Auto-scroll to bottom
    messagesArea.scrollTop = messagesArea.scrollHeight;
  },

  setConnected: (isConnected) => {
    const statusIndicator = document.getElementById('connection-status');
    if (statusIndicator) {
      statusIndicator.textContent = isConnected ? 'Connected' : 'Disconnected';
      statusIndicator.className = isConnected ? 'status-connected' : 'status-disconnected';
    }
  },

  renderRooms: (rooms) => {
    const ul = document.getElementById('rooms-ul');
    if (!ul) return;
    ul.innerHTML = '';
    rooms.forEach(room => {
      const li = document.createElement('li');
      li.innerHTML = `<span>${UI.escape(room.id)}</span> <button class="join-btn" data-room="${room.id}">Join</button>`;
      ul.appendChild(li);
    });
  }
};

export default UI;
