
import WebSocket from 'ws';

const TEST_ROOM = 'e2e-test-room';
const USER1_NICK = 'User1';
const USER2_NICK = 'User2';
const WS_URL = 'ws://localhost:3001/';

async function run() {
  console.log('Connecting clients...');
  const ws1 = new WebSocket(WS_URL);
  const ws2 = new WebSocket(WS_URL);

  const results = { success: false, error: null };

  try {
    await new Promise((resolve, reject) => {
      ws1.on('error', (err) => console.error('WS1 Error:', err.message));
      ws2.on('error', (err) => console.error('WS2 Error:', err.message));

      ws1.on('open', () => {
        console.log('Client 1 connected');
        ws1.send(JSON.stringify({ type: 'join', room: TEST_ROOM, from: USER1_NICK }));
      });

      ws2.on('open', () => {
        console.log('Client 2 connected');
        ws2.send(JSON.stringify({ type: 'join', room: TEST_ROOM, from: USER2_NICK }));
      });

      ws2.on('message', (data) => {
        const msg = JSON.parse(data);
        console.log('Client 2 received:', msg);
        if (msg.type === 'msg' && msg.from === USER1_NICK) {
          console.log('✅ Client 2 received expected message from User1');
          results.success = true;
        }
      });

      // Wait for connections and joins (3 seconds)
      setTimeout(() => {
        if (!results.success) {
          console.log('Sending test message from User1...');
          ws1.send(JSON.stringify({ type: 'msg', room: TEST_ROOM, from: USER1_NICK, text: 'Hello User2!' }));
        }

        // Wait for the message to be processed (2 seconds)
        setTimeout(() => {
          if (results.success) {
            console.log('✅ Test successful');
            resolve();
          } else {
            reject(new Error('Failed to receive expected message'));
          }
        }, 2000);
      }, 3000);

      setTimeout(() => reject(new Error('Test timed out')), 10000);
    });

    console.log('✅ Step 2: Client-to-client messaging successful.');
  } catch (err) {
    results.error = err.message;
    console.error('❌ Step 2 Failed:', err.message);
  } finally {
    ws1.close();
    ws2.close();
  }

  process.exit(results.success ? 0 : 1);
}

run();
