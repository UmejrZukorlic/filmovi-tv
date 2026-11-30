// Free, legal FAST channels collected by github.com/Free-TV/IPTV (loaded live so the list stays current).
var SOURCES = [
    'https://raw.githubusercontent.com/Free-TV/IPTV/master/playlists/playlist_zz_movies.m3u8',
    'https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8'
];
var ROW = 84, VISIBLE = 11;
var groups = [], byGroup = {}, gi = 0, ci = 0, col = 0, playing = false;
var $ = function (id) { return document.getElementById(id); };
var video = $('video');

try {
    ['ChannelUp', 'ChannelDown', 'MediaPlayPause', 'MediaPlay', 'MediaPause', 'MediaStop'].forEach(function (k) {
        tizen.tvinputdevice.registerKey(k);
    });
} catch (e) { /* not on a TV (PC browser) */ }

function load(i, seen) {
    if (i >= SOURCES.length) return finish();
    var x = new XMLHttpRequest();
    x.open('GET', SOURCES[i]);
    x.onload = function () {
        parseM3U(x.responseText).forEach(function (c) {
            if (seen[c.url]) return;
            seen[c.url] = 1;
            var g = /movie|film|vod|cinema|kino/i.test(c.group) ? 'Filmovi: ' + c.group : c.group;
            (byGroup[g] = byGroup[g] || []).push(c);
        });
        load(i + 1, seen);
    };
    x.onerror = function () { load(i + 1, seen); };
    x.send();
}
function finish() {
    groups = Object.keys(byGroup).sort(function (a, b) {
        var fa = a.indexOf('Filmovi') === 0, fb = b.indexOf('Filmovi') === 0;
        return fa !== fb ? (fa ? -1 : 1) : a.localeCompare(b);
    });
    var n = 0; groups.forEach(function (g) { n += byGroup[g].length; });
    $('status').textContent = groups.length ? n + ' kanala' : 'Nema interneta? Pritisni OK za ponovo.';
    render();
}
function list(el, items, sel, label) {
    var start = Math.max(0, Math.min(sel - 5, items.length - VISIBLE)), h = '';
    for (var i = start; i < Math.min(items.length, start + VISIBLE); i++) h += '<div class="it' + (i === sel ? ' sel' : '') + '">' + label(items[i]) + '</div>';
    el.innerHTML = h;
}
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function render() {
    list($('groups'), groups, gi, function (g) { return esc(g) + ' (' + byGroup[g].length + ')'; });
    list($('chans'), byGroup[groups[gi]] || [], ci, function (c) {
        return (c.logo ? '<img src="' + esc(c.logo) + '">' : '') + esc(c.name);
    });
    $('groups').className = col === 0 ? 'focus' : '';
    $('chans').className = col === 1 ? 'focus' : '';
}
function cur() { return (byGroup[groups[gi]] || [])[ci]; }
function play() {
    var c = cur(); if (!c) return;
    playing = true; $('player').style.display = 'block';
    $('osd').textContent = (ci + 1) + '. ' + c.name; $('osd').style.display = 'block';
    video.src = c.url; video.play();
    clearTimeout(play.t); play.t = setTimeout(function () { $('osd').style.display = 'none'; }, 4000);
}
function stop() { playing = false; video.pause(); video.removeAttribute('src'); video.load(); $('player').style.display = 'none'; render(); }
video.onerror = function () { $('osd').textContent = 'Kanal trenutno ne radi – probaj sljedeći (gore/dolje)'; $('osd').style.display = 'block'; };

document.addEventListener('keydown', function (e) {
    var k = e.keyCode, chans = byGroup[groups[gi]] || [];
    if (k === 10009 || k === 8 || k === 27) { // Back
        if (playing) stop(); else if (col === 1) { col = 0; render(); } else try { tizen.application.getCurrentApplication().exit(); } catch (x) {}
        e.preventDefault(); return;
    }
    if (playing) {
        if (k === 38 || k === 427) { ci = (ci - 1 + chans.length) % chans.length; play(); }
        else if (k === 40 || k === 428) { ci = (ci + 1) % chans.length; play(); }
        else if (k === 13 || k === 10252) { video.paused ? video.play() : video.pause(); }
        return;
    }
    if (!groups.length && k === 13) { $('status').textContent = 'Učitavam…'; return load(0, {}); }
    if (k === 37) col = 0;
    else if (k === 39) col = 1;
    else if (k === 38) { if (col === 0) { gi = Math.max(0, gi - 1); ci = 0; } else ci = Math.max(0, ci - 1); }
    else if (k === 40) { if (col === 0) { gi = Math.min(groups.length - 1, gi + 1); ci = 0; } else ci = Math.min(chans.length - 1, ci + 1); }
    else if (k === 13) { if (col === 0) col = 1; else return play(); }
    render();
});
load(0, {});
