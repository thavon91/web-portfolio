import { installButtonSounds, startIntroMusic } from './assets/sfx/sfx.js';
import { createSoundButton } from './assets/HUD/sound_button.js';

const startButton = document.querySelector('#start-game');
const startRow = document.createElement('div');
startRow.id = 'home-start-row';
const exitLink = document.createElement('a');
exitLink.id = 'home-exit-button';
exitLink.href = new URL('../#home', window.location.href).href;
exitLink.title = 'Back to portfolio';
exitLink.setAttribute('aria-label', 'Back to portfolio');
exitLink.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v16h-6M14 12H3m5-5-5 5 5 5"/></svg>';

const soundButton = createSoundButton();
soundButton.id = 'home-sound-button';
startButton.before(startRow);
startRow.append(exitLink, startButton, soundButton);
installButtonSounds();

if (!document.documentElement.classList.contains('replaying')) startIntroMusic();
startButton.addEventListener('click', () => soundButton.dispose(), { once: true });

try {
  await import('./main.js');
} catch (error) {
  console.error(error);
  document.documentElement.classList.remove('replaying');
  document.querySelector('#home-status').textContent = 'Could not load the game. Refresh the page to try again.';
  startButton.textContent = 'Game unavailable';
}
