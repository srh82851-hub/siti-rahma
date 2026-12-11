document.addEventListener("DOMContentLoaded", () => {
  const modal = document.createElement("div");
  modal.id = "sr-foto-modal";
  modal.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.78);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:none;align-items:center;justify-content:center;padding:20px;opacity:0;transition:opacity 0.3s ease;";

  modal.innerHTML =
    '<div style="position:relative;max-width:740px;width:100%;background:var(--bg-card);border:1px solid var(--border-subtle);border-radius:24px;padding:18px;box-shadow:0 25px 60px rgba(0,0,0,0.45);transform:scale(0.95);transition:transform 0.3s ease;" id="sr-modal-box">' +
      '<button type="button" id="sr-close-modal" style="position:absolute;top:14px;right:14px;z-index:10;background:#be185d;color:#ffffff;border:none;border-radius:999px;padding:7px 15px;font-size:0.82rem;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(190,24,93,0.35);">✕ Tutup</button>' +
      '<img id="sr-modal-img" src="" alt="Pratinjau Dokumentasi" style="width:100%;max-height:72vh;object-fit:contain;border-radius:16px;display:block;background:#0f172a;">' +
      '<div style="margin-top:12px;text-align:center;">' +
        '<strong id="sr-modal-title" style="font-size:1rem;display:block;"></strong>' +
        '<small id="sr-modal-sub" style="font-size:0.82rem;opacity:0.8;"></small>' +
      '</div>' +
    '</div>';

  document.body.appendChild(modal);
  const modalBox = document.getElementById("sr-modal-box");
  const modalImg = document.getElementById("sr-modal-img");
  const modalTitle = document.getElementById("sr-modal-title");
  const modalSub = document.getElementById("sr-modal-sub");
  const closeBtn = document.getElementById("sr-close-modal");

  const closeModal = () => {
    modal.style.opacity = "0";
    modalBox.style.transform = "scale(0.95)";
    setTimeout(() => { modal.style.display = "none"; }, 280);
  };

  document.querySelectorAll('a[href="img/fotokelas.jpg"], a[data-lightbox="true"]').forEach(link => {
    link.removeAttribute("target");
    link.addEventListener("click", (e) => {
      e.preventDefault();
      modalImg.src = link.getAttribute("href");
      modalTitle.textContent = link.dataset.title || "Kebersamaan Mahasiswa AMIK ITMI Medan";
      modalSub.textContent = link.dataset.sub || "Program Studi Manajemen Informatika • Semester III";
      modal.style.display = "flex";
      requestAnimationFrame(() => {
        modal.style.opacity = "1";
        modalBox.style.transform = "scale(1)";
      });
    });
  });

  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
});
