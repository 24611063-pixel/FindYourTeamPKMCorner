// Variabel untuk menyimpan peran yang dipilih user
let currentRole = "";

// Fungsi utama untuk berpindah antar-slide (SPA)
function goToSlide(slideId) {
  // 1. Sembunyikan semua slide
  const allSlides = document.querySelectorAll('.slide');
  allSlides.forEach(slide => {
    slide.classList.remove('active');
  });

  // 2. Tampilkan slide tujuan yang diminta
  const targetSlide = document.getElementById(slideId);
  if (targetSlide) {
    targetSlide.classList.add('active');
  } else {
    console.error(`Slide dengan ID "${slideId}" tidak ditemukan di index.html.`);
  }
}

// Fungsi saat user memilih peran di Slide 2
function selectRole(roleName) {
  currentRole = roleName;

  // Tampilkan nama peran di judul Slide 3 (Form)
  const roleLabel = document.getElementById('selected-role-label');
  if (roleLabel) {
    roleLabel.textContent = roleName;
  }

  // Pindah ke Slide 3 (Form Pendaftaran)
  goToSlide('slide-form');
}