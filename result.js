// result.js
(async () => {
  const word = decodeURIComponent(location.hash.slice(1) || '').trim();
  const elWord = document.getElementById('word');
  const elReading = document.getElementById('reading');
  const elMeanings = document.getElementById('meanings');
  const elStatus = document.getElementById('status');
  elWord.textContent = word || 'Aucun mot fourni';

  if (!word) return;

  const API = `https://jisho.org/api/v1/search/words?keyword=${encodeURIComponent(word)}`;

  try {
    const res = await fetch(API);
    const data = await res.json();
    const entry = data.data && data.data[0];
    if (!entry) {
      elMeanings.textContent = 'Aucune entrée trouvée sur Jisho.';
      return;
    }
    const jap = entry.japanese && entry.japanese[0];
    const reading = jap && jap.reading ? jap.reading : '';
    const senses = entry.senses && entry.senses[0] ? entry.senses[0].english_definitions : [];
    elReading.textContent = reading ? `【${reading}】` : '';
    elMeanings.textContent = senses.join('; ');
    // stocke la carte à envoyer
    window.currentCard = {
      front: `${word}${reading ? '【' + reading + '】' : ''}`,
      back: senses.join('<br>') || '—'
    };
  } catch (err) {
    elMeanings.textContent = 'Erreur lors de la requête à Jisho: ' + err.message;
  }

  document.getElementById('add-btn').addEventListener('click', async () => {
    elStatus.textContent = 'Envoi à Anki…';
    const payload = {
      action: "addNote",
      version: 6,
      params: {
        note: {
          deckName: "test",
          modelName: "Basique",
          fields: {
            Recto: window.currentCard.front,
            Verso: window.currentCard.back
          },
          options: { allowDuplicate: false },
          tags: ["from-jisho-ext"]
        }
      }
    };
    try {
      const r = await fetch('http://127.0.0.1:8765', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const j = await r.json();
      if (j.error) elStatus.textContent = 'Erreur Anki: ' + j.error;
      else elStatus.textContent = 'Carte ajoutée (id: ' + j.result + ')';
    } catch (e) {
      elStatus.textContent = 'Impossible de joindre Anki. Vérifie Anki Desktop + AnkiConnect.';
    }
  });
})();
