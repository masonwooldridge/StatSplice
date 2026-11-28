import {act, complete, current, display, fresh, restore, save, total} from './draft-engine.js';
import {CATEGORIES} from './nba-stat-rules.js';
import {stat} from './v6-stats.js';

const board = document.querySelector('#board');
const status = document.querySelector('#status');
const reroll = document.querySelector('#reroll');
const reset = document.querySelector('#reset');
const replay = document.querySelector('#replay');
let warning = '';
let game = readGame();

function readGame() {
  try {
    if (location.hash) return restore(JSON.parse(decodeURIComponent(location.hash.slice(1))));
  } catch {
    warning = 'Could not load that replay. Started a fresh draft. ';
  }
  return fresh(2026, 'visible');
}

function advance(action) {
  game = act(game, action);
  warning = '';
  render();
}

function render() {
  const player = current(game);
  const count = Object.keys(game.picks).length;
  status.textContent = warning + (player
    ? player.name + ' · ' + count + '/10 picks'
    : 'Draft complete: ' + total(game).toFixed(2) + ' / 110 points');
  reroll.disabled = complete(game) || game.rerolled;
  replay.hidden = !count && !game.rerolled;
  replay.href = '#' + encodeURIComponent(JSON.stringify(save(game)));
  const priorKey = document.activeElement?.dataset.key;
  board.replaceChildren(...CATEGORIES.map(({key, label, unit}) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    const isFilled = Boolean(game.picks[key]);
    button.type = 'button';
    button.dataset.key = key;
    button.disabled = isFilled || !player || !stat(player, key).assignable;
    button.textContent = label + ': ' + (isFilled ? 'Filled' : player ? display(player, key) : '—');
    button.title = unit;
    button.onclick = () => advance({type:'pick', key});
    item.append(button);
    return item;
  }));
  if (priorKey) (board.querySelector('button:not(:disabled)') ?? reset).focus();
}
reroll.onclick = () => {
  advance({type:'reroll'});
  board.querySelector('button:not(:disabled)')?.focus();
};
reset.onclick = () => {
  history.replaceState(null, '', location.pathname + location.search);
  warning = '';
  game = fresh(crypto.getRandomValues(new Uint32Array(1))[0], 'visible');
  render();
};
addEventListener('hashchange', () => {
  warning = '';
  game = readGame();
  render();
});
render();
