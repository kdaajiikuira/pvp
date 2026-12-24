const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const context = vm.createContext({});
vm.runInContext(fs.readFileSync('avatar/model.js', 'utf8'), context);
const model = context.AvatarModel;

test('presets round-trip through the versioned JSON format', () => {
  for (const name of ['knight', 'mage', 'sniper']) {
    const avatar = model.preset(name);
    const imported = model.validate(JSON.parse(model.serialize(avatar)));
    assert.deepEqual({ ...imported }, { ...avatar });
    avatar.hair = 'changed';
    assert.notEqual(model.preset(name).hair, 'changed');
  }
});

test('invalid or incompatible avatar files are rejected', () => {
  const avatar = model.preset('knight');
  assert.throws(() => model.validate({ version: 3, avatar }));
  assert.throws(() => model.validate({ version: 2, avatar: { ...avatar, hair: 'unknown' } }));
  assert.throws(() => model.validate({ version: 2, avatar: { ...avatar, weapon: 'unknown' } }));
  assert.throws(() => model.validate({ version: 2, avatar: { ...avatar, armor: 'true' } }));
  assert.throws(() => model.validate({ version: 2, avatar: { ...avatar, skinColor: 'red' } }));
  assert.throws(() => model.preset('unknown'));
});

test('version 1 files without weapons load with a sword', () => {
  const { weapon, ...avatar } = model.preset('mage');
  const imported = model.validate({ version: 1, avatar });
  assert.equal(weapon, 'staff');
  assert.deepEqual({ ...imported }, { ...avatar, weapon: 'sword' });
  assert.equal(JSON.parse(model.serialize(imported)).version, 2);
});

test('one-shot motions return to the selected idle or walking loop', () => {
  function node() {
    const listeners = {};
    const attributes = {};
    const classes = new Set();
    return {
      dataset: {}, attributes,
      classList: {
        add: name => classes.add(name),
        remove: (...names) => names.forEach(name => classes.delete(name)),
        toggle: (name, value) => value ? classes.add(name) : classes.delete(name),
      },
      addEventListener: (type, callback) => { listeners[type] = callback; },
      dispatch: (type, event = {}) => listeners[type](event),
      setAttribute: (name, value) => { attributes[name] = value; },
      toggleAttribute: (name, value) => { if (value) attributes[name] = ''; else delete attributes[name]; },
      querySelectorAll: () => [],
      replaceWith() {},
      getBoundingClientRect() {},
    };
  }
  const elements = new Map();
  function element(selector) {
    if (!elements.has(selector)) elements.set(selector, node());
    return elements.get(selector);
  }
  const motions = ['idle', 'walk', 'jump', 'fall', 'double-jump', 'land', 'attack', 'skill', 'hit', 'ko'].map(motion => {
    const button = node();
    button.dataset.motion = motion;
    return button;
  });

  const expressions = ['calm', 'smile', 'fierce', 'jump', 'fall', 'land', 'hit', 'ko'].map(name => {
    const expression = node();
    expression.dataset.expression = name;
    return expression;
  });
  element('#avatar').querySelectorAll = selector => selector === '[data-expression]' ? expressions : [];
  const document = {
    querySelector: element,
    getElementById: id => element('#' + id),
    querySelectorAll: selector => selector === '[data-motion]' ? motions : [],
  };
  const editorContext = vm.createContext({
    AvatarModel: model,
    SkyboundAvatarSprite: {
      create: () => element('#avatar'),
      configure() {},
      showExpression: (avatar, selected) => avatar.querySelectorAll('[data-expression]')
        .forEach(expression => expression.toggleAttribute('hidden', expression.dataset.expression !== selected)),
    },
    document, localStorage: { getItem: () => null }, console,
  });
  vm.runInContext(fs.readFileSync('avatar/editor.js', 'utf8'), editorContext);
  const click = motion => motions.find(button => button.dataset.motion === motion).dispatch('click');
  const finish = selector => element(selector).dispatch('animationend', { target: element(selector) });
  const pressed = motion => motions.find(button => button.dataset.motion === motion).attributes['aria-pressed'];
  const visibleExpression = () => expressions.filter(expression => !Object.hasOwn(expression.attributes, 'hidden')).map(expression => expression.dataset.expression);

  click('walk');
  assert.equal(pressed('walk'), 'true');
  assert.equal(element('#motion-status').textContent, '歩行を再生中');
  click('attack');
  assert.equal(pressed('attack'), 'true');
  finish('#weapon-arm');
  assert.equal(pressed('walk'), 'true');
  click('skill');
  finish('#weapon-arm');
  assert.equal(pressed('walk'), 'true');
  for (const motion of ['jump', 'fall', 'double-jump', 'land', 'hit', 'ko']) {
    click(motion);
    assert.equal(pressed(motion), 'true');
    finish('#fighter');
    assert.equal(pressed('walk'), 'true');
  }
  click('idle');
  click('attack');
  finish('#weapon-arm');
  assert.equal(pressed('idle'), 'true');

  element('#expression').value = 'smile';
  element('#expression').dispatch('input');
  assert.deepEqual(visibleExpression(), ['smile']);
  click('hit');
  assert.deepEqual(visibleExpression(), ['hit']);
  element('#expression').value = 'calm';
  element('#expression').dispatch('input');
  assert.deepEqual(visibleExpression(), ['hit']);
  finish('#fighter');
  assert.deepEqual(visibleExpression(), ['calm']);
  click('ko');
  assert.deepEqual(visibleExpression(), ['ko']);
  click('idle');
  assert.deepEqual(visibleExpression(), ['calm']);
});

test('game motions observe immediate actions, hits, and persistent defeat', () => {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync('avatar/game.js', 'utf8'), context);
  const fighter = { hp: 100, jumps: 0, ground: true, attackCd: 0, skillCd: 0, vx: 0, vy: 0 };
  const observe = context.SkyboundAvatarGame.createMotionTracker(fighter);
  assert.equal(observe(fighter, 0).motion, 'idle');
  fighter.ground = false; fighter.jumps = 1; fighter.vy = -5;
  assert.equal(observe(fighter, 10).motion, 'jump');
  fighter.jumps = 2;
  assert.equal(observe(fighter, 20).motion, 'double-jump');
  fighter.attackCd = 0.5;
  const attack = observe(fighter, 30);
  assert.equal(attack.motion, 'attack');
  fighter.attackCd = 0;
  observe(fighter, 40);
  fighter.attackCd = 0.5;
  assert.ok(observe(fighter, 50).serial > attack.serial);
  fighter.attackCd = 0;
  fighter.skillCd = 4.5;
  assert.equal(observe(fighter, 60).motion, 'skill');
  fighter.hp = 80;
  assert.equal(observe(fighter, 70).motion, 'skill');
  assert.equal(observe(fighter, 1210).motion, 'air-up');
  fighter.hp = 0;
  assert.equal(observe(fighter, 1220).motion, 'ko');
  assert.equal(observe(fighter, 10000).motion, 'ko');
});
