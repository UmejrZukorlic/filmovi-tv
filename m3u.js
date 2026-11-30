// Parses an M3U playlist into [{name, logo, group, url}].
function parseM3U(text) {
    var out = [], cur = null, lines = text.split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
        var l = lines[i].trim();
        if (l.indexOf('#EXTINF') === 0) {
            var attr = function (k) { var m = l.match(new RegExp(k + '="([^"]*)"')); return m ? m[1] : ''; };
            var name = l.substring(l.lastIndexOf(',') + 1).trim();
            cur = { name: name || attr('tvg-name'), logo: attr('tvg-logo'), group: attr('group-title') || 'Ostalo' };
        } else if (cur && l && l.charAt(0) !== '#') {
            cur.url = l; out.push(cur); cur = null;
        }
    }
    return out;
}
if (typeof module !== 'undefined') module.exports = parseM3U;
