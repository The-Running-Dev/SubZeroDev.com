// Composition — the part of the inline script that restores and wires the reader's theme and text
// size (`X10`, `X15`). One copy, used by the apex's script and the investors page's, so the two
// documents cannot disagree about what is stored or how the two controls behave.
//
// Plain vanilla JavaScript, written to sit inside the callers' own `try` block, after `var doc` and
// `var root` are declared. It defines `wireControls`, and it sets the stored theme and size on the root
// element at once, while the body is still empty, so the first paint already has them. Storage may be
// refused; the page is then dark and standard. Contains no backslash and no closing script sequence.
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

export const readingPreferencesScript = `${readingPreferenceSetup}
    function wireControls() {
      var themeButton = doc.querySelector('[data-control="theme"]');
      var sizeButton = doc.querySelector('[data-control="size"]');
      if (!themeButton || !sizeButton) return;
      function title(word) {
        return word.charAt(0).toUpperCase() + word.slice(1);
      }
      function next() {
        return SIZES[(SIZES.indexOf(size) + 1) % SIZES.length];
      }
      function paint() {
        themeButton.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
        themeButton.title = title(theme) + " theme";
        sizeButton.setAttribute("data-size", size);
        sizeButton.title = "Text size: " + title(size);
        sizeButton.setAttribute(
          "aria-label",
          "Text size: " + title(size) + ". Switch to " + next()
        );
      }
      themeButton.addEventListener("click", function () {
        theme = theme === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", theme);
        store("szd-theme", theme);
        paint();
      });
      sizeButton.addEventListener("click", function () {
        size = next();
        root.setAttribute("data-text-size", size);
        store("szd-text-size", size);
        paint();
      });
      paint();
      themeButton.hidden = false;
      sizeButton.hidden = false;
    }`;
