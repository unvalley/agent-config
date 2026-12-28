// The page's own script; an experiment brings its own after it.

// The theme menu names the current choice and remembers it.
const menu = document.querySelector(".theme");
const root = document.documentElement;
const applyTheme = (choice) => {
  if (choice === "system") delete root.dataset.theme;
  else root.dataset.theme = choice;
  menu.querySelector("summary > span:last-of-type").textContent = choice;
};
const current = root.dataset.theme ?? "system";
menu.querySelector(`[value="${current}"]`).checked = true;
applyTheme(current);
menu.addEventListener("change", ({ target }) => {
  applyTheme(target.value);
  try {
    localStorage.setItem("theme", target.value);
  } catch {}
});
// A click picks and closes; the arrow keys (which only click the input) pick
// and stay open. A click outside or Escape closes.
document.addEventListener("click", ({ target }) => {
  if (target.closest(".theme summary") || target.tagName === "INPUT") return;
  setTimeout(() => {
    menu.open = false;
  });
});
menu.addEventListener("keydown", ({ key }) => {
  if (key !== "Escape") return;
  menu.open = false;
  menu.querySelector("summary").focus();
});

// A slider's track is filled up to its thumb. After setting a slider's value
// from a script, dispatch an "input" event on it.
const fill = (input) => {
  const { min, max, value } = input;
  const from = Number(min || 0);
  const share = (Number(value) - from) / (Number(max || 100) - from);
  input.style.setProperty("--fill", `${share * 100}%`);
};
for (const input of document.querySelectorAll('input[type="range"]')) {
  fill(input);
  input.addEventListener("input", () => fill(input));
}

// On a phone each cell shows its column's heading beside it.
for (const table of document.querySelectorAll("table")) {
  const heads = [...table.querySelectorAll("thead tr:last-child > *")];
  for (const row of table.querySelectorAll("tbody tr")) {
    [...row.cells].forEach((cell, index) => {
      cell.dataset.head ??= heads[index]?.textContent.trim() ?? "";
    });
  }
}
