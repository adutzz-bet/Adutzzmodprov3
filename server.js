const express = require("express");
const path = require("path");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes("localhost") ? false : { rejectUnauthorized: false }
    })
  : null;

app.use(express.json({ limit: "200kb" }));
app.use(express.static(path.join(__dirname, "public")));

const seed = [
  ["WhatsApp", "Komunikasi", "Aplikasi pesan dan panggilan.", "https://play.google.com/store/apps/details?id=com.whatsapp", "Google Play", "official"],
  ["Telegram", "Komunikasi", "Aplikasi pesan berbasis cloud.", "https://play.google.com/store/apps/details?id=org.telegram.messenger", "Google Play", "official"],
  ["Spotify", "Musik", "Streaming musik dan podcast.", "https://play.google.com/store/apps/details?id=com.spotify.music", "Google Play", "official"],
  ["VLC", "Video", "Pemutar media open-source.", "https://play.google.com/store/apps/details?id=org.videolan.vlc", "Google Play", "opensource"],
  ["Firefox", "Browser", "Browser web open-source.", "https://play.google.com/store/apps/details?id=org.mozilla.firefox", "Google Play", "opensource"],
  ["Signal", "Komunikasi", "Pesan privat dengan enkripsi end-to-end.", "https://play.google.com/store/apps/details?id=org.thoughtcrime.securesms", "Google Play", "official"],
  ["K-9 Mail", "Produktivitas", "Aplikasi email open-source.", "https://play.google.com/store/apps/details?id= ik.k9", "F-Droid / Google Play", "opensource"],
  ["NewPipe", "Video", "Pemutar media open-source; unduh hanya dari sumber proyek resmi.", "https://github.com/TeamNewPipe/NewPipe", "GitHub resmi", "opensource"],
  ["Aplikasi MOD berizin", "MOD Legal", "Contoh entri. Tambahkan aplikasi yang memang mendapat izin distribusi.", "https://example.com", "Sumber berizin", "authorized"]
];

async function initDb() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS apps (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      url TEXT NOT NULL,
      source TEXT NOT NULL DEFAULT 'Sumber resmi',
      kind TEXT NOT NULL DEFAULT 'official',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  const { rows } = await pool.query("SELECT COUNT(*)::int AS n FROM apps");
  if (rows[0].n === 0) {
    for (const item of seed) {
      await pool.query(
        "INSERT INTO apps (name, category, description, url, source, kind) VALUES ($1,$2,$3,$4,$5,$6)",
        item
      );
    }
  }
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, database: Boolean(pool), name: "AdutzzModpro V3" });
});

app.get("/api/apps", async (req, res) => {
  try {
    const q = String(req.query.q || "").trim().slice(0, 100);
    const category = String(req.query.category || "Semua").trim();
    if (!pool) {
      let rows = seed.map((x, i) => ({ id: i + 1, name:x[0], category:x[1], description:x[2], url:x[3], source:x[4], kind:x[5] }));
      if (category !== "Semua") rows = rows.filter(x => x.category === category);
      if (q) rows = rows.filter(x => (x.name+" "+x.category+" "+x.description).toLowerCase().includes(q.toLowerCase()));
      return res.json(rows);
    }
    const values = [];
    let where = [];
    if (q) {
      values.push(`%${q}%`);
      where.push(`(name ILIKE $${values.length} OR category ILIKE $${values.length} OR description ILIKE $${values.length})`);
    }
    if (category && category !== "Semua") {
      values.push(category);
      where.push(`category = $${values.length}`);
    }
    const sql = "SELECT id,name,category,description,url,source,kind FROM apps " +
      (where.length ? "WHERE " + where.join(" AND ") : "") + " ORDER BY name ASC LIMIT 200";
    const { rows } = await pool.query(sql, values);
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Gagal mengambil katalog." });
  }
});

app.post("/api/apps", async (req, res) => {
  const key = req.get("x-admin-key");
  if (!process.env.ADMIN_KEY || key !== process.env.ADMIN_KEY) {
    return res.status(401).json({ error: "Kunci admin salah atau belum disetel." });
  }
  const { name, category, description, url, source, kind } = req.body || {};
  if (![name, category, url].every(v => typeof v === "string" && v.trim())) {
    return res.status(400).json({ error: "Nama, kategori, dan URL wajib diisi." });
  }
  try {
    const parsed = new URL(url);
    if (!["https:", "http:"].includes(parsed.protocol)) throw new Error("protocol");
    const item = [name.trim().slice(0,80), category.trim().slice(0,40),
      String(description || "").trim().slice(0,500), parsed.href,
      String(source || "Sumber resmi").trim().slice(0,80),
      ["official","opensource","authorized"].includes(kind) ? kind : "official"];
    if (!pool) {
      return res.status(503).json({ error: "Database belum tersambung. Tambahkan PostgreSQL di Render." });
    }
    const { rows } = await pool.query(
      "INSERT INTO apps (name,category,description,url,source,kind) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id,name,category,description,url,source,kind",
      item
    );
    res.status(201).json(rows[0]);
  } catch (e) {
    if (e.message === "protocol") return res.status(400).json({ error: "URL harus http atau https." });
    console.error(e);
    res.status(500).json({ error: "Gagal menyimpan aplikasi." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

initDb().then(() => {
  app.listen(PORT, () => console.log(`AdutzzModpro V3 berjalan di port ${PORT}`));
}).catch(err => {
  console.error("Database initialization failed:", err);
  process.exit(1);
});
