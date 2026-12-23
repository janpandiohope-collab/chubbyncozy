// Palace theme (theme.m4a). It starts when the visitor enters or presses the sound button.
{
const BAR = 1.15 * 4, START = 1.1 + BAR, VOLUME = .55;
const gallery = document.getElementById('gallery'), button = document.getElementById('sound'), label = button.querySelector('span');
let ctx, out, tune, file, playing = false, wanted = true;
try { wanted = localStorage.getItem('cozy-sound') !== 'off'; } catch (e) {}
const atDoor = () => scrollY < (gallery.offsetHeight - innerHeight) * .045 + 1;
const ready = () => gallery.classList.contains('ready');
const show = () => { const on = playing || (!ctx && wanted && atDoor() && ready()); button.classList.toggle('door', atDoor()); button.classList.toggle('live', playing); button.setAttribute('aria-pressed', on); label.textContent = on ? 'Sound on' : 'Sound off'; return on; };
// Fetched ahead of the click so the music arrives with the opening doors
const load = () => file ||= fetch('theme.m4a').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).catch(e => { file = null; throw e; });
const fade = (v, k) => { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(v, ctx.currentTime, k); };
const play = async () => {
  if (playing) return; playing = true; show();
  try {
    if (!ctx) { ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination); }
    await ctx.resume();
    if (!tune) { const sound = await ctx.decodeAudioData((await load()).slice(0)); if (!tune) { tune = ctx.createBufferSource(); tune.buffer = sound; tune.loop = true; tune.loopStart = START; tune.loopEnd = START + BAR * 16; tune.connect(out); tune.start(); } }
    if (playing) fade(VOLUME, .25);
  } catch (e) { playing = false; show(); console.warn('Sound unavailable', e); }
};
const stop = () => { playing = false; if (ctx) { fade(0, .15); setTimeout(() => { if (!playing) ctx.suspend(); }, 900); } };
const want = v => { wanted = v; try { localStorage.setItem('cozy-sound', v ? 'on' : 'off'); } catch (e) {} };
button.addEventListener('click', () => { if (show()) { want(false); stop(); } else { want(true); play(); } show(); });
document.getElementById('enter').addEventListener('click', () => { if (wanted) play(); });
document.addEventListener('visibilitychange', () => { if (ctx && playing) document.hidden ? ctx.suspend() : ctx.resume(); });
addEventListener('scroll', show, {passive: true}); addEventListener('resize', show); show(); button.hidden = false;
if (wanted) { const early = () => load().catch(() => {}); document.readyState === 'complete' ? early() : addEventListener('load', early); }
}
