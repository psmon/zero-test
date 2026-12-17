import State from './state.js';
import UI from './ui.js';

const App = {
  init() {
    // Check if we are in lobby (index.html) or chat (chat.html)
    const path = window.location.pathname;
    if (path.endsWith('index.html') || path === '/') {
      this.initLobby();
    } else if (path.endsWith('chat.html')) {
      this.initChat();
    }
  },

  initLobby() {
    const nickInput = document.getElementById('nickname-input');
    const saveBtn = document.getElementById('save-nickname-btn');
    const createBtn = document.getElementById('create-room-btn');
    const roomInput = document.getElementById('new-room-name');

    if (State.nick) {
      this.showLobby(State.nick);
    }

    saveBtn.addEventListener('click', () => {
      const newNick = nickInput.value.trim();
      if (newNick) {
        State.nick = newNick;
        localStorage.setItem('webchat_nick', newNick);
        this.showLobby(newNick);
      }
    });

    createBtn.addEventListener('click', () => {
      const roomName = roomInput.value.trim();
      if (roomName && State.nick) {
        const url = `/chat.html?room=${encodeURIComponent(roomName)}&nick=${encodeURIComponent(State.nick)}`;
        window.open(url, '_blank');
      }
    });
  },

  showLobby(nick) {
    document.getElementById('login-section').style.display = 'none';
    document.getElementById('lobby-section').style.display = 'block';
    document.getElementById('display-nickname').textContent = `Logged in as: ${UI.escape(nick)}`;
  },

  initChat() {
    // Chat logic will be in chat.js, but we need to ensure basic setup
  }
};

// Wait for DOM content to load
document.addEventListener('DOMContentLoaded', () => App.init());
