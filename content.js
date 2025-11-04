let popup = null;
let lastWord = null;

document.addEventListener("mouseup", async (e) => {
  const selection = window.getSelection().toString().trim();

  if (!selection || !/[\u3000-\u30FF\u4E00-\u9FFF]/.test(selection)) return;
  if (selection === lastWord && popup) return;
  lastWord = selection;

  if (popup) popup.remove();

  try {
    const res = await fetch(`https://jisho.org/api/v1/search/words?keyword=${encodeURIComponent(selection)}`);
    const data = await res.json();
    const entry = data.data[0];
    if (!entry) return;

    const jap = entry.japanese[0];
    const reading = jap.reading ? `【${jap.reading}】` : '';
    
    // Chaque définition a sa propre puce
    const meanings = entry.senses
      .map(s => s.english_definitions.join(", "))
      .map(def => `• ${def}`)
      .join("<br>");

    popup = document.createElement("div");
    popup.id = "jisho-popup";
    Object.assign(popup.style, {
      position: "absolute",
      top: e.pageY + 10 + "px",
      left: e.pageX + 10 + "px",
      background: "white",
      border: "1px solid #ccc",
      borderRadius: "8px",
      padding: "10px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
      zIndex: 9999,
      fontSize: "14px",
      maxWidth: "280px"
    });

    popup.innerHTML = `
      <strong>${selection}</strong>
      <div id="reading">${reading}</div>
      <div id="meanings">${meanings}</div>
      <button id="add-btn">➕ Ajouter à Anki</button>
      <div id="status"></div>
    `;

    document.body.appendChild(popup);

    // Stocker la carte
    window.currentCard = {
      front: `${selection}${reading}`,
      back: meanings
    };

    const elStatus = popup.querySelector("#status");
    const addBtn = popup.querySelector("#add-btn");

    addBtn.onclick = async () => {
      elStatus.textContent = "Envoi à Anki…";
      const opts = await browser.storage.local.get(["deck", "model", "front", "back"]);

      // Vérification doublon
      const check = await fetch('http://127.0.0.1:8765', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'findNotes',
          version: 6,
          params: { query: `"Front:${window.currentCard.front}"` }
        })
      });
      const found = await check.json();
      if (found.result && found.result.length > 0) {
        elStatus.textContent = "⚠️ Déjà présent dans Anki.";
        return;
      }

      const payload = {
        action: "addNote",
        version: 6,
        params: {
          note: {
            deckName: opts.deck || "Default",
            modelName: opts.model || "Basic",
            fields: {
              [opts.front || "Front"]: window.currentCard.front,
              [opts.back || "Back"]: window.currentCard.back
            },
            options: { allowDuplicate: false },
            tags: ["jisho-ext"]
          }
        }
      };

      try {
        const r = await fetch("http://127.0.0.1:8765", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const j = await r.json();
        elStatus.textContent = j.error ? "Erreur Anki: " + j.error : "Carte ajoutée ✅";
      } catch {
        elStatus.textContent = "⚠️ Impossible de joindre AnkiConnect.";
      }
    };

    // Fermer la popup quand la souris quitte
    popup.addEventListener("mouseleave", () => {
      popup.remove();
      popup = null;
      lastWord = null;
    });

  } catch (err) {
    console.error("Erreur Jisho:", err);
  }
});
