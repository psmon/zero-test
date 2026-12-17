// Independent browser e2e for projects/webchat: lobby → nickname → create room → popup chat window →
// second user → message both ways. Exit code = number of failed steps.
// usage: node e2e/browser_test.cjs   (run from projects/webchat)
const { spawn } = require('child_process');
const path = require('path');
const { chromium } = require(path.join(process.env.APPDATA, 'npm/node_modules/@playwright/cli/node_modules/playwright'));

const dir = process.argv[2] || path.resolve(__dirname, '..');
const port = process.argv[3] || '3017';
const base = `http://localhost:${port}`;
const results = [];
const step = (name, ok, detail = '') => { results.push({ name, ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); };

(async () => {
  const server = spawn('node', ['server.js'], { cwd: dir, env: { ...process.env, PORT: port }, stdio: ['ignore', 'pipe', 'pipe'] });
  let serverOut = '';
  server.stdout.on('data', d => serverOut += d); server.stderr.on('data', d => serverOut += d);
  for (let i = 0; i < 50 && !/listening/i.test(serverOut); i++) await new Promise(r => setTimeout(r, 100));
  step('server starts', /listening/i.test(serverOut), serverOut.split('\n')[0]);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const errors = [];
  context.on('page', p => { p.on('pageerror', e => errors.push(`${p.url()}: ${e.message}`)); p.on('console', m => m.type() === 'error' && errors.push(`${p.url()}: console ${m.text()}`)); });
  try {
    const lobby = await context.newPage();
    lobby.on('pageerror', e => errors.push(`lobby: ${e.message}`));
    await lobby.goto(base + '/');
    step('lobby page loads', (await lobby.title()).length > 0, await lobby.title());

    await lobby.fill('#nickname-input', 'Alice');
    await lobby.click('#save-nickname-btn');
    const lobbyShown = await lobby.locator('#lobby-section').isVisible().catch(() => false);
    step('nickname saved → lobby shown', lobbyShown);

    let popup = null;
    if (lobbyShown) {
      await lobby.fill('#new-room-name', 'general');
      [popup] = await Promise.all([
        context.waitForEvent('page', { timeout: 5000 }).catch(() => null),
        lobby.click('#create-room-btn'),
      ]);
    }
    step('create room opens a popup chat window', !!popup, popup ? popup.url() : 'no new window');

    if (popup) {
      await popup.waitForLoadState();
      const second = await context.newPage();
      await second.goto(popup.url().replace(/nick=[^&]*/, 'nick=Bob').replace(/^(?!.*nick=)(.*)$/, '$1&nick=Bob'));
      await popup.waitForTimeout(1000);
      await popup.fill('#message-input', 'hello from Alice');
      await popup.click('#send-btn');
      const got = await second.locator('#messages').getByText('hello from Alice').count().then(n => n > 0, () => false)
        || await second.waitForFunction(() => document.querySelector('#messages')?.textContent.includes('hello from Alice'), null, { timeout: 4000 }).then(() => true, () => false);
      step('message from window 1 appears in window 2', got);
      await second.fill('#message-input', 'hi Alice, Bob here');
      await second.click('#send-btn');
      const back = await popup.waitForFunction(() => document.querySelector('#messages')?.textContent.includes('Bob here'), null, { timeout: 4000 }).then(() => true, () => false);
      step('reply from window 2 appears in window 1', back);
    }
  } catch (e) {
    step('browser run', false, e.message.split('\n')[0]);
  } finally {
    step('no page errors', errors.length === 0, errors.slice(0, 4).join(' | '));
    await browser.close();
    server.kill();
  }
  const failed = results.filter(r => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} passed`);
  process.exit(failed);
})();
