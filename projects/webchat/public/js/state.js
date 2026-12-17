const State = {
  nick: localStorage.getItem('webchat_nick') || '',
  roomId: null,
  roomTitle: '',
  messages: [],
  ws: null,
  connected: false
};

export default State;
