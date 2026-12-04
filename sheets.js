// Mengirim data form baru ke Google Sheets
async function sendToGoogleSheets(payload) {
  if (!CONFIG.GOOGLE_SCRIPT_URL || CONFIG.GOOGLE_SCRIPT_URL.includes("PASTE_URL")) {
    console.warn("URL Google Sheets belum dipasang, data disimpan lokal sementara.");
    return;
  }
  try {
    await fetch(CONFIG.GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.error("Gagal mengirim ke Google Sheets:", err);
  }
}

// Mengambil data terbaru dari Google Sheets
async function fetchFromGoogleSheets() {
  if (!CONFIG.GOOGLE_SCRIPT_URL || CONFIG.GOOGLE_SCRIPT_URL.includes("PASTE_URL")) {
    return null;
  }
  try {
    const res = await fetch(CONFIG.GOOGLE_SCRIPT_URL);
    return await res.json();
  } catch (err) {
    console.error("Gagal mengambil data Sheets:", err);
    return null;
  }
}