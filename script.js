(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const html = document.documentElement;

    /* ----------------------------------------------------------------------
       1. OPTIONAL WEB AUDIO MECHANICAL CLICK SYNTH (Teenage Engineering feel)
       ---------------------------------------------------------------------- */
    let sfxEnabled = false;
    let audioCtx = null;
    const sfxToggle = document.getElementById('sfxToggle');
    const sfxIcon = document.getElementById('sfxIcon');
    const sfxLabel = document.getElementById('sfxLabel');

    function playClick(freq = 540, dur = 0.04, gainVal = 0.08) {
        if (!sfxEnabled) return;
        try {
            if (!audioCtx) {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (!AC) return;
                audioCtx = new AC();
            }
            if (audioCtx.state === 'suspended') audioCtx.resume();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(140, audioCtx.currentTime + dur);
            gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + dur + 0.01);
        } catch (e) {}
    }

    sfxToggle?.addEventListener('click', () => {
        sfxEnabled = !sfxEnabled;
        sfxToggle.classList.toggle('is-on', sfxEnabled);
        sfxToggle.setAttribute('aria-pressed', String(sfxEnabled));
        if (sfxIcon) sfxIcon.className = sfxEnabled ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark';
        if (sfxLabel) sfxLabel.textContent = sfxEnabled ? 'SFX ON' : 'SFX OFF';
        if (sfxEnabled) playClick(680, 0.05, 0.09);
    });

    /* ----------------------------------------------------------------------
       2. PAPER STOCK SWITCHER (Paper | Blueprint | Poster | Ink)
       ---------------------------------------------------------------------- */
    const stockBtns = Array.from(document.querySelectorAll('[data-stock-btn]'));
    function setStock(name) {
        html.setAttribute('data-stock', name);
        stockBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.stockBtn === name));
        try { localStorage.setItem('mp-stock', name); } catch (e) {}
    }

    stockBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            setStock(btn.dataset.stockBtn);
            playClick(460, 0.045, 0.08);
        });
    });
    setStock(html.getAttribute('data-stock') || 'paper');

    /* ----------------------------------------------------------------------
       3. TOP BAR COORDINATE TRACKER & LIVE WIB CLOCK
       ---------------------------------------------------------------------- */
    const coordEl = document.getElementById('coordReadout');
    if (coordEl) {
        window.addEventListener('pointermove', (e) => {
            const x = String(Math.round(e.clientX)).padStart(4, '0');
            const y = String(Math.round(e.clientY)).padStart(4, '0');
            coordEl.textContent = `X:${x} Y:${y}`;
        }, { passive: true });
    }

    const clockEl = document.getElementById('clockReadout');
    function tickClock() {
        if (!clockEl) return;
        try {
            const str = new Intl.DateTimeFormat('id-ID', {
                timeZone: 'Asia/Jakarta',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false
            }).format(new Date()).replace(/\./g, ':');
            clockEl.textContent = `WIB ${str}`;
        } catch (e) {}
    }
    tickClock();
    setInterval(tickClock, 1000);

    /* ----------------------------------------------------------------------
       4. RAIL ROLE CYCLE
       ---------------------------------------------------------------------- */
    const roleDisplay = document.getElementById('roleDisplay');
    const roles = [
        'Web Developer · Data Analyst',
        'IT Support · Data Entry',
        'AI & Machine Learning',
        'S.Kom · UMMI 2026'
    ];
    if (roleDisplay && !prefersReduced) {
        let ri = 0;
        setInterval(() => {
            ri = (ri + 1) % roles.length;
            roleDisplay.style.opacity = '0';
            setTimeout(() => {
                roleDisplay.textContent = roles[ri];
                roleDisplay.style.opacity = '1';
            }, 220);
        }, 3200);
        roleDisplay.style.transition = 'opacity 0.22s ease';
    }

    /* ----------------------------------------------------------------------
       5. RAIL INDEX SCROLL SPY
       ---------------------------------------------------------------------- */
    const railLinks = Array.from(document.querySelectorAll('.rail-nav a[data-section]'));
    const sections = railLinks.map((a) => document.getElementById(a.dataset.section)).filter(Boolean);

    const spy = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                railLinks.forEach((a) => a.classList.toggle('is-active', a.dataset.section === entry.target.id));
            }
        });
    }, { rootMargin: '-32% 0px -58% 0px' });
    sections.forEach((s) => spy.observe(s));

    /* ----------------------------------------------------------------------
       6. REVEAL ON SCROLL & COUNTER ANIMATION
       ---------------------------------------------------------------------- */
    const revealEls = document.querySelectorAll('.reveal');
    if (prefersReduced || !('IntersectionObserver' in window)) {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
        const revObs = new IntersectionObserver((entries, obs) => {
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    e.target.classList.add('is-visible');
                    obs.unobserve(e.target);
                }
            });
        }, { threshold: 0.1 });
        revealEls.forEach((el) => revObs.observe(el));
    }

    function formatNum(v, el) {
        if (el.dataset.format === 'id') return Math.round(v).toLocaleString('id-ID');
        const fixed = v.toFixed(parseInt(el.dataset.decimals || '0', 10));
        return el.dataset.comma === 'true' ? fixed.replace('.', ',') : fixed;
    }

    const counters = document.querySelectorAll('.counter');
    const cObs = new IntersectionObserver((entries, obs) => {
        entries.forEach((e) => {
            if (!e.isIntersecting) return;
            const el = e.target;
            const target = parseFloat(el.dataset.target || '0');
            obs.unobserve(el);
            if (prefersReduced) { el.textContent = formatNum(target, el); return; }
            const t0 = performance.now();
            const dur = 1100;
            function step(now) {
                const t = Math.min((now - t0) / dur, 1);
                const eased = 1 - Math.pow(1 - t, 3);
                el.textContent = formatNum(target * eased, el);
                if (t < 1) requestAnimationFrame(step);
                else el.textContent = formatNum(target, el);
            }
            requestAnimationFrame(step);
        });
    }, { threshold: 0.4 });
    counters.forEach((c) => cObs.observe(c));

    /* ----------------------------------------------------------------------
       7. PROJECT FILTER TABS
       ---------------------------------------------------------------------- */
    const fTabs = Array.from(document.querySelectorAll('.f-tab'));
    const projItems = Array.from(document.querySelectorAll('.proj-item'));

    fTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const cat = tab.dataset.filter;
            fTabs.forEach((t) => {
                const active = t === tab;
                t.classList.toggle('is-active', active);
                t.setAttribute('aria-selected', String(active));
            });
            projItems.forEach((item) => {
                item.classList.toggle('is-hidden', !(cat === 'all' || item.dataset.category === cat));
            });
            playClick(580, 0.035, 0.07);
        });
    });

    /* ----------------------------------------------------------------------
       8. SLIDE-OVER PROJECT DOSSIER DRAWER
       ---------------------------------------------------------------------- */
    const PROJECTS = [
        {
            fig: 'DOSSIER // FIG. A',
            cat: 'SKRIPSI · DATA SCIENCE & ML',
            title: 'Analisis Sentimen Pinjaman Online (Skripsi)',
            img: 'img/sentimen.png',
            desc: 'Sistem Aspect-Based Sentiment Analysis (ABSA) menggunakan model LSTM untuk memetakan opini masyarakat terhadap aplikasi pinjaman online ke dalam dashboard web interaktif.',
            features: [
                { icon: 'fa-solid fa-broom', text: '30.000 data scraping dibersihkan menjadi 8.705 ulasan bersih' },
                { icon: 'fa-solid fa-magnifying-glass-chart', text: 'Analisis sentimen aspek penagihan, bunga, dan privasi' },
                { icon: 'fa-solid fa-chart-pie', text: 'Dashboard visualisasi interaktif berbasis web' }
            ],
            tags: ['Python', 'TensorFlow', 'Flask', 'Pandas', 'Scikit-Learn'],
            live: 'https://analisis-sentimen-absa.vercel.app',
            repo: 'https://github.com/mhdprstyo/analisis-sentimen-absa'
        },
        {
            fig: 'DOSSIER // FIG. B',
            cat: 'WEB APPLICATION · FULL-STACK',
            title: 'Dzikir Tracker',
            img: 'img/dzikir.png',
            desc: 'Aplikasi web pelacak dzikir harian yang dirancang tenang dan praktis dengan fitur pengenalan suara otomatis serta manajemen target ibadah harian.',
            features: [
                { icon: 'fa-solid fa-microphone', text: 'Hitung otomatis lewat suara' },
                { icon: 'fa-solid fa-bullseye', text: 'Target harian dengan progres visual' },
                { icon: 'fa-solid fa-bell', text: 'Notifikasi audio pengingat' },
                { icon: 'fa-solid fa-users', text: 'Dukungan multi-profil pengguna' }
            ],
            tags: ['Laravel', 'SQLite', 'JavaScript', 'Blade', 'HTML', 'CSS'],
            live: 'https://dzikir-mprasetyo.vercel.app',
            repo: 'https://github.com/mhdprstyo/dzikir-app'
        },
        {
            fig: 'DOSSIER // FIG. C',
            cat: 'PLATFORM LATIHAN · FRONTEND',
            title: 'Latihan SKD',
            img: 'img/skd.png',
            desc: 'Platform simulasi latihan Seleksi Kompetensi Dasar (CPNS) dengan alur belajar terarah, petunjuk bertahap, penilaian otomatis, dan evaluasi ulang soal yang belum tepat.',
            features: [
                { icon: 'fa-solid fa-book', text: '190 soal latihan TIU, TWK, dan TKP' },
                { icon: 'fa-solid fa-stopwatch', text: 'Timer petunjuk & petunjuk bertahap' },
                { icon: 'fa-solid fa-square-check', text: 'Penilaian otomatis' },
                { icon: 'fa-solid fa-rotate-right', text: 'Evaluasi hasil dan ulang soal yang belum tepat' }
            ],
            tags: ['HTML', 'CSS', 'JavaScript'],
            live: 'https://latihan-skd-ss.vercel.app/',
            repo: 'https://github.com/mhdprstyo/latihan-skd'
        }
    ];

    const drawer = document.getElementById('dossierDrawer');
    const dFig = document.getElementById('dossierFig');
    const dCat = document.getElementById('dossierCat');
    const dTitle = document.getElementById('dossierTitle');
    const dImg = document.getElementById('dossierImg');
    const dDesc = document.getElementById('dossierDesc');
    const dFeatures = document.getElementById('dossierFeatures');
    const dTags = document.getElementById('dossierTags');
    const dLive = document.getElementById('dossierLive');
    const dRepo = document.getElementById('dossierRepo');

    function openDossier(index) {
        const p = PROJECTS[index];
        if (!p || !drawer) return;
        dFig.textContent = p.fig;
        dCat.textContent = p.cat;
        dTitle.textContent = p.title;
        dImg.src = p.img;
        dImg.alt = p.title;
        dDesc.textContent = p.desc;

        dFeatures.innerHTML = p.features
            .map((f) => `<li><i class="${f.icon}" aria-hidden="true"></i><span>${f.text}</span></li>`)
            .join('');
        dTags.innerHTML = p.tags.map((t) => `<span>${t}</span>`).join('');
        dLive.href = p.live;
        dRepo.href = p.repo;

        drawer.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        playClick(420, 0.05, 0.08);
    }

    function closeDossier() {
        drawer?.classList.remove('is-open');
        drawer?.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
    }

    document.querySelectorAll('[data-dossier]').forEach((btn) => {
        btn.addEventListener('click', () => openDossier(parseInt(btn.dataset.dossier, 10)));
    });
    document.querySelectorAll('[data-close-drawer]').forEach((el) => el.addEventListener('click', closeDossier));

    /* ----------------------------------------------------------------------
       9. MECHANICAL KEYCAP SKILLS BOARD + LIVE READOUT
       ---------------------------------------------------------------------- */
    const readoutKey = document.getElementById('readoutKey');
    const readoutDesc = document.getElementById('readoutDesc');
    const keycaps = Array.from(document.querySelectorAll('.keycap'));

    keycaps.forEach((cap, idx) => {
        const showInfo = () => {
            if (readoutKey) readoutKey.textContent = cap.dataset.key || 'INFO';
            if (readoutDesc) readoutDesc.textContent = cap.dataset.desc || '';
        };

        cap.addEventListener('pointerenter', showInfo);
        cap.addEventListener('focus', showInfo);
        cap.addEventListener('click', () => {
            showInfo();
            cap.classList.add('is-pressed');
            setTimeout(() => cap.classList.remove('is-pressed'), 120);
            // Slightly varied musical mechanical click per key!
            playClick(380 + (idx % 9) * 52, 0.045, 0.09);
        });
    });

    /* ----------------------------------------------------------------------
       10. PROOF SHEET CERTIFICATE LIGHTBOX
       ---------------------------------------------------------------------- */
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightboxImg');
    const lbTitle = document.getElementById('lightboxTitle');
    const lbDesc = document.getElementById('lightboxDesc');

    function closeLightbox() {
        lightbox?.classList.remove('is-open');
        lightbox?.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
    }

    document.querySelectorAll('[data-lightbox-img]').forEach((btn) => {
        btn.addEventListener('click', () => {
            if (!lightbox || !lbImg) return;
            lbImg.src = btn.dataset.lightboxImg;
            lbImg.alt = btn.dataset.lightboxTitle || '';
            if (lbTitle) lbTitle.textContent = btn.dataset.lightboxTitle || '';
            if (lbDesc) lbDesc.textContent = btn.dataset.lightboxDesc || '';
            lightbox.classList.add('is-open');
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.classList.add('modal-open');
            playClick(500, 0.04, 0.07);
        });
    });

    document.querySelectorAll('[data-close-lightbox]').forEach((el) => el.addEventListener('click', closeLightbox));

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (drawer?.classList.contains('is-open')) closeDossier();
            if (lightbox?.classList.contains('is-open')) closeLightbox();
        }
    });

    /* ----------------------------------------------------------------------
       11. COPY EMAIL + VERMILION RUBBER STAMP ANIMATION
       ---------------------------------------------------------------------- */
    const copyBtn = document.getElementById('copyEmailBtn');
    const stamp = document.getElementById('copiedStamp');
    let stampTimer = null;

    copyBtn?.addEventListener('click', async () => {
        const email = copyBtn.dataset.email || 'prasetyomuhammad55@gmail.com';
        try {
            await navigator.clipboard.writeText(email);
        } catch (err) {
            const ta = document.createElement('textarea');
            ta.value = email;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
        }
        playClick(220, 0.09, 0.14); // Deeper satisfying stamp thunk
        if (stamp) {
            stamp.classList.remove('is-stamped');
            void stamp.offsetWidth;
            stamp.classList.add('is-stamped');
            clearTimeout(stampTimer);
            stampTimer = setTimeout(() => stamp.classList.remove('is-stamped'), 2600);
        }
    });
})();
