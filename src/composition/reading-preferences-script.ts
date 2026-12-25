// Composition — restores the reader's stored theme and text size before the first paint (`N4`). App
// writes it inline in each page's head; `ReadingControls` wires the two buttons.
//
// Plain vanilla JavaScript, written to sit after `var root` is declared. Storage may be refused; the
// page is then dark and standard. Contains no backslash and no closing script sequence.
export const readingPreferenceSetup = `    // ---- the reader's theme and text size -------------------------------
    //
    // Set on the root element now, while the body is still empty, so the
    // first paint already has them. Storage may be refused; the page is then
    // dark and standard.
    var THEMES = ["dark", "light"];
    var SIZES = ["standard", "large", "small"];
    function stored(key, allowed) {
      try {
        var value = window.localStorage.getItem(key);
        return allowed.indexOf(value) === -1 ? allowed[0] : value;
      } catch (refused) {
        return allowed[0];
      }
    }
    function store(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch (refused) {}
    }
    var theme = stored("szd-theme", THEMES);
    var size = stored("szd-text-size", SIZES);
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-text-size", size);`;
