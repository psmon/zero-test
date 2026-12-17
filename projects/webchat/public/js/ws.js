const WS = {
  socket: null,
  reconnectAttempts: 0,
  maxReconnectDelay: 8000,
  handlers: {
    onopen: () => {},
    onmessage: (msg) => {},
    onclose: () => {},
    onerror: (err) => {}
  },

  connect(url, handlers = {}) {
    this.handlers = { ...this.handlers, ...handlers };
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`; // Note: server handles /ws upgrade
    // Actually, the design says use url passed in. Let's assume url is provided or derived.
    const targetUrl = url || wsUrl;

    this.socket = new WebSocket(targetUrl);

    this.socket.onopen = (event) => {
      console.log('WebSocket connected');
      this.reconnectAttempts = 0;
      if (this.handlers.onopen) this.handlers.onopen(event);
    };

    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (this.handlers.onmessage) this.handlers.onmessage(data);
      } catch (err) {
        console.error('Error parsing WebSocket message:', err);
      }
    };

    this.socket.onclose = (event) => {
      console.log('WebSocket closed');
      if (this.handlers.onclose) this.handlers.onclose(event);
      this._attemptReconnect(url, handlers);
    };

    this.socket.onerror = (error) => {
      console.error('WebSocket error:', error);
      if (this.handlers.onerror) this.handlers.onerror(error);
    };
  },

  send(data) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(data));
    } else {
      console.warn('WebSocket is not open. Cannot send message.');
    }
  },

  close() {
    if (this.socket) {
      // Remove handlers to prevent reconnection attempt on manual close
      const currentHandlers = this.handlers;
      this.handlers = { ...currentHandlers, onclose: () => {} };
      this.socket.close();
    }
  },

  _attemptReconnect(url, handlers) {
    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts - 1), this.maxReconnectDelay);
    console.log(`Attempting reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);
    setTimeout(() => {
      this.connect(url, handlers);
    }, delay);
  }
};

export default WS;
