import './style.css';

const screen = document.createElement('div');
screen.className = 'home-page open';
screen.innerHTML = `
  <main class="home-shell"><section class="home-hero"><div class="home-copy">
    <h1>2000</h1><p class="home-kicker">Hex Tetromino</p>
    <div class="home-actions">
      <button class="home-start" type="button">Play Game</button>
      <p class="home-load-status" role="status" hidden></p>
      <span class="home-hint">Keyboard (Space and arrow keys), mouse, and touch ready</span>
      <a class="home-portfolio">Back to portfolio</a>
    </div>
  </div></section></main>`;
screen.querySelector('.home-portfolio').href = `${import.meta.env.BASE_URL}#home`;
document.body.append(screen);

const play = screen.querySelector('.home-start');
const status = screen.querySelector('.home-load-status');
let gameReady;

play.addEventListener('click', async () => {
  play.disabled = true;
  play.textContent = 'Loading…';

  try {
    gameReady ??= import('./main.js').then(async (game) => {
      await game.levelReady;
      return game;
    });
    const game = await gameReady;
    game.startGame();
    screen.classList.remove('open');
    screen.hidden = true;
  } catch (error) {
    console.error(error);
    status.hidden = false;
    status.textContent = 'Could not load the game. Refresh the page to try again.';
    play.textContent = 'Game unavailable';
  }
});

window.addEventListener('hex-exit-to-home', () => {
  screen.hidden = false;
  screen.classList.add('open');
  play.disabled = false;
  play.textContent = 'Play Game';
  play.focus();
});
