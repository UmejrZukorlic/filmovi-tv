// Pick the best playable file from archive.org metadata: full h.264 mp4, else the light 512kb mp4, else any mp4.
function pickFile(files) {
    var mp4 = (files || []).filter(function (f) { return /\.mp4$/i.test(f.name); });
    var best = mp4.filter(function (f) { return /h\.?264/i.test(f.format || '') && !/512kb/i.test(f.name); })[0]
        || mp4.filter(function (f) { return /512kb/i.test(f.name); })[0] || mp4[0];
    return best ? best.name : null;
}
if (typeof module !== 'undefined') module.exports = pickFile;
