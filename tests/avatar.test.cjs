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
  assert.throws(() => model.validate({ version: 2, avatar }));
  assert.throws(() => model.validate({ version: 1, avatar: { ...avatar, hair: 'unknown' } }));
  assert.throws(() => model.validate({ version: 1, avatar: { ...avatar, armor: 'true' } }));
  assert.throws(() => model.validate({ version: 1, avatar: { ...avatar, skinColor: 'red' } }));
  assert.throws(() => model.preset('unknown'));
});
