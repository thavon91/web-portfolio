import { useState } from 'react';
import { songs } from '../songs';

export default function SongsPage({ playSong, currentSongIndex, isPlaying }) {
  const [openLyrics, setOpenLyrics] = useState(() => new Set());

  const toggleLyrics = (key) => {
    setOpenLyrics((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const renderSong = ({ artist, title, src, lyrics, lyricsLabel, writers, writtenDate, singer, note }, index) => (
    <li className="song-card" key={src}>
      <div className="song-card-header">
        <div>
          <h2>{title}</h2>
          {artist && <p>{artist}</p>}
        </div>
        <div className="song-actions">
          <button
            type="button"
            className="back-to-top"
            data-song-play
            onClick={() => playSong(index)}
            aria-label={`${currentSongIndex === index && isPlaying ? 'Pause' : 'Play'} ${title}`}
            aria-pressed={currentSongIndex === index && isPlaying}
          >
            {currentSongIndex === index && isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            className="lyrics-toggle"
            onClick={() => toggleLyrics(src)}
            aria-expanded={openLyrics.has(src)}
            aria-controls={`lyrics-${index}`}
          >
            {openLyrics.has(src) ? 'Hide lyrics' : 'View lyrics'}
          </button>
        </div>
      </div>
      {openLyrics.has(src) && (
        <div className="lyrics-panel" id={`lyrics-${index}`}>
          {writers && (
            <p className="lyrics-credit">
              <strong>Writer(s):</strong> {writers}{writtenDate && `, ${writtenDate}`}
            </p>
          )}
          {singer && <p className="lyrics-credit"><strong>Singer:</strong> {singer}</p>}
          <p className="lyrics-label">{lyricsLabel}</p>
          {lyrics.map((line) => <p key={line}>{line}</p>)}
          {note && <p className="lyrics-note">{note}</p>}
        </div>
      )}
    </li>
  );

  return (
    <main className="page-switch vfx-screen" aria-labelledby="songs-title">
      <header>
        <h1 id="songs-title" className="eyebrow"><span>SONGS</span></h1>
      </header>
      <div className="songs-list">
        {[0, 1].map((column) => (
          <ul className="songs-column" key={column}>
            {songs.map((song, index) => ({ song, index }))
              .filter(({ index }) => index % 2 === column)
              .map(({ song, index }) => renderSong(song, index))}
          </ul>
        ))}
      </div>
    </main>
  );
}
