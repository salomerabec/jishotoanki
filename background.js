// background.js
browser.runtime.onInstalled.addListener(() => {
  browser.contextMenus.create({
    id: "lookup-jisho",
    title: "Rechercher sur Jisho",
    contexts: ["selection"]
  });
});

browser.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "lookup-jisho") return;
  const word = (info.selectionText || "").trim();
  if (!word) return;
browser.tabs.sendMessage(tab.id, { action: "lookup", word });

});


