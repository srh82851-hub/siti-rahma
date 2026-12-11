document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("sr-contact-form");
  const listEl = document.getElementById("sr-chat-history");
  const fbEl = document.getElementById("c-feedback");
  if (!form || !listEl) return;

  const tenEmojis = [
    { icon: "👍", label: "Suka" },
    { icon: "❤️", label: "Super" },
    { icon: "🥰", label: "Peduli" },
    { icon: "😆", label: "Haha" },
    { icon: "😮", label: "Wow" },
    { icon: "😢", label: "Sedih" },
    { icon: "😡", label: "Marah" },
    { icon: "👏", label: "Apresiasi" },
    { icon: "🔥", label: "Keren" },
    { icon: "✨", label: "Estetik" }
  ];

  // Ambil riwayat pesan tersimpan; jika kosong, tampilkan 1 pesan sambutan agar emoji langsung terlihat
  let initialMsgs = JSON.parse(localStorage.getItem("sr_contact_messages"));
  if (!initialMsgs || initialMsgs.length === 0) {
    initialMsgs = [{
      id: "welcome_1",
      name: "Pengunjung Kampus",
      email: "mahasiswa@amikitmi.ac.id",
      subject: "Apresiasi Portofolio",
      message: "Tampilan websitenya estetik dan rapi sekali, sukses UAS Desain Web Siti Rahma!",
      time: "Hari ini",
      userChoice: null,
      total: 1,
      topIcons: ["👍"]
    }];
    localStorage.setItem("sr_contact_messages", JSON.stringify(initialMsgs));
  }

  const renderList = () => {
    const items = JSON.parse(localStorage.getItem("sr_contact_messages")) || [];
    if (items.length === 0) {
      listEl.innerHTML = '<p style="font-size:0.85rem;opacity:0.75;margin:0;">Belum ada pesan terkirim. Silakan isi formulir di samping.</p>';
      return;
    }

    listEl.innerHTML = "";
    items.forEach((m, idx) => {
      if (typeof m.total !== "number") m.total = 1;
      if (!Array.isArray(m.topIcons)) m.topIcons = ["👍"];

      const box = document.createElement("div");
      box.style.cssText = "padding:14px;border-radius:14px;background:var(--bg-main);border:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:flex-start;gap:12px;";

      const leftDiv = document.createElement("div");
      leftDiv.style.flex = "1";
      leftDiv.innerHTML =
        '<strong style="font-size:0.9rem;display:block;">' + m.subject + '</strong>' +
        '<p style="font-size:0.84rem;margin:4px 0;">' + m.message + '</p>' +
        '<small style="font-size:0.74rem;opacity:0.75;">' + m.name + ' (' + m.email + ') • ' + m.time + '</small>';

      const rightDiv = document.createElement("div");
      rightDiv.style.cssText = "display:flex;flex-direction:column;align-items:flex-end;gap:8px;";

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.textContent = "Hapus";
      delBtn.style.cssText = "background:transparent;border:none;color:#ef4444;font-size:0.78rem;font-weight:700;cursor:pointer;";
      delBtn.addEventListener("click", () => {
        items.splice(idx, 1);
        localStorage.setItem("sr_contact_messages", JSON.stringify(items));
        renderList();
      });

      // Bar Reaksi 10 Emoji Ala Facebook (1 akun = 1 vote)
      const bar = document.createElement("div");
      bar.className = "fb-react-bar";
      bar.style.cssText = "margin-top:0;border-top:none;padding-top:0;display:flex;align-items:center;gap:6px;";

      const wrap = document.createElement("div");
      wrap.className = "fb-react-wrap";
      wrap.style.position = "relative";

      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "fb-react-trigger" + (m.userChoice ? " active" : "");
      if (m.userChoice) {
        const found = tenEmojis.find(e => e.icon === m.userChoice);
        trigger.innerHTML = "<span>" + m.userChoice + "</span><span>" + (found ? found.label : "Disukai") + "</span>";
      } else {
        trigger.innerHTML = "<span>👍</span><span>Suka</span>";
      }

      const dock = document.createElement("div");
      dock.className = "fb-emoji-dock";
      tenEmojis.forEach(em => {
        const emBtn = document.createElement("button");
        emBtn.type = "button";
        emBtn.className = "fb-dock-item" + (m.userChoice === em.icon ? " selected" : "");
        emBtn.title = em.label;
        emBtn.textContent = em.icon;
        emBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (m.userChoice === em.icon) {
            m.userChoice = null;
            m.total = Math.max(0, m.total - 1);
          } else {
            if (!m.userChoice) m.total += 1;
            m.userChoice = em.icon;
          }
          localStorage.setItem("sr_contact_messages", JSON.stringify(items));
          renderList();
        });
        dock.appendChild(emBtn);
      });

      trigger.addEventListener("click", () => {
        if (m.userChoice) {
          m.userChoice = null;
          m.total = Math.max(0, m.total - 1);
        } else {
          m.userChoice = "👍";
          m.total += 1;
        }
        localStorage.setItem("sr_contact_messages", JSON.stringify(items));
        renderList();
      });

      const summary = document.createElement("div");
      summary.className = "fb-react-summary";
      const iconsShown = m.userChoice ? Array.from(new Set([m.userChoice, ...m.topIcons])).slice(0, 3).join("") : m.topIcons.slice(0, 2).join("");
      summary.innerHTML = "<span>" + iconsShown + "</span><span>" + m.total + "</span>";

      wrap.appendChild(dock);
      wrap.appendChild(trigger);
      bar.appendChild(wrap);
      bar.appendChild(summary);

      rightDiv.appendChild(delBtn);
      rightDiv.appendChild(bar);
      box.appendChild(leftDiv);
      box.appendChild(rightDiv);
      listEl.appendChild(box);
    });
  };

  renderList();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("c-name").value.trim();
    const email = document.getElementById("c-email").value.trim();
    const subject = document.getElementById("c-subject").value.trim();
    const message = document.getElementById("c-message").value.trim();

    if (!name || !email.includes("@") || !subject || !message) {
      fbEl.style.color = "#ef4444";
      fbEl.textContent = "Mohon lengkapi semua kolom dengan format email yang benar.";
      return;
    }

    const items = JSON.parse(localStorage.getItem("sr_contact_messages")) || [];
    items.unshift({
      id: "msg_" + Date.now(),
      name, email, subject, message,
      time: new Date().toLocaleString("id-ID", { dateStyle: "short", timeStyle: "medium" }),
      userChoice: null,
      total: 1,
      topIcons: ["👍"]
    });
    localStorage.setItem("sr_contact_messages", JSON.stringify(items));
    form.reset();
    fbEl.style.color = "var(--accent)";
    fbEl.textContent = "Pesan berhasil dikirim dan tersimpan di riwayat!";
    renderList();
  });
});
