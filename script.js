(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* abaikan */ } }
  };
  const links = [['index.html', 'Home'], ['about.html', 'About'], ['services.html', 'Services'], ['gallery.html', 'Gallery'], ['contact.html', 'Contact']];
  const page = location.pathname.split('/').pop() || 'index.html';

  document.documentElement.setAttribute('data-theme', store.get('theme') === 'dark' ? 'dark' : 'light');

  const header = $('#site-header');
  if (header) {
    header.className = 'nav';
    header.innerHTML = '<div class="wrap nav-in"><a class="logo" href="index.html">Siti<span>.</span>Rahma</a><nav id="menu" aria-label="Menu utama">' +
      links.map(l => '<a href="' + l[0] + '"' + (l[0] === page ? ' class="active" aria-current="page"' : '') + '>' + l[1] + '</a>').join('') +
      '</nav><button id="theme" class="ic" type="button" aria-label="Ganti tema">&#9680;</button><button id="burger" class="ic" type="button" aria-label="Buka menu" aria-expanded="false">&#9776;</button></div>';
  }
  const footer = $('#site-footer');
  if (footer) {
    footer.innerHTML = '<div class="wrap ft"><p>&copy; 2026 Siti Rahma &middot; AMIK ITMI Medan &middot; Tugas UAS Desain Web</p><nav aria-label="Footer">' +
      links.map(l => '<a href="' + l[0] + '">' + l[1] + '</a>').join('') + '</nav></div>';
  }

  const themeBtn = $('#theme');
  if (themeBtn) themeBtn.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    store.set('theme', next);
  });
  const burger = $('#burger'), menu = $('#menu');
  if (burger && menu) {
    burger.addEventListener('click', () => {
      const o = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(o));
    });
    $$('a', menu).forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }));
  }
  const onScroll = () => { if (header) header.classList.toggle('scrolled', window.scrollY > 10); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const rv = $$('.rv');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add('in'));

  const typed = $('#typed');
  if (typed) {
    const words = ['Frontend Developer', 'UI/UX Web Designer', 'Responsive Web Enthusiast', 'Mahasiswa Manajemen Informatika'];
    let w = 0, c = 0, del = false;
    (function tick() {
      const t = words[w];
      typed.textContent = t.slice(0, c);
      if (!del && c === t.length) { del = true; return setTimeout(tick, 1400); }
      if (del && c === 0) { del = false; w = (w + 1) % words.length; }
      c += del ? -1 : 1;
      setTimeout(tick, del ? 40 : 80);
    })();
  }

  $$('.acc .card').forEach(card => {
    const b = $('button', card), p = $('.pn', card);
    if (b && p) b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', String(!open));
      p.hidden = open;
    });
  });

  const filters = $$('.filters button'), items = $$('.item');
  filters.forEach(b => b.addEventListener('click', () => {
    filters.forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    items.forEach(i => i.classList.toggle('off', b.dataset.f !== 'all' && i.dataset.c !== b.dataset.f));
  }));

  const modal = $('#modal');
  if (modal) {
    const set = (id, v) => { const e = $(id, modal); if (e) e.textContent = v; };
    const close = () => { modal.classList.remove('open'); document.body.style.overflow = ''; if (modal._last) modal._last.focus(); };
    items.forEach(i => i.addEventListener('click', () => {
      modal._last = i;
      set('#m-t', i.dataset.t); set('#m-d', i.dataset.d); set('#m-i', i.dataset.t);
      const ph = $('#m-ph', modal); if (ph) ph.style.setProperty('--h', i.dataset.h);
      const tech = $('#m-tech', modal);
      if (tech) { tech.innerHTML = ''; i.dataset.tech.split(',').forEach(t => { const s = document.createElement('span'); s.className = 'tag'; s.textContent = t.trim(); tech.appendChild(s); }); }
      const a = $('#m-a', modal); if (a) { a.hidden = !i.dataset.u; a.href = i.dataset.u || '#'; }
      modal.classList.add('open'); document.body.style.overflow = 'hidden';
      const x = $('.x', modal); if (x) x.focus();
    }));
    const x = $('.x', modal); if (x) x.addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });
  }

  const form = $('#cform');
  if (form) {
    const rules = {
      nama: v => v.trim().length < 3 ? 'Nama lengkap minimal 3 karakter.' : '',
      email: v => !v.trim() ? 'Email wajib diisi.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? 'Format email tidak valid, contoh: nama@domain.com.' : '',
      subjek: v => v.trim().length < 3 ? 'Subjek wajib diisi (minimal 3 karakter).' : '',
      pesan: v => v.trim().length < 10 ? 'Pesan minimal 10 karakter.' : ''
    };
    const check = k => {
      const f = form.elements[k]; if (!f) return true;
      const m = rules[k](f.value), er = $('#e-' + k);
      f.classList.toggle('bad', !!m); f.setAttribute('aria-invalid', String(!!m));
      if (er) er.textContent = m; return !m;
    };
    Object.keys(rules).forEach(k => { const f = form.elements[k]; if (f) { f.addEventListener('input', () => check(k)); f.addEventListener('blur', () => check(k)); } });
    const list = $('#hist');
    const load = () => { try { return JSON.parse(store.get('pesan') || '[]'); } catch (e) { return []; } };
    const render = () => {
      if (!list) return;
      const d = load(); list.innerHTML = '';
      if (!d.length) { const p = document.createElement('p'); p.textContent = 'Belum ada pesan terkirim. Isi formulir di atas untuk mencoba.'; list.appendChild(p); return; }
      d.forEach(m => {
        const row = document.createElement('div'); row.className = 'msg';
        const box = document.createElement('div');
        const h = document.createElement('strong'); h.textContent = m.subjek;
        const p1 = document.createElement('p'); p1.textContent = m.pesan;
        const p2 = document.createElement('small'); p2.textContent = m.nama + ' (' + m.email + ') - ' + m.waktu;
        box.append(h, p1, p2);
        const b = document.createElement('button'); b.className = 'del'; b.type = 'button'; b.textContent = 'Hapus'; b.setAttribute('aria-label', 'Hapus pesan ' + m.subjek);
        b.addEventListener('click', () => { store.set('pesan', JSON.stringify(load().filter(x => x.id !== m.id))); render(); });
        row.append(box, b); list.appendChild(row);
      });
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      const okAll = Object.keys(rules).map(check).every(Boolean);
      if (!okAll) { const bad = $('.bad', form); if (bad) bad.focus(); return; }
      const d = load();
      d.unshift({ id: Date.now(), nama: form.elements.nama.value.trim(), email: form.elements.email.value.trim(), subjek: form.elements.subjek.value.trim(), pesan: form.elements.pesan.value.trim(), waktu: new Date().toLocaleString('id-ID') });
      store.set('pesan', JSON.stringify(d)); form.reset(); render();
      const ok = $('#ok'); if (ok) { ok.classList.add('show'); setTimeout(() => ok.classList.remove('show'), 4000); }
    });
    render();
  }
})();

// Pastikan tombol tema bekerja responsif di semua halaman
document.addEventListener('DOMContentLoaded', () => {
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  document.body.classList.toggle('dark', savedTheme === 'dark');

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('header button:first-of-type, #site-header button:first-of-type');
    if (btn) {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      document.body.classList.toggle('dark', next === 'dark');
      localStorage.setItem('theme', next);
    }
  });
});

// Injeksi Sakelar Mode Gelap/Terang yang stabil & beranimasi
window.addEventListener('load', () => {
  const navContainer = document.querySelector('header nav, #site-header nav, header > div, #site-header > div');
  if (!navContainer || document.getElementById('sr-theme-toggle')) return;

  const sunSVG = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  const moonSVG = '<svg viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

  const toggle = document.createElement('button');
  toggle.id = 'sr-theme-toggle';
  toggle.type = 'button';
  toggle.title = 'Ganti Mode Terang / Gelap';
  toggle.innerHTML = '<span class="sr-knob"></span>';
  navContainer.appendChild(toggle);

  const knob = toggle.querySelector('.sr-knob');
  const applyTheme = (mode) => {
    document.documentElement.setAttribute('data-theme', mode);
    document.body.classList.toggle('dark', mode === 'dark');
    knob.innerHTML = mode === 'dark' ? moonSVG : sunSVG;
    localStorage.setItem('theme', mode);
  };

  applyTheme(localStorage.getItem('theme') || 'light');

  toggle.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyTheme(isDark ? 'light' : 'dark');
  });
});

document.addEventListener('DOMContentLoaded', () => {
  // 1. Pasang Sakelar Mode Terang/Gelap di sisi kanan Navbar
  const navBar = document.querySelector('header nav, #site-header nav, header > div, #site-header > div');
  if (navBar && !document.getElementById('sr-theme-switch')) {
    const sw = document.createElement('div');
    sw.id = 'sr-theme-switch';
    sw.setAttribute('role', 'button');
    sw.setAttribute('tabindex', '0');
    sw.title = 'Klik untuk ganti Mode Terang / Gelap';
    sw.innerHTML = '<span class="sr-icon-circle">☀️</span><span class="sr-label">Terang</span>';
    navBar.appendChild(sw);

    const iconEl = sw.querySelector('.sr-icon-circle');
    const labelEl = sw.querySelector('.sr-label');

    const setMode = (mode) => {
      document.documentElement.setAttribute('data-theme', mode);
      document.body.classList.toggle('dark', mode === 'dark');
      iconEl.textContent = mode === 'dark' ? '🌙' : '☀️';
      labelEl.textContent = mode === 'dark' ? 'Gelap' : 'Terang';
      localStorage.setItem('theme', mode);
    };

    setMode(localStorage.getItem('theme') || 'light');

    sw.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      setMode(next);
    });
  }

  // 2. Tambahkan baris Tech Stack Pills di bawah tombol CTA halaman depan agar layout padat & seimbang
  const heroButtons = document.querySelector('main section:first-of-type .btn-p')?.parentElement;
  if (heroButtons && !document.querySelector('.sr-tech-strip')) {
    const strip = document.createElement('div');
    strip.className = 'sr-tech-strip';
    ['HTML5 Semantik', 'CSS3 Modern', 'JavaScript ES6', 'UI/UX Design', 'Responsive Web'].forEach(skill => {
      const pill = document.createElement('span');
      pill.className = 'sr-tech-pill';
      pill.textContent = '✦ ' + skill;
      strip.appendChild(pill);
    });
    heroButtons.insertAdjacentElement('afterend', strip);
  }
});

document.addEventListener('DOMContentLoaded', () => {
  // Jalankan khusus di halaman Contact
  const contactForm = document.querySelector('form');
  if (!contactForm || !window.location.pathname.toLowerCase().includes('contact')) return;

  // Temukan kolom kanan (Informasi Kontak) dan bungkus agar bisa menampung Kartu Emoji & Riwayat
  const rightCard = contactForm.parentElement?.nextElementSibling;
  if (!rightCard || document.getElementById('sr-emoji-card')) return;

  const wrapper = document.createElement('div');
  wrapper.className = 'sr-side-stack';
  rightCard.parentNode.insertBefore(wrapper, rightCard);
  wrapper.appendChild(rightCard);

  // --- FITUR 1: 10 REAKSI EMOJI (MAKSIMAL 1 PILIHAN PER AKUN/BROWSER) ---
  const emojis = ['❤️','😍','✨','🌸','👏','🔥','💯','🥰','🌷','🙌'];
  const emojiCard = document.createElement('div');
  emojiCard.id = 'sr-emoji-card';
  emojiCard.className = 'card';
  emojiCard.innerHTML = '<h3>Apresiasi & Reaksi</h3><p style="font-size:0.83rem;margin-top:4px;">Pilih 1 emoji untuk mendukung portofolio Siti Rahma:</p><div class="sr-emoji-grid" id="sr-emoji-grid"></div><small id="sr-vote-note" style="display:block;margin-top:8px;font-size:0.75rem;"></small>';
  wrapper.appendChild(emojiCard);

  const defaultCounts = { '❤️':14, '😍':9, '✨':11, '🌸':8, '👏':7, '🔥':6, '💯':5, '🥰':10, '🌷':6, '🙌':4 };
  let counts = JSON.parse(localStorage.getItem('sr_emoji_counts')) || defaultCounts;
  let userVote = localStorage.getItem('sr_user_emoji_vote') || null;

  const renderEmojis = () => {
    const grid = document.getElementById('sr-emoji-grid');
    const note = document.getElementById('sr-vote-note');
    grid.innerHTML = '';
    emojis.forEach(em => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sr-emoji-btn' + (userVote === em ? ' voted' : '');
      btn.innerHTML = '<span class="sr-emoji-icon">' + em + '</span><span class="sr-emoji-count">' + (counts[em] || 0) + '</span>';
      btn.addEventListener('click', () => {
        if (userVote === em) {
          // Batalkan pilihan jika klik emoji yang sama
          counts[em] = Math.max(0, (counts[em] || 1) - 1);
          userVote = null;
          localStorage.removeItem('sr_user_emoji_vote');
        } else {
          // Pindahkan suara jika sebelumnya sudah memilih emoji lain (1 akun = 1 reaksi)
          if (userVote && counts[userVote] > 0) counts[userVote] -= 1;
          counts[em] = (counts[em] || 0) + 1;
          userVote = em;
          localStorage.setItem('sr_user_emoji_vote', em);
        }
        localStorage.setItem('sr_emoji_counts', JSON.stringify(counts));
        renderEmojis();
      });
      grid.appendChild(btn);
    });
    note.textContent = userVote
      ? 'Anda memberikan reaksi ' + userVote + ' (Klik lagi untuk membatalkan atau ganti emoji).'
      : 'Status: 1 akun hanya dapat memilih 1 reaksi emoji.';
  };
  renderEmojis();

  // --- FITUR 2: RIWAYAT PESAN TERKIRIM (LOCALSTORAGE) ---
  const historyCard = document.createElement('div');
  historyCard.id = 'sr-history-card';
  historyCard.className = 'card';
  historyCard.innerHTML = '<h3>Riwayat Pesan Terkirim</h3><div class="sr-history-list" id="sr-history-list"></div>';
  wrapper.appendChild(historyCard);

  const renderHistory = () => {
    const list = document.getElementById('sr-history-list');
    const msgs = JSON.parse(localStorage.getItem('sr_contact_messages')) || [];
    if (msgs.length === 0) {
      list.innerHTML = '<p style="font-size:0.84rem;opacity:0.75;">Belum ada pesan terkirim. Silakan isi formulir di samping untuk mencoba.</p>';
      return;
    }
    list.innerHTML = '';
    msgs.forEach((m, idx) => {
      const item = document.createElement('div');
      item.className = 'sr-msg-item';
      item.innerHTML = '<div class="sr-msg-header"><strong>' + m.name + ' • ' + m.subject + '</strong><button type="button" class="sr-msg-del" data-idx="' + idx + '">Hapus</button></div><p style="font-size:0.82rem;margin:2px 0;">' + m.message + '</p><small style="font-size:0.72rem;opacity:0.7;">' + m.time + '</small>';
      list.appendChild(item);
    });
    list.querySelectorAll('.sr-msg-del').forEach(delBtn => {
      delBtn.addEventListener('click', () => {
        const i = Number(delBtn.getAttribute('data-idx'));
        msgs.splice(i, 1);
        localStorage.setItem('sr_contact_messages', JSON.stringify(msgs));
        renderHistory();
      });
    });
  };
  renderHistory();

  // Tangkap pengiriman form agar otomatis tersimpan ke Riwayat Pesan di samping
  contactForm.addEventListener('submit', () => {
    setTimeout(() => {
      const inputs = contactForm.querySelectorAll('input, textarea');
      const name = inputs[0]?.value.trim();
      const email = inputs[1]?.value.trim();
      const subject = inputs[2]?.value.trim() || 'Pesan Baru';
      const message = inputs[3]?.value.trim();
      if (name && email && message) {
        const msgs = JSON.parse(localStorage.getItem('sr_contact_messages')) || [];
        msgs.unshift({
          name,
          subject,
          message,
          time: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
        });
        localStorage.setItem('sr_contact_messages', JSON.stringify(msgs));
        renderHistory();
      }
    }, 100);
  });
});

// Satukan kartu Riwayat Pesan bawaan ke kolom kanan (di samping formulir) agar tidak ganda
window.addEventListener('load', () => {
  if (!window.location.pathname.toLowerCase().includes('contact')) return;

  const sideStack = document.querySelector('.sr-side-stack');
  const dupCard = document.getElementById('sr-history-card');
  if (dupCard) dupCard.remove(); // Hapus kotak riwayat tambahan yang kosong

  // Cari kartu "Riwayat pesan terkirim" asli di bagian bawah halaman dan pindahkan ke samping formulir
  const allCards = Array.from(document.querySelectorAll('main .card, main section > div'));
  const nativeHistory = allCards.find(el =>
    el !== sideStack &&
    !sideStack?.contains(el) &&
    el.querySelector('h2, h3')?.textContent?.toLowerCase().includes('riwayat pesan')
  );

  if (sideStack && nativeHistory) {
    sideStack.appendChild(nativeHistory);
    nativeHistory.style.marginTop = '0';
    const title = nativeHistory.querySelector('h2');
    if (title) title.style.fontSize = '1.15rem';
  }
});



// === FUNGSI TUNGGAL REAKSI 10 EMOJI FACEBOOK (ANTI-DOUBLE) ===
setInterval(() => {
  if (!window.location.pathname.toLowerCase().includes('contact')) return;
  const sideStack = document.querySelector('.sr-side-stack');
  if (!sideStack) return;

  const tenEmojis = [
    { icon: '👍', label: 'Suka' },
    { icon: '❤️', label: 'Super' },
    { icon: '🥰', label: 'Peduli' },
    { icon: '😆', label: 'Haha' },
    { icon: '😮', label: 'Wow' },
    { icon: '😢', label: 'Sedih' },
    { icon: '😡', label: 'Marah' },
    { icon: '👏', label: 'Apresiasi' },
    { icon: '🔥', label: 'Keren' },
    { icon: '✨', label: 'Estetik' }
  ];

  // Cari setiap tombol Hapus di dalam Riwayat Pesan
  const deleteBtns = Array.from(sideStack.querySelectorAll('button')).filter(
    b => b.textContent.trim().toLowerCase() === 'hapus'
  );

  deleteBtns.forEach((delBtn, idx) => {
    const actionCol = delBtn.parentElement;
    if (!actionCol || actionCol.dataset.fbAttached === 'true') return;
    actionCol.dataset.fbAttached = 'true';

    // Buat ID unik per pesan
    const msgWrapper = actionCol.parentElement;
    const rawText = (msgWrapper ? msgWrapper.innerText : '').replace(/Hapus/gi, '').trim().slice(0, 30);
    const msgKey = 'fb_clean_' + btoa(unescape(encodeURIComponent(rawText + '_' + idx))).replace(/[^a-zA-Z0-9]/g, '').slice(0, 20);
    let saved = JSON.parse(localStorage.getItem(msgKey)) || { userChoice: null, total: 1, topIcons: ['👍'] };

    const bar = document.createElement('div');
    bar.className = 'fb-react-bar';
    bar.style.marginTop = '8px';
    bar.style.borderTop = 'none';
    bar.style.paddingTop = '0';

    const wrap = document.createElement('div');
    wrap.className = 'fb-react-wrap';
    wrap.style.position = 'relative';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'fb-react-trigger' + (saved.userChoice ? ' active' : '');

    const dock = document.createElement('div');
    dock.className = 'fb-emoji-dock';

    const summary = document.createElement('div');
    summary.className = 'fb-react-summary';

    const updateUI = () => {
      if (saved.userChoice) {
        const found = tenEmojis.find(e => e.icon === saved.userChoice);
        trigger.classList.add('active');
        trigger.innerHTML = '<span>' + saved.userChoice + '</span><span>' + (found ? found.label : 'Disukai') + '</span>';
      } else {
        trigger.classList.remove('active');
        trigger.innerHTML = '<span>👍</span><span>Suka</span>';
      }

      const iconsDisplay = saved.userChoice
        ? Array.from(new Set([saved.userChoice, ...saved.topIcons])).slice(0, 3).join('')
        : saved.topIcons.slice(0, 2).join('');
      summary.innerHTML = '<span>' + iconsDisplay + '</span><span>' + saved.total + '</span>';

      dock.querySelectorAll('.fb-dock-item').forEach(btn => {
        btn.classList.toggle('selected', btn.dataset.icon === saved.userChoice);
      });
    };

    tenEmojis.forEach(em => {
      const emBtn = document.createElement('button');
      emBtn.type = 'button';
      emBtn.className = 'fb-dock-item';
      emBtn.dataset.icon = em.icon;
      emBtn.title = em.label;
      emBtn.textContent = em.icon;

      emBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (saved.userChoice === em.icon) {
          saved.userChoice = null;
          saved.total = Math.max(0, saved.total - 1);
        } else {
          if (!saved.userChoice) saved.total += 1;
          saved.userChoice = em.icon;
        }
        localStorage.setItem(msgKey, JSON.stringify(saved));
        updateUI();
      });
      dock.appendChild(emBtn);
    });

    trigger.addEventListener('click', () => {
      if (saved.userChoice) {
        saved.userChoice = null;
        saved.total = Math.max(0, saved.total - 1);
      } else {
        saved.userChoice = '👍';
        saved.total += 1;
      }
      localStorage.setItem(msgKey, JSON.stringify(saved));
      updateUI();
    });

    wrap.appendChild(dock);
    wrap.appendChild(trigger);
    bar.appendChild(wrap);
    bar.appendChild(summary);
    actionCol.appendChild(bar);
    updateUI();
  });
}, 300);

document.addEventListener('DOMContentLoaded', () => {
  const path = window.location.pathname.toLowerCase();

  // A. Perbarui kartu Proyek Unggulan pertama di index.html menjadi PodJan
  if (path.endsWith('index.html') || path.endsWith('/')) {
    const firstProjTitle = Array.from(document.querySelectorAll('h3')).find(h => h.textContent.includes('Kampus Hub'));
    if (firstProjTitle) {
      const card = firstProjTitle.closest('.card, article') || firstProjTitle.parentElement;
      firstProjTitle.textContent = 'PodJan — Podcast Jajanan';
      const desc = card.querySelector('p');
      if (desc) desc.textContent = 'Aplikasi web e-commerce pemesanan jajanan lokal lengkap dengan fitur pencarian, filter kategori, keranjang belanja, dan sistem akun.';
      const link = card.querySelector('a');
      if (link) {
        link.href = 'https://srh82851-hub.github.io/FULAN/';
        link.target = '_blank';
        link.textContent = 'Buka Aplikasi PodJan →';
      }
    }
  }

  // B. Perbarui item pertama di gallery.html menjadi PodJan — Podcast Jajanan
  if (path.includes('gallery')) {
    const galleryCards = document.querySelectorAll('.card, article, [data-category]');
    if (galleryCards.length > 0) {
      const firstCard = galleryCards[0];
      const titleEl = firstCard.querySelector('h3, h2');
      const descEl = firstCard.querySelector('p');
      if (titleEl) titleEl.textContent = 'PodJan — Podcast Jajanan (Web App)';
      if (descEl) descEl.textContent = 'Platform pemesanan jajanan lokal (Sempol Ayam, Telur Gulung, Oreo Goreng, Tahu Walik Aci) dengan fitur keranjang, rating produk, dan login pengguna.';
      firstCard.style.cursor = 'pointer';
      firstCard.addEventListener('click', (e) => {
        if (!e.target.closest('button, a')) {
          window.open('https://srh82851-hub.github.io/FULAN/', '_blank');
        }
      });
    }
  }
});

// === HANYA TAMPILKAN 1 PROYEK ASLI: PODJAN — PODCAST JAJANAN ===
document.addEventListener('DOMContentLoaded', () => {
  const path = window.location.pathname.toLowerCase();

  // 1. Bersihkan proyek fiktif di halaman Gallery (sisakan hanya PodJan)
  if (path.includes('gallery')) {
    const cards = Array.from(document.querySelectorAll('.card, article, [data-category]')).filter(el => el.querySelector('h3, h2'));
    cards.forEach((card, index) => {
      if (index > 0) {
        // Hapus kartu proyek contoh ke-2 sampai ke-6
        card.remove();
      } else {
        // Ubah kartu pertama menjadi PodJan secara utuh (termasuk banner atasnya)
        const banner = card.firstElementChild;
        if (banner) {
          banner.style.background = 'linear-gradient(135deg, #f97316, #ea580c)';
          banner.innerHTML = '<div style="text-align:center;color:#fff;"><div style="font-size:2rem;margin-bottom:4px;">🎙️🍢</div><strong style="font-size:1.15rem;">PodJan — Podcast Jajanan</strong></div>';
        }
        const title = card.querySelector('h3, h2');
        if (title) title.textContent = 'PodJan — Podcast Jajanan';

        let desc = card.querySelector('p');
        if (!desc) {
          desc = document.createElement('p');
          desc.style.fontSize = '0.88rem';
          desc.style.marginTop = '6px';
          title.insertAdjacentElement('afterend', desc);
        }
        desc.textContent = 'Aplikasi web pemesanan jajanan lokal (Sempol Ayam, Telur Gulung, Oreo Goreng, Tahu Walik Aci) dengan fitur pencarian, kategori, keranjang belanja, dan login akun.';

        // Tambahkan tombol buka demo langsung
        if (!card.querySelector('.podjan-btn')) {
          const btn = document.createElement('a');
          btn.href = 'https://srh82851-hub.github.io/FULAN/';
          btn.target = '_blank';
          btn.className = 'btn-p podjan-btn';
          btn.style.display = 'inline-block';
          btn.style.marginTop = '14px';
          btn.style.padding = '8px 16px';
          btn.style.borderRadius = '999px';
          btn.style.fontSize = '0.82rem';
          btn.style.textDecoration = 'none';
          btn.textContent = 'Buka Aplikasi PodJan →';
          card.appendChild(btn);
        }
      }
    });
  }

  // 2. Bersihkan 2 proyek contoh (Todo Fokus & Prototipe KRS) di bagian Proyek Unggulan index.html
  if (path.endsWith('index.html') || path.endsWith('/')) {
    ['Todo Fokus', 'Prototipe KRS'].forEach(fakeName => {
      const fakeTitle = Array.from(document.querySelectorAll('h3')).find(h => h.textContent.includes(fakeName));
      if (fakeTitle) {
        const fakeCard = fakeTitle.closest('.card, article') || fakeTitle.parentElement;
        if (fakeCard) fakeCard.remove();
      }
    });

    // Ubah banner kartu pertama di index.html menjadi PodJan
    const podjanTitle = Array.from(document.querySelectorAll('h3')).find(h => h.textContent.includes('PodJan'));
    if (podjanTitle) {
      const firstCard = podjanTitle.closest('.card, article') || podjanTitle.parentElement;
      const banner = firstCard?.firstElementChild;
      if (banner && banner.tagName !== 'H3') {
        banner.style.background = 'linear-gradient(135deg, #f97316, #ea580c)';
        banner.innerHTML = '<div style="text-align:center;color:#fff;"><div style="font-size:2rem;margin-bottom:4px;">🎙️🍢</div><strong style="font-size:1.1rem;">PodJan — Podcast Jajanan</strong></div>';
      }
    }
  }
});

// Perbarui Riwayat Pendidikan asli Siti Rahma di halaman About
document.addEventListener('DOMContentLoaded', () => {
  if (!window.location.pathname.toLowerCase().includes('about')) return;

  // Cari bagian Riwayat Pendidikan / Timeline di about.html
  const eduHeading = Array.from(document.querySelectorAll('h2, h3')).find(h =>
    h.textContent.toLowerCase().includes('pendidikan') ||
    h.textContent.toLowerCase().includes('riwayat') ||
    h.textContent.toLowerCase().includes('edukasi')
  );

  if (eduHeading) {
    const eduContainer = eduHeading.closest('.card, section, div') || eduHeading.parentElement;
    // Ganti daftar timeline lama dengan riwayat pendidikan asli Siti Rahma
    const listArea = eduContainer.querySelector('ul, .timeline, div:not(:first-child)') || eduContainer;
    const htmlEdu = 
      <div style="display:flex;flex-direction:column;gap:14px;margin-top:14px;">
        <div style="padding:14px 16px;border-radius:14px;background:var(--bg-main);border-left:4px solid var(--accent);">
          <span style="font-size:0.76rem;font-weight:700;color:var(--accent);">Sekarang (Semester III)</span>
          <h4 style="margin:4px 0 2px;font-size:1rem;">AMIK ITMI Medan</h4>
          <p style="font-size:0.85rem;margin:0;">Program Studi Manajemen Informatika — Fokus pada Desain Web, Pemrograman Frontend, dan Pengembangan Aplikasi.</p>
        </div>
        <div style="padding:14px 16px;border-radius:14px;background:var(--bg-main);border-left:4px solid var(--border-subtle);">
          <span style="font-size:0.76rem;font-weight:600;color:var(--text-muted);">Pendidikan Menengah Atas</span>
          <h4 style="margin:4px 0 2px;font-size:1rem;">SMA Negeri 1 Medang Deras</h4>
          <p style="font-size:0.85rem;margin:0;">Menyelesaikan pendidikan tingkat menengah atas di Kecamatan Medang Deras, Kabupaten Batu Bara.</p>
        </div>
        <div style="padding:14px 16px;border-radius:14px;background:var(--bg-main);border-left:4px solid var(--border-subtle);">
          <span style="font-size:0.76rem;font-weight:600;color:var(--text-muted);">Pendidikan Menengah Pertama</span>
          <h4 style="margin:4px 0 2px;font-size:1rem;">SMP Negeri 4 Medang Deras</h4>
          <p style="font-size:0.85rem;margin:0;">Menyelesaikan pendidikan tingkat menengah pertama di Kecamatan Medang Deras, Kabupaten Batu Bara.</p>
        </div>
      </div>
    ;

    // Hapus item timeline lama jika ada, lalu sisipkan riwayat pendidikan asli
    Array.from(eduContainer.children).forEach(child => {
      if (child !== eduHeading && !child.contains(eduHeading)) child.remove();
    });
    eduHeading.insertAdjacentHTML('afterend', htmlEdu);
  }
});

setTimeout(() => {
  const nav = document.querySelector('#site-header nav, header nav');
  if (nav && !document.getElementById('sr-theme-switch')) {
    const sw = document.createElement('div');
    sw.id = 'sr-theme-switch';
    sw.setAttribute('role', 'button');
    sw.innerHTML = '<span class="sr-icon-circle">☀️</span><span class="sr-label">Terang</span>';
    nav.appendChild(sw);

    const iconEl = sw.querySelector('.sr-icon-circle');
    const labelEl = sw.querySelector('.sr-label');
    const apply = (m) => {
      document.documentElement.setAttribute('data-theme', m);
      document.body.classList.toggle('dark', m === 'dark');
      iconEl.textContent = m === 'dark' ? '🌙' : '☀️';
      labelEl.textContent = m === 'dark' ? 'Gelap' : 'Terang';
      localStorage.setItem('theme', m);
    };
    apply(localStorage.getItem('theme') || 'light');
    sw.addEventListener('click', () => {
      apply(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }
}, 150);


