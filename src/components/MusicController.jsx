import { useEffect, useState } from 'react';
import { audio } from '../audio.js';

export default function MusicController() {
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);

  useEffect(() => { audio.setPaused(paused); }, [paused]);
  useEffect(() => { audio.setVolume(volume, muted); }, [volume, muted]);

  return (
    <div className="music">
      <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play music' : 'Pause music'}>{paused ? '▶' : '❚❚'}</button>
      <button type="button" onClick={() => setMuted(!muted)} aria-label={muted ? 'Unmute' : 'Mute'}>{muted ? '🔇' : '🔊'}</button>
      <input type="range" min="0" max="1" step="0.05" value={volume} onChange={(e) => setVolume(Number(e.target.value))} aria-label="Volume" />
    </div>
  );
}
