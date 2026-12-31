import { MUSIC, SONG, DANCE_BPM } from './config.js';

// Music comes from MP3 files (HTML Audio). Missing files, ambience and effects are synthesised.

const MOODS = {
  beach: { root: 57, chords: [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]], beat: 0.8, vol: 0.5 },
  newyear: { root: 60, chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], beat: 0.55, vol: 0.55 },
  bouquet: { root: 62, chords: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]], beat: 0.7, vol: 0.55 },
  dinner: { root: 55, chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [2, 5, 9, 12], [7, 11, 14, 17]], beat: 0.75, vol: 0.45 },
  dance: { root: 58, chords: [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]], beat: 60 / DANCE_BPM, vol: 0.65 },
  balcony: { root: 53, chords: [[0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 9], [7, 11, 14]], beat: 1, vol: 0.4 },
  sleep: { root: 50, chords: [[0, 4, 7], [5, 9, 12], [-3, 0, 4], [-5, -1, 2]], beat: 1.5, vol: 0.28 },
};
const AMBIENCE = {
  beach: { waves: 0.5 },
  newyear: { waves: 0.35 },
  bouquet: { waves: 0.3 },
  dinner: { murmur: 0.12, waves: 0.08 },
  dance: {},
  balcony: { waves: 0.25, night: 0.05 },
  sleep: { waves: 0.2, night: 0.02 },
};

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

let ctx, master, musicBus, noise, timer, mood, fileEl;
let step = 0;
let nextAt = 0;
let volume = 0.8;
let muted = false;
const beds = {};

function makeNoise() {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = last * 3.5;
  }
  return buffer;
}

function bed(filterType, freq, lfoRate, lfoDepth, rate = 1) {
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  src.playbackRate.value = rate;
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = freq;
  const swell = ctx.createGain();
  const lfo = ctx.createOscillator();
  lfo.frequency.value = lfoRate;
  const depth = ctx.createGain();
  depth.gain.value = lfoDepth;
  lfo.connect(depth).connect(swell.gain);
  const out = ctx.createGain();
  out.gain.value = 0;
  src.connect(filter).connect(swell).connect(out).connect(master);
  src.start();
  lfo.start();
  return out;
}

function tone(midi, at, length, gain, type = 'sine') {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = hz(midi);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + Math.min(0.15, length / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(g).connect(musicBus);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

function schedule() {
  const m = MOODS[mood];
  if (!m || fileEl || ctx.state !== 'running') return;
  if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.1;
  while (nextAt < ctx.currentTime + 0.6) {
    const chord = m.chords[Math.floor(step / 4) % m.chords.length];
    const beatInBar = step % 4;
    if (beatInBar === 0) {
      chord.forEach((n) => tone(m.root + n, nextAt, m.beat * 4.2, 0.05, 'triangle'));
      tone(m.root + chord[0] - 12, nextAt, m.beat * 4, 0.09);
    }
    const note = chord[[0, 2, 1, 2][beatInBar] % chord.length] + 12;
    tone(m.root + note, nextAt, m.beat * 1.8, 0.11);
    if (beatInBar === 2 && step % 8 === 2) tone(m.root + note + 7, nextAt + m.beat / 2, m.beat * 1.5, 0.05);
    nextAt += m.beat;
    step++;
  }
}

function playFile(name) {
  const el = new Audio(MUSIC[name]);
  el.loop = true;
  el.volume = 0;
  el.addEventListener('canplay', () => {
    if (mood !== name) return;
    fileEl = el;
    el.volume = muted ? 0 : volume * MOODS[name].vol;
    if (ctx.state === 'running') el.play().catch(() => {});
  }, { once: true });
  // A missing file simply fires 'error'; the built-in melody keeps playing.
  el.load();
}

// The dance song plays from YouTube's own player. The player is loaded early, then shown and
// started only for the dance, because YouTube requires it to be visible while it plays.
let songBox, player, songReady = false, paused = false;

const songVolume = () => Math.round((muted ? 0 : volume * MOODS.dance.vol) * 100);

function startSong() {
  if (!songReady || mood !== 'dance') return;
  songBox?.classList.add('on');
  player.setVolume(songVolume());
  player.seekTo(SONG.start, true);
  if (!paused) player.playVideo();
}

function stopSong() {
  songBox?.classList.remove('on');
  if (songReady) player.pauseVideo();
}

// Your own MP3 wins; it is given the same controls as the YouTube player.
function loadSong() {
  const el = new Audio(SONG.file);
  el.addEventListener('canplay', () => {
    if (!ctx) return;
    player = {
      setVolume: (v) => { el.volume = v / 100; },
      seekTo: (t) => { el.currentTime = t; },
      playVideo: () => el.play().then(() => { if (mood === 'dance') musicBus.gain.value = 0; }).catch(() => {}),
      pauseVideo: () => el.pause(),
    };
    songReady = true;
    startSong();
  }, { once: true });
  el.addEventListener('ended', startSong);
  el.addEventListener('error', () => { if (ctx) loadYouTube(); }, { once: true });
  el.load();
}

function loadYouTube() {
  songBox = document.createElement('div');
  songBox.className = 'song-player';
  songBox.appendChild(document.createElement('div'));
  document.body.appendChild(songBox);
  const box = songBox;

  const create = () => {
    if (box !== songBox) return;
    player = new window.YT.Player(box.firstChild, {
      width: 200,
      height: 200,
      videoId: SONG.youtube,
      playerVars: { start: SONG.start, playsinline: 1, rel: 0 },
      events: {
        onReady: () => {
          songReady = true;
          startSong();
        },
        onStateChange: ({ data }) => {
          if (mood !== 'dance') return;
          if (data === window.YT.PlayerState.ENDED) startSong();
          // The built-in melody covers until the song is really playing.
          if (data === window.YT.PlayerState.PLAYING) {
            musicBus.gain.cancelScheduledValues(ctx.currentTime);
            musicBus.gain.value = 0;
          }
        },
      },
    });
  };

  if (window.YT?.Player) return create();
  window.onYouTubeIframeAPIReady = create;
  const script = document.createElement('script');
  script.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(script);
}

export const audio = {
  start() {
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      ctx = new Ctx();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : volume;
      master.connect(ctx.destination);
      musicBus = ctx.createGain();
      musicBus.connect(master);
      noise = makeNoise();
      beds.waves = bed('lowpass', 520, 0.12, 0.7);
      beds.murmur = bed('bandpass', 420, 1.7, 0.35, 1.8);
      beds.night = bed('bandpass', 4300, 7, 1, 2.6);
      timer = setInterval(schedule, 200);
      loadSong();
    }
    ctx.resume();
  },
  setMood(name) {
    if (!ctx || name === mood) return;
    mood = name;
    step = 0;
    nextAt = 0;
    fileEl?.pause();
    fileEl = null;
    playFile(name);
    if (name === 'dance') startSong();
    else stopSong();
    const now = ctx.currentTime;
    musicBus.gain.cancelScheduledValues(now);
    musicBus.gain.setValueAtTime(0.001, now);
    musicBus.gain.linearRampToValueAtTime(MOODS[name].vol, now + 2);
    for (const key of Object.keys(beds)) {
      beds[key].gain.setTargetAtTime(AMBIENCE[name][key] ?? 0, now, 1.2);
    }
  },
  boom() {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const burst = (at, type, freq, gain, length) => {
      const src = ctx.createBufferSource();
      src.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(gain, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + length);
      src.connect(filter).connect(g).connect(master);
      src.start(at, Math.random() * 2);
      src.stop(at + length);
    };
    burst(now, 'lowpass', 260, 0.9, 1.1);
    for (let i = 0; i < 14; i++) burst(now + 0.15 + Math.random() * 0.9, 'highpass', 2500, 0.25, 0.08);
  },
  tick(midi = 76) {
    if (ctx?.state === 'running') tone(midi, ctx.currentTime, 0.5, 0.25);
  },
  setPaused(value) {
    paused = value;
    if (!ctx) return;
    if (songReady && mood === 'dance') player[paused ? 'pauseVideo' : 'playVideo']();
    if (paused) {
      ctx.suspend();
      fileEl?.pause();
    } else {
      ctx.resume();
      fileEl?.play().catch(() => {});
    }
  },
  setVolume(value, isMuted) {
    volume = value;
    muted = isMuted;
    if (songReady) player.setVolume(songVolume());
    if (master) master.gain.value = muted ? 0 : volume;
    if (fileEl) fileEl.volume = muted ? 0 : volume * MOODS[mood].vol;
  },
  stop() {
    clearInterval(timer);
    fileEl?.pause();
    fileEl = null;
    mood = undefined;
    songBox?.remove();
    songBox = player = undefined;
    songReady = false;
    ctx?.close();
    ctx = undefined;
  },
};
