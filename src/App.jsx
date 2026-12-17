import { useState, useEffect, useRef } from "react";
import { ThemeProvider } from '@mui/material/styles';
import theme from "./theme";
import "./App.css";
import SocialIcons from "./components/SocialIcons";
import HomePage from "./pages/HomePage";
import SoloProjectPage from "./pages/SoloProjectPage";
import GDDPage from "./pages/GDDPage";
import VFXPage from "./pages/VFXPage";
import SongsPage from "./pages/SongsPage";
import { songs } from "./songs";
import AboutPage from "./pages/AboutPage";

const MUSIC_VOLUME = 0.45;

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${minutes}:${remainingSeconds}`;
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlayerMenuOpen, setIsPlayerMenuOpen] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentSongIndex, setCurrentSongIndex] = useState(() =>
    songs.length > 0 ? Math.floor(Math.random() * songs.length) : 0
  );
  const [playerOffset, setPlayerOffset] = useState({ x: 0, y: 0 });
  const [playerDragging, setPlayerDragging] = useState(false);
  const menuToggle = useRef(null);
  const musicPlayer = useRef(null);
  const currentSong = useRef(currentSongIndex);
  const resumeMusicAfterVideo = useRef(false);
  const resumeMusicOnReturn = useRef(false);
  const playerDrag = useRef(null);

  function startPlayerDrag(event) {
    if (!(event.target instanceof Element) || !event.target.closest('[data-player-drag-handle]')) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const footerTop = document.querySelector('.footer')?.getBoundingClientRect().top ?? window.innerHeight;
    playerDrag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      baseLeft: rect.left - playerOffset.x,
      baseTop: rect.top - playerOffset.y,
      offsetX: playerOffset.x,
      offsetY: playerOffset.y,
      width: rect.width,
      height: rect.height,
      footerTop,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setPlayerDragging(true);
  }

  function movePlayer(event) {
    const drag = playerDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const left = Math.max(8, Math.min(
      window.innerWidth - drag.width - 8,
      drag.baseLeft + drag.offsetX + event.clientX - drag.startX
    ));
    const top = Math.max(8, Math.min(
      drag.footerTop - drag.height - 8,
      drag.baseTop + drag.offsetY + event.clientY - drag.startY
    ));
    setPlayerOffset({ x: left - drag.baseLeft, y: top - drag.baseTop });
  }

  function stopPlayerDrag(event) {
    if (playerDrag.current?.pointerId !== event.pointerId) return;
    playerDrag.current = null;
    setPlayerDragging(false);
  }

  function requestPlayback(player) {
    if (document.hidden || !document.hasFocus()) {
      resumeMusicOnReturn.current = true;
      return;
    }
    player.volume = MUSIC_VOLUME;
    return player.play().catch((error) => {
      if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
        console.error('Audio playback failed:', error);
      }
    });
  }

  function playSong(index) {
    const player = musicPlayer.current;
    const song = songs[index];
    if (!player || !song) return;
    if (currentSong.current === index && !player.paused) {
      player.pause();
      setIsPlaying(false);
      return;
    }
    player.muted = false;
    setIsMuted(false);
    if (currentSong.current !== index) {
      currentSong.current = index;
      setCurrentSongIndex(index);
      setCurrentTime(0);
      setDuration(0);
      player.src = song.src;
    }
    requestPlayback(player);
  }

  function stopBackgroundMusic() {
    const player = musicPlayer.current;
    resumeMusicAfterVideo.current = Boolean(player && !player.paused);
    player?.pause();
    setIsPlaying(false);
  }

  function seekSong(event) {
    const player = musicPlayer.current;
    if (!player || !Number.isFinite(player.duration)) return;
    const nextTime = Number(event.currentTarget.value);
    player.currentTime = nextTime;
    setCurrentTime(nextTime);
  }

  function toggleMute() {
    const player = musicPlayer.current;
    if (!player) return;
    player.muted = !player.muted;
    setIsMuted(player.muted);
  }

  function changePlaybackRate(event) {
    const rate = Number(event.currentTarget.value);
    const player = musicPlayer.current;
    if (player) player.playbackRate = rate;
    setPlaybackRate(rate);
  }

  useEffect(() => {
    const player = musicPlayer.current;
    if (!player || songs.length === 0) return;
    const pauseWhenAway = () => {
      if (!player.paused) {
        resumeMusicOnReturn.current = true;
        player.pause();
      }
    };
    const handlePageActivity = () => {
      if (document.hidden || !document.hasFocus()) {
        pauseWhenAway();
      } else if (resumeMusicOnReturn.current) {
        resumeMusicOnReturn.current = false;
        requestPlayback(player);
      }
    };
    document.addEventListener('visibilitychange', handlePageActivity);
    window.addEventListener('blur', pauseWhenAway);
    window.addEventListener('focus', handlePageActivity);
    player.addEventListener('playing', handlePageActivity);
    player.src = songs[currentSong.current].src;
    requestPlayback(player);
    const removeStartupListeners = () => {
      window.removeEventListener('click', resumePlayback);
      window.removeEventListener('keydown', resumePlayback);
      player.removeEventListener('playing', removeStartupListeners);
    };
    const resumePlayback = (event) => {
      if (event.target instanceof Element &&
          event.target.closest('.player-control, [data-song-play], [data-video-play]')) return;
      if (player.paused) requestPlayback(player);
    };
    player.addEventListener('playing', removeStartupListeners);
    window.addEventListener('click', resumePlayback);
    window.addEventListener('keydown', resumePlayback);
    return () => {
      removeStartupListeners();
      document.removeEventListener('visibilitychange', handlePageActivity);
      window.removeEventListener('blur', pauseWhenAway);
      window.removeEventListener('focus', handlePageActivity);
      player.removeEventListener('playing', handlePageActivity);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOutside = (event) => { if (!event.target.closest('.topbar')) setMenuOpen(false); };
    const closeEscape = (event) => {
      if (event.key === 'Escape') { setMenuOpen(false); menuToggle.current?.focus(); }
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeEscape);
    };
  }, [menuOpen]);
  const [activePage, setActivePage] = useState(() =>
    (typeof window !== "undefined" && window.location.hash.replace("#", "")) || "home"
  );

  useEffect(() => {
    const applyHash = () => {
      const next = window.location.hash.replace("#", "") || "home";
      setActivePage(next);
      setMenuOpen(false);
    };

    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  useEffect(() => {
    if (activePage === "SoloProject" || !resumeMusicAfterVideo.current) return;
    resumeMusicAfterVideo.current = false;
    const player = musicPlayer.current;
    if (player) requestPlayback(player);
  }, [activePage]);

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll('.reveal-on-scroll'));
    if (elements.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        }
      },
      { root: null, rootMargin: '0px 0px -10% 0px', threshold: 0.15 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [activePage]);

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <ThemeProvider theme={theme}>
      <div className="menu">
        <div className="topbar">
          <a className="brand" href="#home">PORT<span>FOLIO</span></a>
          <button ref={menuToggle} type="button" className="mobile-menu-toggle"
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menuOpen} aria-controls="portfolio-navigation"
            onClick={() => setMenuOpen(open => !open)}>
            <span /><span /><span />
          </button>
          <nav id="portfolio-navigation" aria-label="Main navigation"
            className={`topbar-center${menuOpen ? ' is-open' : ''}`}>
            {[['home', 'Home'], ['SoloProject', 'Solo Project'], ['GDD', 'GDD'], ['VFX', 'VFX'], ['Songs', 'Songs'], ['About', 'About']].map(([page, label]) => (
              <a key={page} href={`#${page}`} className={`nav-button ${activePage === page ? 'active' : ''}`}
                aria-current={activePage === page ? 'page' : undefined}
                onClick={() => { setActivePage(page); setMenuOpen(false); }}>
                {label}
              </a>
            ))}
          </nav>
        </div>

        {activePage === "home" && <HomePage />}

        {activePage === "SoloProject" && <SoloProjectPage onVideoPlay={stopBackgroundMusic} />}

        {activePage === "GDD" && <GDDPage />}

        {activePage === "VFX" && <VFXPage />}
        {activePage === "Songs" && (
          <SongsPage
            playSong={playSong}
            currentSongIndex={currentSongIndex}
            isPlaying={isPlaying}
          />
        )}

        {activePage === "About" && <AboutPage />}

        {songs.length > 0 && (
          <div
            className={`portfolio-player${playerDragging ? ' is-dragging' : ''}`}
            style={{
              '--player-offset-x': `${playerOffset.x}px`,
              '--player-offset-y': `${playerOffset.y}px`,
            }}
            onPointerDown={startPlayerDrag}
            onPointerMove={movePlayer}
            onPointerUp={stopPlayerDrag}
            onPointerCancel={stopPlayerDrag}
            title="Drag the cover or song details to move the player"
          >
            {songs[currentSongIndex].artwork ? (
              <img className="portfolio-artwork" data-player-drag-handle src={songs[currentSongIndex].artwork} alt="" />
            ) : (
              <div className="portfolio-artwork" data-player-drag-handle aria-hidden="true">♫</div>
            )}
            <div className="portfolio-track-info" data-player-drag-handle aria-live="polite">
              <strong>{songs[currentSongIndex].title}</strong>
              <span>{songs[currentSongIndex].artist || 'Artist not listed'}</span>
            </div>
            <button
              type="button"
              className="player-control player-play"
              onClick={() => playSong(currentSongIndex)}
              aria-label={isPlaying ? 'Pause playback' : 'Play playback'}
            >
              {isPlaying ? 'Ⅱ' : '▶'}
            </button>
            <span className="player-time" aria-live="off">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
            <input
              className="player-seek"
              type="range"
              min="0"
              max={duration || 0}
              step="0.1"
              value={Math.min(currentTime, duration)}
              onChange={seekSong}
              disabled={!duration}
              aria-label="Seek through song"
            />
            <button
              type="button"
              className="player-control player-icon-button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute playback' : 'Mute playback'}
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 9v6h4l5 4V5L7 9H3Z" fill="currentColor" />
                {isMuted
                  ? <path d="m16 9 5 6m0-6-5 6" fill="none" stroke="currentColor" strokeWidth="2" />
                  : <path d="M15 9a5 5 0 0 1 0 6m2-8a8 8 0 0 1 0 10" fill="none" stroke="currentColor" strokeWidth="2" />}
              </svg>
            </button>
            <div className="player-more-controls">
              <button
                type="button"
                className="player-control player-icon-button"
                onClick={() => setIsPlayerMenuOpen((open) => !open)}
                aria-label="More playback options"
                aria-expanded={isPlayerMenuOpen}
                title="More playback options"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="5" r="1.8" fill="currentColor" />
                  <circle cx="12" cy="12" r="1.8" fill="currentColor" />
                  <circle cx="12" cy="19" r="1.8" fill="currentColor" />
                </svg>
              </button>
              {isPlayerMenuOpen && (
                <div className="player-menu">
                  <label htmlFor="player-playback-rate">Playback speed</label>
                  <select id="player-playback-rate" value={playbackRate} onChange={changePlaybackRate}>
                    {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                      <option key={rate} value={rate}>{rate}x</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            <audio
              ref={musicPlayer}
              className="portfolio-audio-source"
              aria-label="Portfolio music controls"
              onPlaying={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
              onDurationChange={(event) => setDuration(event.currentTarget.duration)}
              onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
              onEnded={() => {
                setIsPlaying(false);
                playSong((currentSong.current + 1) % songs.length);
              }}
            />
          </div>
        )}

        {/* --- Footer (sticky) --- */}
        <footer className="footer">
          <div className="footer-left">
            <span className="footer-name">Go_Hei!Hei?,</span>
            <span className="footer-role"> IT Can Be Dev</span>
          </div>

          <div className="footer-center">
            <SocialIcons size={35} />
          </div>

          <div className="footer-right">
            <button
              className="back-to-top"
              onClick={handleBackToTop}
            >
              ↑ Top
            </button>
          </div>
        </footer>

      </div>
    </ThemeProvider>
  );
}
