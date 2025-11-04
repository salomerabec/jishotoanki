document.addEventListener("DOMContentLoaded", async () => {
  const deckInput = document.getElementById("deck");
  const modelInput = document.getElementById("model");
  const frontInput = document.getElementById("front");
  const backInput = document.getElementById("back");
  const status = document.getElementById("status");

  // 🔹 Charge les options existantes
  const saved = await browser.storage.local.get(["deck", "model", "front", "back"]);
  deckInput.value = saved.deck || "";
  modelInput.value = saved.model || "";
  frontInput.value = saved.front || "";
  backInput.value = saved.back || "";

  // 🔹 Sauvegarde à la demande
  document.getElementById("save").addEventListener("click", async () => {
    await browser.storage.local.set({
      deck: deckInput.value.trim(),
      model: modelInput.value.trim(),
      front: frontInput.value.trim(),
      back: backInput.value.trim(),
    });

    status.textContent = "✅ Sauvegardé !";
    setTimeout(() => (status.textContent = ""), 1500);
  });
});
