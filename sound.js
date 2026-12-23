// Palace theme (theme.m4a). It starts with the visitor's first click or tap, unless they turned it off before.
{
const BAR = 1.15 * 4, START = 1.1 + BAR, VOLUME = 1;
const gallery = document.getElementById('gallery'), button = document.getElementById('sound'), label = button.querySelector('span');
let ctx, out, tune, file, playing = false, wanted = true;
try { wanted = localStorage.getItem('cozy-music') !== 'off'; } catch (e) {}
const atDoor = () => scrollY < (gallery.offsetHeight - innerHeight) * .045 + 1;
const show = () => { button.classList.toggle('door', atDoor()); button.classList.toggle('live', playing); button.setAttribute('aria-pressed', playing); label.textContent = playing ? 'Sound on' : 'Play music'; };
// Fetched ahead of the click so the music arrives with the opening doors
const load = () => file ||= fetch('theme.m4a?v=1').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).catch(e => { file = null; throw e; });
const fade = (v, k) => { out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(v, ctx.currentTime, k); };
const play = async () => {
  if (playing) return; playing = true; show();
  try {
    if (!ctx) { 
      // Lets iPhones play the music even when the silent switch is on
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0;
      const lift = ctx.createDynamicsCompressor(); lift.threshold.value = -16; lift.ratio.value = 4; lift.attack.value = .01; lift.release.value = .3; out.connect(lift).connect(ctx.destination);
    }
    await ctx.resume();
    if (!tune) { const sound = await ctx.decodeAudioData((await load()).slice(0)); if (!tune) { tune = ctx.createBufferSource(); tune.buffer = sound; tune.loop = true; tune.loopStart = START; tune.loopEnd = START + BAR * 16; tune.connect(out); tune.start(); } }
    if (playing) fade(VOLUME, .25);
  } catch (e) { playing = false; show(); console.warn('Sound unavailable', e); }
};
const stop = () => { playing = false; if (ctx) { fade(0, .15); setTimeout(() => { if (!playing) ctx.suspend(); }, 900); } };
const want = v => { wanted = v; try { localStorage.setItem('cozy-music', v ? 'on' : 'off'); } catch (e) {} };
button.addEventListener('click', () => { want(!playing); playing ? stop() : play(); show(); });
document.addEventListener('click', e => { if (wanted && !ctx && !button.contains(e.target)) play(); });
document.addEventListener('visibilitychange', () => { if (ctx && playing) document.hidden ? ctx.suspend() : ctx.resume(); });
addEventListener('scroll', show, {passive: true}); addEventListener('resize', show); show(); button.hidden = false;
if (wanted) { const early = () => load().catch(() => {}); document.readyState === 'complete' ? early() : addEventListener('load', early); }
}
