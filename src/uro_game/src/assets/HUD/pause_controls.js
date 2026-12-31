import { createSoundButton } from "./sound_button.js";

export function createPauseControls({ onPause, onPlay, canPlay = () => true }) {
  let paused = false;
  const toolbar = document.createElement("div");
  toolbar.id = "game-playback-controls";
  toolbar.setAttribute("role", "group");
  toolbar.setAttribute("aria-label", "Game playback");
  const button = document.createElement("button");
  button.type = "button";
  const soundButton = createSoundButton();
  function render() {
    const label = paused ? "Resume game" : "Pause game";
    button.className = `playback-button ${paused ? "play" : "pause"}-button`;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.innerHTML = `<span aria-hidden="true" class="${paused ? "play" : "pause"}-symbol"></span>`;
  }
  button.addEventListener("click", () => {
    if (paused && !canPlay()) return;
    paused = !paused;
    setGameAudioPaused(paused);
    if (paused) onPause(); else onPlay();
    render(); button.blur();
  });
  const exit = document.createElement("a");
  const homeUrl = new URL(window.location.href);
  homeUrl.searchParams.delete("replay");
  homeUrl.searchParams.delete("result");
  exit.href = homeUrl.href;
  exit.className = "playback-button game-exit-button";
  exit.setAttribute("aria-label", "Exit to URO home");
  exit.title = "Exit to URO home";
  exit.innerHTML = '<svg aria-hidden="true" width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v16h-6M14 12H3m5-5-5 5 5 5"/></svg>';

  toolbar.append(soundButton, button, exit);
  document.body.append(toolbar);
  render();
  return { get paused() { return paused; } };
}
import { setGameAudioPaused } from "../sfx/sfx.js";

