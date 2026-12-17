import State from './state.js';
import WS from './ws.js';
import UI from './ui.js';

const Chat = {
  params: null,

  init() {
    const urlParams = new URLSearchParams(window.location.search);
    this.params = {
      roomId: urlParams.get('room'),
      nick: urlParams.get('nick') || State.nick
    };

    if (!this.params.roomId) {
      alert('No room specified!');
      window.location.href = '/';
      return;
    }

    if (this.params.nick) {
      State.nick = this.params.nick;
      localStorage.setItem('webchat_nick', State.nick);
    }

    this.setupUI();
    this.connectWS();
  },

  setupUI() {
    document.getElementById('room-title').textContent = `Room: ${this.params.roomId}`;
    document.getElementById('leave-btn').addEventListener('click', () => window.close());
    document.getElementById('send-btn').addEventListener('click', () => this.sendMessage());
    document.getElementById('message-input').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.sendMessage();
    });
  },

  connectWS() {
    // Use the same host as current page, but connect to /ws
    const wsUrl = `ws://${window.location.host}/ws`;
    
    WS.connect(wsUrl, {
      onopen: () => {
        // Join the room
        WS.send({
          type: 'join',
          room: this.params.roomId,
          from: this.params.nick
        });
      },
      onmessage: (data) => {
        this.handleMessage(data);
      },
      onclose: () => {
        alert('Connection lost. Please reload.');
      }
    });
  },

  handleMessage(data) {
    if (data.type === 'msg' || data.type === 'system') {
      UI.appendMessage(data);
    }
  },

  sendMessage() {
    const input = document.getElementById('message-input');
    const text = input.value.trim();
    if (!text) return;

    WS.send({
      type: 'msg',
      room: this.params.roomId,
      from: this.params.nick,
      text: text
    });

    input.value = '';
  }
};

document.addEventListener('DOMContentLoaded', () => Chat.init());
