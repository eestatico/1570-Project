let lookupData = [];
const box = document.getElementById("ideasResults");

function showToast(m = "Saved") {
  const t = document.getElementById("toast");
  t.textContent = m;
  t.style.opacity = 1;
  t.style.visibility = "visible";
  setTimeout(() => {
    t.style.opacity = 0;
    setTimeout(() => t.style.visibility = "hidden", 500);
  }, 1600);
}

function plantCardHTML(p) {
  return `
    <div class="plant-card">
      ${p.image ? `<img src="${p.image}" alt="${p.name}">` : ""}
      <h3>${p.name || "Unknown"}</h3>
      <p><em>${p.scientific_name || ""}</em></p>
      <button class="primary" onclick='savePlant(${JSON.stringify(p)})'>Save</button>
    </div>
  `;
}

function render() {
  box.innerHTML = "";
  lookupData.forEach(p => (box.innerHTML += plantCardHTML(p)));
}

function savePlant(p) {
  fetch("/plants/save", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(p)
  })
    .then(() => showToast())
    .catch(() => showToast("Error"));
}

function runIdea(kind) {
  let q = "";
  if (kind === "herb") q = "herb";
  else if (kind === "veggie") q = "tomato";
  else if (kind === "pollinator") q = "lavender";
  else if (kind === "shade") q = "fern";
  else if (kind === "ornamental") q = "rose";

  box.innerHTML = `<p style="color:#c7d9cb;">Loading <b>${kind}</b> ideas…</p>`;

  fetch("/api/trefle/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ q })
  })
    .then(r => r.json())
    .then(list => {
      if (!list.length) {
        box.innerHTML = "<p style='color:#c7d9cb;'>No results</p>";
        return;
      }

      let f = list;

      if (kind === "herb") f = list.filter(p => p.raw?.edible || p.raw?.vegetable);
      else if (kind === "veggie") f = list.filter(p => p.raw?.vegetable);
      else if (kind === "pollinator") f = list.filter(p => (p.raw?.flower?.color || []).length > 0);
      else if (kind === "shade") f = list.filter(p => (p.raw?.growth?.light || 0) <= 4);
      else if (kind === "ornamental") f = list.filter(p => p.raw?.specifications?.toxicity === "none");

      if (!f.length) f = list;

      lookupData = f;
      box.innerHTML = `<p style="color:#a2b8a6;">Found ${f.length} matches</p>`;
      render();
    })
    .catch(() => {
      box.innerHTML = "<b style='color:#f5c979;'>Error fetching data</b>";
    });
}
