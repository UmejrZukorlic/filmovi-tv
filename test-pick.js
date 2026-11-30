var assert = require('assert'), pickFile = require('./pick.js');
assert.strictEqual(pickFile([{ name: 'a.ogv' }, { name: 'a_512kb.mp4', format: '512Kb MPEG4' }, { name: 'a.mp4', format: 'h.264' }]), 'a.mp4');
assert.strictEqual(pickFile([{ name: 'a.ogv' }, { name: 'a_512kb.mp4', format: '512Kb MPEG4' }]), 'a_512kb.mp4');
assert.strictEqual(pickFile([{ name: 'x.MP4', format: 'MPEG4' }]), 'x.MP4');
assert.strictEqual(pickFile([{ name: 'a.ogv' }]), null);
assert.strictEqual(pickFile(undefined), null);
console.log('ok');
