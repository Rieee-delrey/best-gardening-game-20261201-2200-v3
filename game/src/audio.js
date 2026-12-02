// Verdant Vale v3 — audio: tiny WebAudio blips, no files, no network.
// Planting plips, watering trickles, harvesting chimes, and a soft
// end-of-day arpeggio. Silent until the first click (browsers demand
// a gesture before sound), and never louder than a murmur.
let ctx = null;
function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.04, when = 0) {
  const a = ac();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, a.currentTime + when);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + when + dur);
  o.connect(g); g.connect(a.destination);
  o.start(a.currentTime + when);
  o.stop(a.currentTime + when + dur);
}
export function sfx(name) {
  if (name === 'plant') tone(420, 0.12, 'triangle');
  else if (name === 'water') { tone(900, 0.1, 'sine', 0.03); tone(700, 0.14, 'sine', 0.03, 0.07); }
  else if (name === 'harvest') { tone(660, 0.1, 'sine'); tone(880, 0.14, 'sine', 0.04, 0.08); }
  else if (name === 'sell') { tone(520, 0.1, 'triangle'); tone(780, 0.16, 'triangle', 0.04, 0.09); }
  else if (name === 'day') { [392, 494, 587].forEach((f, i) => tone(f, 0.16, 'sine', 0.035, i * 0.09)); }
}
