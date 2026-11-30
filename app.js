// Free, legal full movies from the Internet Archive "feature_films" collection (public domain / freely licensed).
var BASE = 'https://archive.org/advancedsearch.php?fl[]=identifier&fl[]=title&fl[]=year&sort[]=downloads+desc&rows=50&output=json&q=';
var ALL = 'collection:feature_films AND mediatype:movies';
var GENRES = [['Pretraga', null], ['Najgledanije', ''], ['Drama', 'drama'], ['Komedija', 'comedy'], ['Romansa', 'romance'],
    ['Krimi', 'crime'], ['Horor', 'horror'], ['Misterija', 'mystery'], ['Akcija', 'action'], ['Ratni', 'war'],
    ['Sci-Fi', 'sci-fi'], ['Vestern', 'western'], ['Avantura', 'adventure'], ['Fantazija', 'fantasy'],
    ['Crtani', 'animation'], ['Nijemi film', 'silent film']];
var VG = 10, VM = 8;
var gi = 1, mi = 0, col = 0, movies = [], total = 0, page = 0, req = 0, loading = false, playing = false, query = '';
var $ = function (id) { return document.getElementById(id); };
var video = $('video'), q = $('q');

try {
    ['MediaPlayPause', 'MediaPlay', 'MediaPause', 'MediaStop', 'MediaFastForward', 'MediaRewind'].forEach(function (k) {
        tizen.tvinputdevice.registerKey(k);
    });
} catch (e) { /* not on a TV (PC browser) */ }

function get(url, ok, fail) {
    var x = new XMLHttpRequest();
    x.open('GET', url);
    x.onload = function () { var d; try { d = JSON.parse(x.responseText); } catch (e) { return fail(); } ok(d); };
    x.onerror = fail;
    x.send();
}
function genreQuery() {
    var s = GENRES[gi][1];
    if (s === null) return query ? ALL + ' AND (' + query.replace(/[():"\[\]{}]/g, ' ') + ')' : null;
    return s ? ALL + ' AND subject:"' + s + '"' : ALL;
}
function load(reset) {
    if (reset) { movies = []; total = 0; page = 0; mi = 0; req++; loading = false; }
    var gq = genreQuery();
    if (!gq) { status(''); return render(); }
    if (loading) return;
    var my = req; loading = true; status('Učitavam…');
    get(BASE + encodeURIComponent(gq) + '&page=' + (page + 1), function (d) {
        if (my !== req) return;
        loading = false; page++;
        total = d.response.numFound;
        movies = movies.concat(d.response.docs);
        status(total ? total + ' filmova' : 'Nema rezultata');
        render();
    }, function () { if (my === req) { loading = false; status('Nema interneta? Pritisni OK za ponovo.'); } });
}
function status(t) { $('status').textContent = t; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function list(el, items, sel, vis, label) {
    var start = Math.max(0, Math.min(sel - (vis >> 1), items.length - vis)), h = '';
    for (var i = start; i < Math.min(items.length, start + vis); i++) h += '<div class="it' + (i === sel ? ' sel' : '') + '">' + label(items[i]) + '</div>';
    el.innerHTML = h;
}
function render() {
    list($('groups'), GENRES, gi, VG, function (g) { return esc(g[0]); });
    list($('chans'), movies, mi, VM, function (m) {
        return '<img src="https://archive.org/services/img/' + encodeURIComponent(m.identifier) + '"><span>' + esc(m.title) + '</span><small>' + esc(m.year) + '</small>';
    });
    $('groups').className = col === 0 ? 'focus' : '';
    $('chans').className = col === 1 ? 'focus' : '';
}
function osd(t, ms) {
    $('osd').textContent = t; $('osd').style.display = 'block';
    clearTimeout(osd.t); if (ms) osd.t = setTimeout(function () { $('osd').style.display = 'none'; }, ms);
}
function play() {
    var m = movies[mi]; if (!m) return;
    playing = true; $('player').style.display = 'block'; osd('Učitavam: ' + m.title);
    var my = ++req;
    get('https://archive.org/metadata/' + encodeURIComponent(m.identifier), function (d) {
        if (my !== req || !playing) return;
        var f = pickFile(d.files);
        if (!f) return osd('Ovaj film nema video koji TV može pustiti – probaj drugi');
        video.src = 'https://archive.org/download/' + encodeURIComponent(m.identifier) + '/' + encodeURIComponent(f);
        video.play(); osd(m.title, 4000);
    }, function () { if (my === req) osd('Greška pri učitavanju – provjeri internet'); });
}
function stop() { playing = false; req++; loading = false; video.pause(); video.removeAttribute('src'); video.load(); $('player').style.display = 'none'; render(); }
function seek(s) { if (video.duration) { video.currentTime = Math.max(0, Math.min(video.duration - 1, video.currentTime + s)); osd(fmt(video.currentTime) + ' / ' + fmt(video.duration), 2000); } }
function fmt(t) { t = Math.floor(t); var m = Math.floor(t / 60) % 60, s = t % 60; return Math.floor(t / 3600) + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
video.onerror = function () { if (playing && video.getAttribute('src')) osd('Film se ne može pustiti – probaj drugi'); };

q.addEventListener('keydown', function (e) {
    var k = e.keyCode;
    if (k === 13 || k === 65376) { query = q.value.trim(); q.blur(); col = 1; load(true); e.preventDefault(); }
    else if (k === 10009 || k === 65385 || k === 27) { q.blur(); e.preventDefault(); }
    e.stopPropagation();
});
document.addEventListener('keydown', function (e) {
    var k = e.keyCode;
    if (k === 10009 || k === 8 || k === 27) { // Back
        if (playing) stop(); else if (col === 1) { col = 0; render(); } else try { tizen.application.getCurrentApplication().exit(); } catch (x) {}
        e.preventDefault(); return;
    }
    if (playing) {
        if (k === 37 || k === 412) seek(-30);
        else if (k === 39 || k === 417) seek(30);
        else if (k === 38) seek(300);
        else if (k === 40) seek(-300);
        else if (k === 13 || k === 10252 || k === 415 || k === 19) { if (video.paused) video.play(); else video.pause(); osd(video.paused ? 'Pauza' : fmt(video.currentTime) + ' / ' + fmt(video.duration), 2000); }
        else if (k === 413) stop();
        return;
    }
    if (k === 37) col = 0;
    else if (k === 39) { if (movies.length) col = 1; }
    else if (k === 38) { if (col === 0) { if (gi > 0) { gi--; col = 0; load(true); } } else mi = Math.max(0, mi - 1); }
    else if (k === 40) {
        if (col === 0) { if (gi < GENRES.length - 1) { gi++; load(true); } }
        else { mi = Math.min(movies.length - 1, mi + 1); if (mi > movies.length - 6 && movies.length < total) load(false); }
    }
    else if (k === 13) {
        if (col === 1) return play();
        if (GENRES[gi][1] === null) { q.focus(); return; }
        if (!movies.length) return load(true);
        col = 1;
    }
    else return;
    e.preventDefault();
    render();
});
load(true);
