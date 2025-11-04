document.getElementById("save").addEventListener("click", () => {
  browser.storage.local.set({
    deck: deck.value,
    model: model.value,
    front: front.value,
    back: back.value
  }, () => {
    status.textContent = "Enregistré !";
  });
});
