function showToast(message) {
  const t = document.getElementById("toast");
  t.textContent = message || "Updated";
  t.style.opacity = 1;
  t.style.visibility = "visible";
  setTimeout(() => {
    t.style.opacity = 0;
    setTimeout(() => t.style.visibility = "hidden", 500);
  }, 1600);
}

function noteKeyForPlant(plant) {
  return "plantNote_" + (plant._id || plant.scientific_name || plant.name || "unknown");
}

function loadNoteForPlant(plant) {
  return localStorage.getItem(noteKeyForPlant(plant)) || "";
}

function saveNoteForPlant(key, value) {
  localStorage.setItem(key, value || "");
  showToast("Note saved");
}

function plantCardHTML(p) {
  const key = noteKeyForPlant(p);
  const note = loadNoteForPlant(p).replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const metaLine = [p.scientific_name, p.family ? "Family: " + p.family : null]
    .filter(Boolean)
    .join(" · ");

  return `
    <div class="plant-card">
      ${p.image ? `<img src="${p.image}" alt="${p.name || "Plant"}">` : ""}
      <h3>${p.name || "Unnamed plant"}</h3>
      ${metaLine ? `<p>${metaLine}</p>` : ""}
      <div class="plant-card-footer">
        <span class="pill-tag">Saved</span>
        <button class="secondary" type="button" onclick="removePlant('${p._id}')">Remove</button>
      </div>

      <div class="notes-label">Notes</div>
      <textarea class="note-textarea" data-note-key="${key}" onblur="handleNoteBlur(this)">${note}</textarea>
    </div>`;
}

function renderSaved(list) {
  const box = document.getElementById("savedContainer");
  const label = document.getElementById("savedCountLabel");

  label.textContent = list.length === 1 ? "1 plant" : list.length + " plants";

  if (!list.length) {
    box.innerHTML = `<p class="helper">No saved plants yet. Add some from Lookup.</p>`;
    return;
  }

  box.innerHTML = list.map(plantCardHTML).join("");
}

function loadSaved() {
  fetch("/plants/saved")
    .then(r => r.json())
    .then(list => renderSaved(Array.isArray(list) ? list : []))
    .catch(() => {
      document.getElementById("savedCountLabel").textContent = "Error";
      document.getElementById("savedContainer").innerHTML =
        "<p class='error'>Could not load saved plants.</p>";
    });
}

function removePlant(id) {
  if (!id) return;
  fetch("/plants/" + id, { method: "DELETE" })
    .then(r => {
      if (!r.ok) throw new Error();
      showToast("Removed from saved");
      loadSaved();
    })
    .catch(() => showToast("Error removing plant"));
}

function handleNoteBlur(textarea) {
  saveNoteForPlant(textarea.getAttribute("data-note-key"), textarea.value);
}

loadSaved();
