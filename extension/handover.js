// Runs on ClearClause before its own scripts. Same handover as app/PasteBox.tsx: the page goes in sessionStorage under the slug.
// The panel passes it as the frame's name, the only channel readable this early.
if (window !== window.top && window.name) {
  sessionStorage.setItem(location.pathname.split("/").pop(), window.name);
  window.name = "";
}
