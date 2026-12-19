// No await before open(): Chrome only allows it right after the click. A new time in the path makes a second click read the page again.
chrome.action.onClicked.addListener(({ id }) => {
  chrome.sidePanel.setOptions({ tabId: id, path: `panel.html?tab=${id}&time=${Date.now()}`, enabled: true });
  chrome.sidePanel.open({ tabId: id });
});
