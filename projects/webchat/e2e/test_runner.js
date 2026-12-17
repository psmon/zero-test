import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = path.join(__dirname, '..');

// Configuration
const PORT = 3001;
const TEST_ROOM = 'e2e-test-room';
const USER1_NICK = 'User1';
const USER2_NICK = 'User2';

async function runE2ETest() {
  console.log('--- Starting E2E Test ---');
  console.log(`Target Port: ${PORT}`);

  // 1. Start the server
  const serverProcess = spawn('node', ['server.js'], {
    cwd: PROJECT_DIR,
    env: { ...process.env, PORT: PORT.toString() },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const serverLogFile = path.join(PROJECT_DIR, 'server_e2e.log');
  const logStream = fs.createWriteStream(serverLogFile);
  serverProcess.stdout.pipe(logStream);
  serverProcess.stderr.pipe(logStream);

  try {
    // Wait for server to be ready
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Check if server is listening
    const checkUrl = `http://localhost:${PORT}/`;
    try {
      const res = await fetch(checkUrl);
      if (res.status !== 200) throw new Error(`Server returned status ${res.status}`);
      console.log('✅ Step 1: Server is up and running.');
    } catch (err) {
      throw new Error(`Failed to reach server: ${err.message}`);
    }

    console.log('Starting client simulation...');
    const clientScriptPath = path.join(PROJECT_DIR, 'e2e/client_test.js');
    writeFileSync(clientScriptPath, `
import WebSocket from 'ws';

const TEST_ROOM = '${TEST_ROOM}';
const USER1_NICK = '${USER1_NICK}';
const USER2_NICK = '${USER2_NICK}';
const WS_URL = 'ws://localhost:${PORT}/';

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
`);

    const testProcess = spawn('node', ['e2e/client_test.js'], {
      cwd: PROJECT_DIR,
      env: { ...process.env, NODE_PATH: path.join(PROJECT_DIR, 'node_modules') }
    });

    const testOutput = [];
    testProcess.stdout.on('data', (data) => testOutput.push(data.toString()));
    testProcess.stderr.on('data', (data) => testOutput.push(data.toString()));

    const exitCode = await new Promise(resolve => testProcess.on('close', resolve));

    if (exitCode === 0) {
      console.log('✅ E2E Test Result: PASS');
    } else {
      console.log('❌ E2E Test Result: FAIL');
    }

  } catch (err) {
    console.error('❌ E2E Test Error:', err.message);
  } finally {
    console.log('Cleaning up...');
    serverProcess.kill();
  }
}

runE2ETest();
