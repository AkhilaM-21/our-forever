// Everything you may want to change lives here.

export const PEOPLE = {
  girl: { height: 0.88, skin: '#b9825c', hair: '#0c0909' },
  boy: { height: 1.02, skin: '#aa7450', hair: '#0e0b0a' },
};

// The dance song, played from YouTube's own player, beginning at `start` seconds.
// If YouTube cannot load, the built-in melody plays instead.
// With your own copy at `file`, it plays instead and no YouTube box appears.
export const SONG = { file: 'music/kannazhaga.mp3', youtube: 'fdNdxUN11Es', start: 70 };

// Drop your own songs into public/music/ with these names.
// If a file is missing, a soft built-in melody plays instead.
export const MUSIC = {
  beach: 'music/beach.mp3',
  newyear: 'music/newyear.mp3',
  bouquet: 'music/bouquet.mp3',
  dinner: 'music/dinner.mp3',
  dance: 'music/dance.mp3',
  balcony: 'music/balcony.mp3',
  sleep: 'music/sleep.mp3',
};

// Beats per minute of the dance song, so the steps stay in time.
export const DANCE_BPM = 72;

// Length of the sleep sequence, in seconds.
export const SLEEP_SECONDS = 180;

// Optional: a real photo of you two, shown on the very last screen.
export const FINAL_PHOTO = 'photos/us.jpg';
