const grid = document.getElementById("appGrid");
const search = document.getElementById("search");
const resultText = document.getElementById("resultText");
const empty = document.getElementById("empty");
let activeCategory = "Semua";
let debounce;

function safeUrl(value) {
  try { const u = new URL(value); return ["http:", "https:"].includes(u.protocol) ? u.href : "#"; }
  catch { return "#"; }
}
function escapeHtml(value="") {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function badge(kind) {
  if (kind === "opensource") return ["OPEN-SOURCE","opensource"];
  if (kind === "authorized") return ["MOD BERIZIN","authorized"];
  return ["RESMI",""];
}
function render(items) {
  grid.innerHTML = "";
  document.getElementById("appCount").textContent = items.length;
  resultText.textContent = `${items.length} aplikasi ditemukan`;
  empty.classList.toggle("hidden", items.length !== 0);
  if (!items.length) return;
  for (const item of items) {
    const [kindLabel, kindClass] = badge(item.kind);
    const name = escapeHtml(item.name);
    const link = safeUrl(item.url);
    const letter = escapeHtml((item.name || "A").trim().charAt(0).toUpperCase());
    const card = document.createElement("article");
    card.className = "app-card";
    card.innerHTML = `<div class="card-top"><div class="app-icon">${letter}</div><div><h3>${name}</h3><span class="category">${escapeHtml(item.category)}</span></div></div>
      <p>${escapeHtml(item.description)}</p><div class="card-bottom"><span class="source-tag">${escapeHtml(item.source || "Sumber resmi")}</span><span class="kind ${kindClass}">${kindLabel}</span></div>
      <a class="get-link" href="${link}" target="_blank" rel="noopener noreferrer">Kunjungi sumber ↗</a>`;
    grid.appendChild(card);
  }
}
async function loadApps() {
  resultText.textContent = "Memuat katalog...";
  try {
    const params = new URLSearchParams({ q: search.value.trim(), category: activeCategory });
    const response = await fetch(`/api/apps?${params}`);
    if (!response.ok) throw new Error("API error");
    render(await response.json());
  } catch {
    grid.innerHTML = '<div class="loading">Katalog tidak dapat dimuat. Periksa koneksi lalu muat ulang halaman.</div>';
    resultText.textContent = "Koneksi bermasalah";
  }
}
search.addEventListener("input", () => { clearTimeout(debounce); debounce = setTimeout(loadApps, 250); });
document.getElementById("filters").addEventListener("click", e => {
  const btn = e.target.closest("button[data-category]");
  if (!btn) return;
  document.querySelectorAll(".filter").forEach(x => x.classList.remove("active"));
  btn.classList.add("active");
  activeCategory = btn.dataset.category;
  loadApps();
});
const modal = document.getElementById("adminModal");
document.getElementById("adminOpen").addEventListener("click", () => modal.classList.remove("hidden"));
document.getElementById("adminClose").addEventListener("click", () => modal.classList.add("hidden"));
modal.addEventListener("click", e => { if (e.target === modal) modal.classList.add("hidden"); });
document.getElementById("adminForm").addEventListener("submit", async e => {
  e.preventDefault();
  const msg = document.getElementById("adminMessage");
  msg.textContent = "Menyimpan...";
  const body = {
    name: document.getElementById("appName").value,
    category: document.getElementById("appCategory").value,
    description: document.getElementById("appDescription").value,
    url: document.getElementById("appUrl").value,
    source: document.getElementById("appSource").value || "Sumber resmi",
    kind: document.getElementById("appKind").value
  };
  try {
    const res = await fetch("/api/apps", {
      method:"POST", headers:{"Content-Type":"application/json","x-admin-key":document.getElementById("adminKey").value},
      body:JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Gagal menyimpan.");
    msg.textContent = "Berhasil ditambahkan ke katalog.";
    e.target.reset();
    loadApps();
  } catch (err) { msg.textContent = err.message; }
});
loadApps();
