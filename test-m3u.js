var assert = require('assert'), parse = require('./m3u.js');
var r = parse('#EXTM3U\n#EXTINF:-1 tvg-logo="L" group-title="VOD Movies (EN)",Film, One\n#EXTVLCOPT:x\nhttp://a/b.m3u8\n#EXTINF:-1,Bez grupe\nhttp://c\n');
assert.deepStrictEqual(r, [{ name: 'One', logo: 'L', group: 'VOD Movies (EN)', url: 'http://a/b.m3u8' }, { name: 'Bez grupe', logo: '', group: 'Ostalo', url: 'http://c' }]);
console.log('ok');
