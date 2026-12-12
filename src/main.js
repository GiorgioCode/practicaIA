import './style.css';
import { objects } from './objects.js';

const $ = (selector) => document.querySelector(selector);
const themeSwitch = $('#theme-switch');

function applyTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeSwitch.setAttribute('aria-checked', String(dark));
  themeSwitch.title = dark ? 'Activar tema claro' : 'Activar tema oscuro';
  $('meta[name="theme-color"]').content = dark ? '#19231f' : '#efe8d8';
}

applyTheme(document.documentElement.dataset.theme);
themeSwitch.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(theme);
  try {
    localStorage.setItem('memotest-theme', theme);
  } catch { /* Cambiar el tema no depende del acceso al almacenamiento. */ }
});

const board = $('#board');
const totalSeconds = 5 * 60;
let players = 1;
let scores, currentPlayer, selected, matched, locked, ended, deadline, interval, revealTimeout;

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function updateScores() {
  $('#score-one').textContent = String(scores[0]).padStart(2, '0');
  $('#score-two').textContent = String(scores[1]).padStart(2, '0');
  $('#remaining').textContent = objects.length - matched;
  [$('#player-one'), $('#player-two')].forEach((panel, index) => {
    panel.classList.toggle('current', index === currentPlayer);
    panel.querySelector('.turn-label').textContent = index === currentPlayer ? (players === 1 ? 'Tu turno' : 'En juego') : 'En espera';
  });
}

function updateTime() {
  const seconds = deadline ? Math.max(0, Math.ceil((deadline - Date.now()) / 1000)) : totalSeconds;
  $('#time').textContent = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  $('.timer').classList.toggle('urgent', seconds <= 30);
  if (deadline && seconds === 0 && !ended) finish(false);
}

function finish(completed) {
  ended = true;
  clearInterval(interval);
  clearTimeout(revealTimeout);
  board.querySelectorAll('button').forEach((card) => { card.disabled = true; });
  $('#result-eyebrow').textContent = completed ? 'EL GABINETE ESTÁ COMPLETO' : 'EL TIEMPO HA TERMINADO';
  if (players === 1) {
    $('#result-title').textContent = completed ? '¡Una memoria de colección!' : 'Cada intento deja un recuerdo.';
    $('#result-description').textContent = `Encontraste ${scores[0]} de ${objects.length} pares.${completed ? ` Te quedaron ${$('#time').textContent} en el reloj.` : ' Probá de nuevo y descubrí los que faltan.'}`;
  } else {
    const tied = scores[0] === scores[1];
    $('#result-title').textContent = tied ? '¡Un empate memorable!' : `¡Ganó el jugador ${scores[0] > scores[1] ? 1 : 2}!`;
    $('#result-description').textContent = `Jugador 1: ${scores[0]} pares · Jugador 2: ${scores[1]} pares. ${completed ? 'Todos los objetos encontraron su pareja.' : 'El reloj cerró esta partida.'}`;
  }
  $('#status').textContent = 'Partida terminada. Podés empezar una nueva.';
  $('#result-dialog').showModal();
}

function choose(card, object) {
  if (ended || locked || card.classList.contains('revealed') || card.classList.contains('matched')) return;
  // Se comprueba el reloj también en cada interacción, incluso si la pestaña estuvo suspendida.
  updateTime();
  if (ended) return;
  if (!deadline) {
    deadline = Date.now() + totalSeconds * 1000;
    interval = setInterval(updateTime, 200);
  }
  card.classList.add('revealed');
  card.setAttribute('aria-label', object.name);
  card.setAttribute('aria-pressed', 'true');
  selected.push({ card, object });
  if (selected.length === 1) {
    $('#status').textContent = 'Ahora buscá su pareja.';
    return;
  }
  locked = true;
  const pair = selected;
  const isMatch = pair[0].object.id === pair[1].object.id;
  if (isMatch) {
    scores[currentPlayer]++;
    matched++;
    updateScores();
    $('#status').textContent = `¡Un par de ${object.name.toLowerCase()}! ${players === 2 ? 'Seguís jugando.' : 'Buen recuerdo.'}`;
  } else {
    $('#status').textContent = 'Guardá estos objetos en tu memoria…';
  }
  revealTimeout = setTimeout(() => {
    if (ended) return;
    pair.forEach(({ card }) => {
      if (isMatch) {
        card.classList.add('matched');
        card.disabled = true;
        card.setAttribute('aria-label', 'Par encontrado');
      } else {
        card.classList.remove('revealed');
        card.setAttribute('aria-label', `Carta ${card.dataset.position}, boca abajo`);
        card.setAttribute('aria-pressed', 'false');
      }
    });
    selected = [];
    locked = false;
    if (matched === objects.length) {
      updateTime();
      if (!ended) finish(true);
    } else if (!isMatch) {
      if (players === 2) currentPlayer = 1 - currentPlayer;
      updateScores();
      $('#status').textContent = players === 2 ? `Turno del jugador ${currentPlayer + 1}. Elegí una carta.` : 'Una pista más para la próxima. Seguí buscando.';
    }
  }, isMatch ? 550 : 1100);
}

function reset() {
  clearInterval(interval);
  clearTimeout(revealTimeout);
  $('#result-dialog').close();
  scores = [0, 0];
  currentPlayer = 0;
  selected = [];
  matched = 0;
  locked = false;
  ended = false;
  deadline = null;
  $('#player-two').hidden = players === 1;
  $('#player-one .player-label').textContent = players === 1 ? 'Tus pares' : 'Jugador 1';
  $('#status').textContent = 'Todo recuerdo empieza con una carta. Elegí la primera.';
  updateScores();
  updateTime();
  board.replaceChildren();
  shuffle([...objects, ...objects]).forEach((object, index) => {
    const card = document.createElement('button');
    card.className = 'card';
    card.dataset.position = index + 1;
    card.setAttribute('aria-label', `Carta ${index + 1}, boca abajo`);
    card.setAttribute('aria-pressed', 'false');
    card.innerHTML = `<span class="card-back" aria-hidden="true"><span class="card-seal">✦</span></span><span class="card-front" aria-hidden="true">${object.svg}<span>${object.name}</span></span>`;
    card.addEventListener('click', () => choose(card, object));
    board.append(card);
  });
}

document.querySelectorAll('.mode').forEach((button) => {
  button.addEventListener('click', () => {
    if (players === Number(button.dataset.players)) return;
    players = Number(button.dataset.players);
    document.querySelectorAll('.mode').forEach((mode) => {
      const active = mode === button;
      mode.classList.toggle('active', active);
      mode.setAttribute('aria-pressed', String(active));
    });
    reset();
  });
});
$('#restart').addEventListener('click', reset);
$('#play-again').addEventListener('click', reset);
$('#help-button').addEventListener('click', () => $('#help-dialog').showModal());
document.querySelectorAll('.close-dialog, .close-help').forEach((button) => button.addEventListener('click', () => $('#help-dialog').close()));
document.addEventListener('visibilitychange', () => { if (!ended) updateTime(); });
reset();
