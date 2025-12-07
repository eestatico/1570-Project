let lookupData = [];
const box = document.getElementById("lookupResults");
const input = document.getElementById("lookupInput");
const btn = document.getElementById("lookupBtn");
const toast = document.getElementById("toast");

function showToast(msg) {
  toast.textContent = msg || "Saved";
  toast.style.opacity = 1;
  toast.style.visibility = "visible";
  setTimeout(() => {
    toast.style.opacity = 0;
    setTimeout(() => (toast.style.visibility = "hidden"), 500);
  }, 1600);
}

function renderLookup() {
  if (!lookupData.length) {
    box.innerHTML = '<p class="hint">No results. Try a new search.</p>';
    return;
  }

  const header = `
    <div class="results-header">
      <span><strong>${lookupData.length}</strong> result${lookupData.length === 1 ? "" : "s"}</span>
      <span>Save the ones you like.</span>
    </div>`;

  const cards = lookupData
    .map((p, i) => {
      const img = p.image
        ? `<img src="${p.image}" alt="${p.name || "Plant"}">`
        : "";
      const sci = p.scientific_name || "";

      return `
        <div class="plant-card">
          ${img}
          <h3>${p.name || "Unknown"}</h3>
          <p>${sci ? `<em>${sci}</em>` : ""}</p>
          <div class="card-footer">
            <span class="pill-tag">Trefle result</span>
            <button class="primary" type="button" onclick="savePlant(${i})">Save</button>
          </div>
        </div>`;
    })
    .join("");

  box.innerHTML = header + `<div class="results-grid">${cards}</div>`;
}

function savePlant(index) {
  const p = lookupData[index];
  if (!p) return;

  fetch("/plants/save", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(p),
  }).then((r) =>
    r.ok ? showToast("Plant saved") : showToast("Save error")
  );
}

function liveSuggest() {
  const q = input.value.trim();
  const sBox = document.getElementById("suggestionBox");

  if (!q) {
    sBox.textContent = "";
    return;
  }

  sBox.innerHTML = "<em>Checking…</em>";

  fetch("/api/trefle/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ q }),
  })
    .then((r) => r.json())
    .then((list) => {
      if (!Array.isArray(list) || !list.length) {
        sBox.textContent = "No quick suggestions.";
        return;
      }
      sBox.innerHTML = `Top match: <strong>${list[0].name}</strong>`;
    })
    .catch(() => (sBox.textContent = "Couldn’t fetch suggestions."));
}

function searchPlant() {
  const q = input.value.trim();

  if (!q) {
    box.innerHTML = '<p class="hint">Enter a plant name to start.</p>';
    return;
  }

  btn.disabled = true;
  const oldLabel = btn.textContent;
  btn.textContent = "Searching…";

  box.innerHTML = `<p class="searching-text">Searching <strong>${q}</strong>…</p>`;

  fetch("/api/trefle/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ q }),
  })
    .then((r) => r.json())
    .then((list) => {
      btn.disabled = false;
      btn.textContent = oldLabel;

      if (!Array.isArray(list) || !list.length) {
        lookupData = [];
        box.innerHTML = `<p class="searching-text">No plants found for “${q}”.</p>`;
        return;
      }

      lookupData = list;
      renderLookup();
    })
    .catch(() => {
      btn.disabled = false;
      btn.textContent = oldLabel;
      box.innerHTML =
        "<b class='error-text'>Search failed. Try again.</b>";
    });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && document.activeElement.id === "lookupInput") {
    e.preventDefault();
    searchPlant();
  }
});
