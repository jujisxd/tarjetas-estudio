import './style.css'

// State management
const state = {
  cards: JSON.parse(localStorage.getItem('flashcards')) || [],
  currentView: 'add', // 'add' or 'study'
  studyIndex: 0,
  isFlipped: false
};

// Icon components (simple SVG strings)
const Icons = {
  trash: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/></svg>`,
  prev: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 16 16"><path fill-rule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z"/></svg>`,
  next: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 16 16"><path fill-rule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"/></svg>`
};

const app = document.querySelector('#app');

// Initial Render Structure
function initApp() {
  app.innerHTML = `
    <div class="container">
      <header>
        <h1>FlashCard Master</h1>
        <nav>
          <button id="nav-add" class="nav-btn active">Editor</button>
          <button id="nav-study" class="nav-btn">Estudiar</button>
        </nav>
      </header>
      
      <!-- Add View -->
      <div id="view-add" class="view active">
        <div class="data-controls">
          <button id="btn-export" class="btn-secondary">⬇ Exportar Mazo</button>
          <button id="btn-import" class="btn-secondary">⬆ Importar Mazo</button>
          <input type="file" id="file-import" accept=".json" style="display: none">
        </div>

        <div class="card-form">
          <div class="input-group">
            <label>Pregunta</label>
            <input type="text" id="input-q" placeholder="Ej: ¿Qué es el DOM?" autocomplete="off">
          </div>
          <div class="input-group">
            <label>Respuesta</label>
            <textarea id="input-a" placeholder="Es una representación del documento como un grupo de nodos y objetos..."></textarea>
          </div>
          <button id="btn-add" class="btn-primary">Añadir Tarjeta</button>
        </div>
        <div class="cards-list" id="cards-list">
          <!-- List items injected here -->
        </div>
      </div>

      <!-- Study View -->
      <div id="view-study" class="view">
        <div class="study-container">
          <div class="scene" id="card-scene">
            <div class="card" id="flashcard">
              <div class="card-face card-face--front">
                <div id="card-front-text">?</div>
                <div class="hint-text">Click para voltear</div>
              </div>
              <div class="card-face card-face--back">
                <div id="card-back-text">Respuesta</div>
              </div>
            </div>
          </div>
          <div class="study-controls">
            <button id="btn-prev" class="control-btn">${Icons.prev}</button>
            <div class="counter" id="counter">1 / 10</div>
            <button id="btn-next" class="control-btn">${Icons.next}</button>
          </div>
        </div>
      </div>
    </div>
  `;

  bindEvents();
  renderList();
  updateView();
}

function bindEvents() {
  // Navigation
  document.getElementById('nav-add').addEventListener('click', () => setView('add'));
  document.getElementById('nav-study').addEventListener('click', () => setView('study'));

  // Add Card
  document.getElementById('btn-add').addEventListener('click', addCard);

  // Data Controls
  document.getElementById('btn-export').addEventListener('click', exportData);
  document.getElementById('btn-import').addEventListener('click', () => document.getElementById('file-import').click());
  document.getElementById('file-import').addEventListener('change', importData);

  // Study Controls
  document.getElementById('card-scene').addEventListener('click', toggleFlip);
  document.getElementById('btn-prev').addEventListener('click', () => changeCard(-1));
  document.getElementById('btn-next').addEventListener('click', () => changeCard(1));

  // Enter key support for input
  document.getElementById('input-q').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('input-a').focus();
  });
  // Ctrl+Enter to submit
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      if (state.currentView === 'add') addCard();
    }
    // Arrow keys for study
    if (state.currentView === 'study') {
      if (e.key === 'ArrowLeft') changeCard(-1);
      if (e.key === 'ArrowRight') changeCard(1);
      if (e.key === ' ' || e.key === 'Enter') toggleFlip();
    }
  });
}

function setView(view) {
  state.currentView = view;
  state.isFlipped = false;
  state.studyIndex = 0; // Reset to beginning when entering study mode? Optional.

  // UI Updates
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`nav-${view}`).classList.add('active');

  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(`view-${view}`).classList.add('active');

  if (view === 'study') {
    renderStudyCard();
  }
}

function addCard() {
  const qInput = document.getElementById('input-q');
  const aInput = document.getElementById('input-a');

  const q = qInput.value.trim();
  const a = aInput.value.trim();

  if (!q || !a) {
    alert('Por favor completa ambos campos');
    return;
  }

  state.cards.push({ id: Date.now(), q, a });
  saveData();

  qInput.value = '';
  aInput.value = '';
  qInput.focus();

  renderList();
}

function removeCard(id) {
  state.cards = state.cards.filter(c => c.id !== id);
  saveData();
  renderList();
}

function saveData() {
  localStorage.setItem('flashcards', JSON.stringify(state.cards));
}

function renderList() {
  const list = document.getElementById('cards-list');
  list.innerHTML = '';

  [...state.cards].reverse().forEach(card => {
    const item = document.createElement('div');
    item.className = 'list-item';
    item.innerHTML = `
      <div class="item-content">
        <strong>${escapeHtml(card.q)}</strong>
        <span>${escapeHtml(card.a)}</span>
      </div>
      <button class="delete-btn" data-id="${card.id}">${Icons.trash}</button>
    `;

    // Bind delete (doing it here to avoid global delegation issues logic for simplicity)
    item.querySelector('.delete-btn').addEventListener('click', () => removeCard(card.id));

    list.appendChild(item);
  });
}

function renderStudyCard() {
  const container = document.querySelector('.study-container');
  const emptyState = document.querySelector('.empty-state');

  // Handle empty state if logic already exists or create it
  if (state.cards.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h2>No hay tarjetas 🧐</h2>
        <p>Añade algunas preguntas en el editor para empezar.</p>
        <button class="btn-primary" style="margin-top:1rem; width:auto;" onclick="document.getElementById('nav-add').click()">Ir al Editor</button>
      </div>
    `;
    return;
  }

  // Re-render container structure if it was replaced by empty state
  if (!document.getElementById('card-scene')) {
    // Basic restore (simplified for this demo)
    // In a real app, I'd have a separate empty-view container
    // Let's just reload the whole app structure or re-inject partial
    initApp();
    setView('study');
    return;
  }

  // Clamping index
  if (state.studyIndex < 0) state.studyIndex = 0;
  if (state.studyIndex >= state.cards.length) state.studyIndex = state.cards.length - 1;

  const card = state.cards[state.studyIndex];
  const cardEl = document.getElementById('flashcard');

  // Reset flip
  state.isFlipped = false;
  cardEl.classList.remove('is-flipped');

  // Update content
  document.getElementById('card-front-text').textContent = card.q;
  document.getElementById('card-back-text').textContent = card.a;

  // Update counter
  document.getElementById('counter').textContent = `${state.studyIndex + 1} / ${state.cards.length}`;

  // Update buttons
  document.getElementById('btn-prev').disabled = state.studyIndex === 0;
  document.getElementById('btn-next').disabled = state.studyIndex === state.cards.length - 1;
}

function toggleFlip() {
  if (state.cards.length === 0) return;
  state.isFlipped = !state.isFlipped;
  const cardEl = document.getElementById('flashcard');
  if (state.isFlipped) {
    cardEl.classList.add('is-flipped');
  } else {
    cardEl.classList.remove('is-flipped');
  }
}

function changeCard(delta) {
  const newIndex = state.studyIndex + delta;
  if (newIndex >= 0 && newIndex < state.cards.length) {
    state.studyIndex = newIndex;
    renderStudyCard();
  }
}

function exportData() {
  if (state.cards.length === 0) {
    alert('No hay tarjetas para exportar');
    return;
  }
  const dataStr = JSON.stringify(state.cards, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `flashcards_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function importData(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = JSON.parse(event.target.result);
      if (Array.isArray(data)) {
        // Basic validation: check if items have q and a
        const valid = data.every(item => item && typeof item.q === 'string' && typeof item.a === 'string');
        if (!valid) throw new Error('Formato inválido');

        if (confirm(`Se han encontrado ${data.length} tarjetas. ¿Quieres reemplazar las actuales (OK) o añadirlas (Cancelar)?`)) {
          state.cards = data;
        } else {
          // Merge: make sure IDs are unique if we care, or just push.
          // Since we use Date.now() for IDs, imported IDs might clash or be old. 
          // Let's re-generate IDs for imported items to be safe if we append.
          const newCards = data.map(c => ({ ...c, id: Date.now() + Math.random() }));
          state.cards = [...state.cards, ...newCards];
        }

        saveData();
        renderList();
        alert('Importación completada con éxito');
      } else {
        alert('El archivo no tiene el formato correcto');
      }
    } catch (err) {
      console.error(err);
      alert('Error al leer el archivo JSON: ' + err.message);
    }
    // Clear input so same file can be selected again if needed
    e.target.value = '';
  };
  reader.readAsText(file);
}

function updateView() {
  setView(state.currentView);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Start
initApp();
