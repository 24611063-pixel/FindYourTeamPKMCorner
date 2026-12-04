let state = {
  tab: "ketua",
  page: 1,
  data: JSON.parse(localStorage.getItem("pkm_team_data")) || [
    {
      id: 1, role: "ketua", nama: "Rizky Pratama", nim: "23523012",
      fakultas: "Fakultas Teknologi Industri (FTI)", prodi: "Informatika",
      skema: "PKM-KC (Karsa Cipta)", slot: 2,
      ide: "Sistem Deteksi Dini Kualitas Air Sungai Berbasis IoT",
      kriteria: "1 FBE (Analisis Bisnis/RAB) & 1 FMIPA (Kimia Lingkungan)",
      wa: "6281234567890", status: "Aktif"
    },
    {
      id: 2, role: "volunteer", nama: "Nabila Azzahra", nim: "24311045",
      fakultas: "Fakultas Bisnis dan Ekonomika (FBE)", prodi: "Akuntansi",
      skema: "PKM-K (Kewirausahaan)", skill: "Keuangan, RAB, & Pitch Deck",
      bio: "Siap bantu menyusun kelayakan finansial dan desain presentasi tim.",
      wa: "6281298765432", status: "Aktif"
    }
  ]
};

// Inisialisasi Dropdown saat halaman dimuat
window.onload = () => {
  populateSelect("select-fakultas-ketua", CONFIG.FAKULTAS_UII, "Pilih Fakultas");
  populateSelect("select-fakultas-vol", CONFIG.FAKULTAS_UII, "Pilih Fakultas");
  populateSelect("select-skema-ketua", CONFIG.SKEMA_PKM, "Pilih Skema PKM");
  populateSelect("select-skema-vol", CONFIG.SKEMA_PKM, "Pilih Skema PKM");
  populateSelect("filter-fakultas", CONFIG.FAKULTAS_UII, "Semua Fakultas");
  populateSelect("filter-skema", CONFIG.SKEMA_PKM, "Semua Skema");
  syncFromSheets();
};

function populateSelect(id, items, placeholder) {
  const el = document.getElementById(id);
  el.innerHTML = `<option value="">${placeholder}</option>` +
    items.map(i => `<option value="${i}">${i}</option>`).join("");
}

function goToSlide(slideId) {
  document.querySelectorAll(".slide").forEach(s => {
    s.classList.add("hidden");
    s.classList.remove("active");
  });
  const target = document.getElementById(slideId);
  target.classList.remove("hidden");
  target.classList.add("active");
}

function openDirectory(tabName) {
  state.tab = tabName;
  state.page = 1;
  goToSlide("slide-directory");
  switchDirTab(tabName);
}

function switchDirTab(tabName) {
  state.tab = tabName;
  state.page = 1;
  document.getElementById("tab-ketua").className = tabName === "ketua"
    ? "px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-400 text-[#4E060B] cursor-pointer"
    : "px-4 py-1.5 rounded-lg text-xs font-bold text-white cursor-pointer";
  document.getElementById("tab-volunteer").className = tabName === "volunteer"
    ? "px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-400 text-[#4E060B] cursor-pointer"
    : "px-4 py-1.5 rounded-lg text-xs font-bold text-white cursor-pointer";
  renderDirectory();
}

function formatWA(wa) {
  let clean = wa.replace(/\D/g, "");
  return clean.startsWith("0") ? "62" + clean.slice(1) : clean;
}

// Submit Form Ketua & Volunteer
document.getElementById("form-ketua").onsubmit = async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const newItem = {
    id: Date.now(), role: "ketua", status: "Aktif",
    nama: fd.get("nama"), nim: fd.get("nim"), fakultas: fd.get("fakultas"),
    prodi: fd.get("prodi"), skema: fd.get("skema"), slot: fd.get("slot"),
    ide: fd.get("ide"), kriteria: fd.get("kriteria"), wa: formatWA(fd.get("wa"))
  };
  state.data.unshift(newItem);
  localStorage.setItem("pkm_team_data", JSON.stringify(state.data));
  await sendToGoogleSheets(newItem);
  e.target.reset();
  openDirectory("ketua");
};

document.getElementById("form-volunteer").onsubmit = async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const newItem = {
    id: Date.now(), role: "volunteer", status: "Aktif",
    nama: fd.get("nama"), nim: fd.get("nim"), fakultas: fd.get("fakultas"),
    prodi: fd.get("prodi"), skema: fd.get("skema"), skill: fd.get("skill"),
    bio: fd.get("bio"), wa: formatWA(fd.get("wa"))
  };
  state.data.unshift(newItem);
  localStorage.setItem("pkm_team_data", JSON.stringify(state.data));
  await sendToGoogleSheets(newItem);
  e.target.reset();
  openDirectory("volunteer");
};

function renderDirectory() {
  const fakFilter = document.getElementById("filter-fakultas").value;
  const skemaFilter = document.getElementById("filter-skema").value;

  const filtered = state.data.filter(item =>
    item.role === state.tab &&
    item.status === "Aktif" &&
    (!fakFilter || item.fakultas === fakFilter) &&
    (!skemaFilter || item.skema === skemaFilter)
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / CONFIG.ITEMS_PER_PAGE));
  if (state.page > totalPages) state.page = totalPages;
  const start = (state.page - 1) * CONFIG.ITEMS_PER_PAGE;
  const pageItems = filtered.slice(start, start + CONFIG.ITEMS_PER_PAGE);

  document.getElementById("page-indicator").innerText = `Halaman ${state.page} dari ${totalPages}`;
  const grid = document.getElementById("directory-grid");

  if (pageItems.length === 0) {
    grid.innerHTML = `<div class="col-span-3 text-center text-red-200/70 py-12">Belum ada data pada kategori ini.</div>`;
    return;
  }

  grid.innerHTML = pageItems.map(item => {
    const waText = encodeURIComponent(`Halo ${item.nama}, saya melihat profil kamu di web Find Your Team PKM Corner UII dan tertarik berkolaborasi!`);
    if (item.role === "ketua") {
      return `
        <div class="p-4 rounded-2xl bg-[#3A0408] border border-white/15 flex flex-col justify-between">
          <div>
            <div class="flex justify-between items-center mb-2">
              <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-400 text-[#4E060B]">${item.skema.split(" ")[0]}</span>
              <span class="text-[11px] text-amber-300 font-semibold">Butuh ${item.slot} Anggota</span>
            </div>
            <h4 class="font-bold text-sm line-clamp-2 mb-1">${item.ide}</h4>
            <p class="text-xs text-red-100/70 mb-2">Ketua: ${item.nama} (${item.prodi})</p>
            <p class="text-[11px] bg-black/25 p-2 rounded-lg text-amber-200/90 mb-3">Dicari: ${item.kriteria}</p>
          </div>
          <a href="https://wa.me/${item.wa}?text=${waText}" target="_blank" class="block text-center py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold text-xs">
            Hubungi Ketua (WhatsApp)
          </a>
        </div>`;
    } else {
      return `
        <div class="p-4 rounded-2xl bg-[#3A0408] border border-white/15 flex flex-col justify-between">
          <div>
            <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">Minat: ${item.skema.split(" ")[0]}</span>
            <h4 class="font-bold text-base mt-2">${item.nama}</h4>
            <p class="text-xs text-red-100/70 mb-2">${item.prodi} - ${item.fakultas}</p>
            <p class="text-xs font-semibold text-amber-400 mb-1">Skill: ${item.skill}</p>
            <p class="text-[11px] text-red-100/80 line-clamp-2 mb-3">${item.bio}</p>
          </div>
          <a href="https://wa.me/${item.wa}?text=${waText}" target="_blank" class="block text-center py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold text-xs">
            Ajak Gabung (WhatsApp)
          </a>
        </div>`;
    }
  }).join("");
}

function changePage(delta) {
  state.page = Math.max(1, state.page + delta);
  renderDirectory();
}

// Admin Functions
function loginAdmin() {
  const pass = document.getElementById("admin-pass-input").value;
  if (pass === CONFIG.ADMIN_PASSWORD) {
    goToSlide("slide-admin-dashboard");
    renderAdminTable();
  } else {
    alert("Password admin salah!");
  }
}

function renderAdminTable() {
  const tbody = document.getElementById("admin-table-body");
  tbody.innerHTML = state.data.slice(0, 8).map(item => `
    <tr class="border-t border-white/10">
      <td class="p-3 uppercase font-bold text-amber-300">${item.role}</td>
      <td class="p-3">${item.nama} <span class="text-red-200/60">(${item.nim})</span></td>
      <td class="p-3">${item.fakultas}</td>
      <td class="p-3">${item.skema.split(" ")[0]}</td>
      <td class="p-3">${item.status}</td>
      <td class="p-3 flex gap-2">
        <button onclick="toggleStatus(${item.id})" class="px-2 py-1 rounded bg-amber-500 text-[#4E060B] font-bold cursor-pointer">Ubah Status</button>
        <button onclick="deleteItem(${item.id})" class="px-2 py-1 rounded bg-red-600 text-white cursor-pointer">Hapus</button>
      </td>
    </tr>
  `).join("");
}

function toggleStatus(id) {
  const item = state.data.find(i => i.id === id);
  if (item) item.status = item.status === "Aktif" ? "Lengkap" : "Aktif";
  localStorage.setItem("pkm_team_data", JSON.stringify(state.data));
  renderAdminTable();
}

function deleteItem(id) {
  state.data = state.data.filter(i => i.id !== id);
  localStorage.setItem("pkm_team_data", JSON.stringify(state.data));
  renderAdminTable();
}

async function syncFromSheets() {
  const remoteData = await fetchFromGoogleSheets();
  if (remoteData && Array.isArray(remoteData)) {
    state.data = remoteData;
    localStorage.setItem("pkm_team_data", JSON.stringify(state.data));
    renderDirectory();
    renderAdminTable();
  }
}