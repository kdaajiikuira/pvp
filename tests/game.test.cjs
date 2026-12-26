const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function createGame(pageUrl = 'http://localhost:8000/', fetchOverride = null) {
  const elements = new Map();
  const handlers = {};
  const frames = [];
  const avatars = [];
  const errors = [];
  function element(id) {
    if (!elements.has(id)) {
      const listeners = {};
      const classes = new Set(id === 'resultScreen' ? ['hidden'] : []);
      elements.set(id, {
        value: '', textContent: '', disabled: false, style: {}, dataset: {}, attributes: {},
        listeners,
        classList: {
          add: (...names) => names.forEach(name => classes.add(name)),
          remove: (...names) => names.forEach(name => classes.delete(name)),
          contains: name => classes.has(name),
          toggle: (name, force) => {
            if (force === undefined ? !classes.has(name) : force) classes.add(name);
            else classes.delete(name);
          },
        },
        addEventListener: (type, callback) => { listeners[type] = callback; },
        click: () => listeners.click?.(),
        setAttribute(name, value) { this.attributes[name] = value; },
        getBoundingClientRect: () => ({ width: context.innerWidth, height: media.matches ? context.innerHeight / 2 : context.innerHeight }),
        setPointerCapture() {},
        querySelectorAll: selector => selector === '[data-input]'
          ? ['left', 'right', 'jump', 'skill', 'attack'].map(name => {
            const button = element('control-' + name);
            button.dataset.input = name;
            return button;
          })
          : [],
        getContext: () => new Proxy({}, {
          get: (_, property) => property === 'createLinearGradient'
            ? () => ({ addColorStop() {} })
            : () => {},
          set: () => true,
        }),
      });
    }
    return elements.get(id);
  }
  const documentHandlers = {};
  const document = {
    fullscreenEnabled: true, fullscreenElement: null,
    addEventListener: (type, callback) => { documentHandlers[type] = callback; },
    exitFullscreen: async () => { document.fullscreenElement = null; documentHandlers.fullscreenchange(); },
    querySelector: selector => element(selector.slice(1)),
    querySelectorAll: selector => selector === '.class-choice'
      ? ['knight', 'mage', 'sniper'].map(id => {
        const choice = element(id);
        choice.dataset.class = id;
        return choice;
      })
      : [],
  };
  class FakeWebSocket {
    static OPEN = 1;
    constructor(url) {
      this.url = String(url);
      this.readyState = 1;
      this.listeners = {};
      this.sent = [];
      sockets.push(this);
    }
    addEventListener(type, callback) { this.listeners[type] = callback; }
    send(message) { this.sent.push(JSON.parse(message)); }
    close() { this.readyState = 3; this.listeners.close?.(); }
    receive(message) { this.listeners.message?.({ data: JSON.stringify(message) }); }
  }
  const sockets = [];
  const requests = [];
  const context = {
    document, WebSocket: FakeWebSocket, URL, console: { ...console, error: (...args) => errors.push(args) }, location: new URL(pageUrl),
    fetch: async url => { requests.push(url); return fetchOverride ? fetchOverride(url) : { ok: true, json: async () => ({ code: 'ABCDEFGH' }) }; },
    addEventListener: (type, callback) => { handlers[type] = callback; },
    requestAnimationFrame: callback => frames.push(callback),
    performance: { now: () => 0 },
    devicePixelRatio: 1, innerWidth: 1200, innerHeight: 800,
    matchMedia: () => media,
  };
  const media = { matches: false, addEventListener() {} };
  element('app').requestFullscreen = async () => {
    document.fullscreenElement = element('app');
    documentHandlers.fullscreenchange();
  };
  const html = fs.readFileSync('index.html', 'utf8');
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1]
    .replace('  render();\n})();', '  globalThis.testGame={get player(){return player},get enemy(){return enemy},get online(){return online},get localInput(){return localInput}};\n  render();\n})();');
  vm.createContext(context);
  for (const path of [
    'game/config.js',
    'game/physics.js',
    'game/combat.js',
    'game/ai.js',
    'game/match.js',
    'game/engine.js',
    'online/client.js',
    'avatar/game.js',
    'controls.js',
  ]) {
    vm.runInContext(fs.readFileSync(path, 'utf8'), context, { filename: path });
  }
  const { createMotionTracker } = context.SkyboundAvatarGame;
  context.SkyboundAvatarGame = {
    create(host, kind, fighter) {
      const tracker = createMotionTracker(fighter);
      const avatar = { kind, observations: [] };
      avatars.push(avatar);
      return {
        observe(f, now) { avatar.observations.push(tracker(f, now).motion); },
        render(f, x, y, now) { tracker(f, now); },
      };
    },
  };
  vm.runInContext(script, context, { filename: 'index.html' });
  return { element, handlers, frames, sockets, requests, avatars, errors, document, media, context, state: context.testGame };
}

test('AI match runs and jumping twice is limited until landing', () => {
  const game = createGame();
  game.element('startBtn').click();
  game.frames.shift()(16);
  const key = type => game.handlers[type]({ key: 'w', preventDefault() {} });
  key('keydown'); key('keyup'); key('keydown'); key('keyup'); key('keydown');
  assert.equal(game.state.player.jumps, 2);
  const jumpMotions = game.avatars[0].observations.filter(motion => motion === 'jump' || motion === 'double-jump');
  assert.equal(jumpMotions[0], 'jump');
  assert.equal(jumpMotions.at(-1), 'double-jump');
  assert.equal(game.avatars[0].kind, 'knight');
  assert.equal(game.element('time').textContent, 60);
});

test('mouse left click attacks and right click uses skill', () => {
  const game = createGame();
  game.element('startBtn').click();
  const enemyHpBeforeAttack=game.state.enemy.hp;
  game.state.player.x = 500;
  game.state.enemy.x = 550;
  game.element('game').listeners.mousedown({ button: 0, preventDefault() {} });
  assert.equal(game.state.enemy.hp, enemyHpBeforeAttack-13);
  assert.equal(game.state.localInput.attack, true);
  game.handlers.mouseup({ button: 0 });
  assert.equal(game.state.localInput.attack, false);
  game.element('game').listeners.mousedown({ button: 2, preventDefault() {} });
  assert.equal(game.state.player.skillCd > 0, true);
  assert.equal(game.state.localInput.skill, true);
  game.handlers.mouseup({ button: 2 });
  assert.equal(game.state.localInput.skill, false);
  assert.equal(game.element('game').listeners.contextmenu({ preventDefault() {} }), undefined);
});

test('touch controls preserve simultaneous pointers and release input on rotation', () => {
  const game = createGame();
  game.element('startBtn').click();
  const left = game.element('control-left'), jump = game.element('control-jump');
  const pointer = id => ({ pointerId: id, preventDefault() {} });
  left.listeners.pointerdown(pointer(1));
  left.listeners.pointerdown(pointer(2));
  jump.listeners.pointerdown(pointer(3));
  assert.equal(game.state.localInput.left, true);
  assert.equal(game.state.localInput.jump, true);
  left.listeners.pointerup(pointer(1));
  assert.equal(game.state.localInput.left, true);
  jump.listeners.pointercancel(pointer(3));
  assert.equal(game.state.localInput.jump, false);
  jump.listeners.pointerdown(pointer(4));
  assert.equal(game.state.player.jumps, 2);
  game.media.matches = true;
  game.handlers.resize();
  assert.equal(game.state.localInput.left, false);
  assert.equal(left.classList.contains('pressed'), false);
});

test('touch gesture suppression is limited to an active match', () => {
  const game = createGame();
  let prevented = false;
  const gesture = { cancelable: true, preventDefault() { prevented = true; } };
  game.element('arena').listeners.touchmove(gesture);
  assert.equal(prevented, false);
  game.element('startBtn').click();
  game.element('arena').listeners.touchmove(gesture);
  assert.equal(prevented, true);
  prevented = false;
  game.element('app').listeners.gesturestart(gesture);
  assert.equal(prevented, true);
});

test('portrait rendering retains the original physics viewport height', () => {
  const game = createGame();
  game.media.matches = true;
  game.handlers.resize();
  game.element('startBtn').click();
  game.state.player.y = 750;
  game.frames.shift()(16);
  assert.equal(game.state.player.hp, game.state.player.maxHp);
  assert.equal(game.element('opponentDirection').hidden, false);
});

test('fullscreen button follows browser state and reports failures', async () => {
  const game = createGame();
  const button = game.element('fullscreenBtn');
  await button.click();
  assert.equal(button.textContent, '全画面を解除');
  assert.equal(button.attributes['aria-pressed'], 'true');
  await button.click();
  assert.equal(button.textContent, '全画面表示');
  game.element('app').requestFullscreen = async () => { throw new Error('denied'); };
  await button.click();
  assert.equal(game.element('fullscreenStatus').textContent, '全画面表示を切り替えられませんでした。');
  assert.equal(game.errors.length, 1);
});

test('online room restores input relay and reports peer disconnect', async () => {
  const game = createGame();
  game.element('createRoomBtn').click();
  await new Promise(resolve => setImmediate(resolve));
  const socket = game.sockets[0];
  assert.equal(game.requests[0], 'http://localhost:8787/api/rooms');
  assert.equal(socket.url, 'ws://localhost:8787/ws/ABCDEFGH');
  socket.receive({ type: 'welcome', playerIndex: 0 });
  assert.equal(socket.sent[0].type, 'ready');
  socket.receive({ type: 'game_start', classes: ['knight', 'mage'] });
  assert.deepEqual(game.avatars.map(avatar => avatar.kind), ['knight', 'mage']);
  assert.equal(game.element('pName').textContent, 'PLAYER 1');
  const key = type => game.handlers[type]({ key: 'w', preventDefault() {} });
  key('keydown'); key('keyup'); key('keydown');
  assert.deepEqual(socket.sent.filter(message => message.type === 'input').map(message => message.input.jump), [true, false, true]);
  socket.receive({ type: 'input', playerIndex: 1, input: { left: false, right: false, jump: true, attack: false, skill: false } });
  socket.receive({ type: 'input', playerIndex: 1, input: { left: false, right: false, jump: false, attack: false, skill: false } });
  socket.receive({ type: 'input', playerIndex: 1, input: { left: false, right: false, jump: true, attack: false, skill: false } });
  assert.equal(game.state.enemy.jumps, 2);
  assert.ok(game.avatars[1].observations.includes('double-jump'));
  socket.receive({ type: 'peer_left' });
  assert.equal(game.element('resultTitle').textContent, '接続が切れました');
});

test('online match waits for the server result', async () => {
  const game = createGame();
  game.element('createRoomBtn').click();
  await new Promise(resolve => setImmediate(resolve));
  const socket = game.sockets[0];
  socket.receive({ type: 'welcome', playerIndex: 0 });
  socket.receive({ type: 'game_start', classes: ['knight', 'mage'] });
  game.state.enemy.hp = 0;
  game.frames.shift()(16);
  assert.equal(socket.sent.at(-1).type, 'finish');
  assert.equal(game.element('resultScreen').classList.contains('hidden'), true);
  socket.receive({ type: 'game_over', winner: 1 });
  assert.equal(game.element('resultTitle').textContent, '敗北…');
});

test('published game joins by room code using the deployed Worker', () => {
  const game = createGame('https://skybound-duel.pages.dev/');
  game.element('roomCodeInput').value = 'abcdefgh';
  game.element('joinRoomBtn').click();
  assert.equal(game.sockets[0].url, 'wss://skybound-duel-online.pitagoramin-shizuoka.workers.dev/ws/ABCDEFGH');
});

test('published game creates rooms on the deployed Worker', async () => {
  const game = createGame('https://skybound-duel.pages.dev/');
  game.element('createRoomBtn').click();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(game.requests[0], 'https://skybound-duel-online.pitagoramin-shizuoka.workers.dev/api/rooms');
  assert.equal(game.element('roomCodeInput').value, 'ABCDEFGH');
});

test('random matchmaking moves from the queue to a private room', () => {
  const game = createGame('https://skybound-duel.pages.dev/');
  game.element('randomMatchBtn').click();

  const queueSocket = game.sockets[0];
  assert.equal(queueSocket.url, 'wss://skybound-duel-online.pitagoramin-shizuoka.workers.dev/ws/matchmaking');
  queueSocket.receive({ type: 'queue', waiting: 1 });
  assert.equal(game.element('onlineStatus').textContent, 'ランダム対戦相手を探しています…');

  queueSocket.receive({ type: 'matched', code: 'ABCDEFGH' });
  const roomSocket = game.sockets[1];
  assert.equal(roomSocket.url, 'wss://skybound-duel-online.pitagoramin-shizuoka.workers.dev/ws/ABCDEFGH');

  roomSocket.receive({ type: 'welcome', playerIndex: 0 });
  assert.equal(roomSocket.sent[0].type, 'ready');
  roomSocket.receive({ type: 'game_start', classes: ['knight', 'mage'] });
  assert.equal(game.element('pName').textContent, 'PLAYER 1');
});

test('cancelling while a room is being created prevents a late connection', async () => {
  let resolveRequest;
  const game = createGame('http://localhost:8000/', () => new Promise(resolve => { resolveRequest = resolve; }));
  game.element('createRoomBtn').click();
  game.element('cancelOnlineBtn').click();
  resolveRequest({ ok: true, json: async () => ({ code: 'ABCDEFGH' }) });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(game.sockets.length, 0);
  assert.equal(game.element('startBtn').disabled, false);
});

test('engine applies short attack presses and reports match completion without a browser', () => {
  const context = vm.createContext({});
  for (const path of [
    'game/config.js',
    'game/physics.js',
    'game/combat.js',
    'game/ai.js',
    'game/match.js',
    'game/engine.js',
  ]) {
    vm.runInContext(fs.readFileSync(path, 'utf8'), context);
  }
  const engine = context.SkyboundGame;
  assert.deepEqual(
    ['knight', 'mage', 'sniper'].map(kind => engine.classes[kind].hp),
    [200, 200, 100],
  );
  const match = engine.createMatch('knight', 'mage', 0, false);
  assert.equal(match.state.player.maxHp, 200);
  assert.equal(match.state.enemy.maxHp, 200);
  assert.equal(match.state.player.ground, true);
  assert.equal(match.state.player.y, engine.FLOOR - 58);
  assert.equal(match.update(.016, 800), false);
  assert.equal(match.state.player.y, engine.FLOOR - 58);
  assert.equal(match.state.player.vy, 0);
  match.state.player.x = 500;
  match.state.enemy.x = 550;
  match.setInput('player', { left: false, right: false, jump: false, attack: true, skill: false });
  match.setInput('player', { left: false, right: false, jump: false, attack: false, skill: false });
  assert.equal(match.state.enemy.hp, 187);
  assert.equal(match.update(.016, 800), false);
  match.state.enemy.hp = 0;
  assert.equal(match.update(.016, 800), true);
  assert.throws(() => match.setInput('invalid', {}), /Invalid fighter side/);
});

test('holding attack input repeats attacks after the attack cooldown', () => {
  const context = vm.createContext({});
  for (const path of [
    'game/config.js',
    'game/physics.js',
    'game/combat.js',
    'game/ai.js',
    'game/match.js',
    'game/engine.js',
  ]) {
    vm.runInContext(fs.readFileSync(path, 'utf8'), context);
  }
  const match = context.SkyboundGame.createMatch('mage', 'knight', 0, false);
  match.state.player.x = 500;
  match.state.enemy.x = 600;
  const heldAttack = { left: false, right: false, jump: false, attack: true, skill: false };
  match.setInput('player', heldAttack);
  const hpAfterFirstShot = match.state.enemy.hp;

  for (let frame = 0; frame < 50; frame++) match.update(.033, 800);

  assert.ok(match.state.enemy.hp < hpAfterFirstShot);
});
