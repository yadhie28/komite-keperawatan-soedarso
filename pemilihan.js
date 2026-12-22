/**
 * ============================================================================
 * MODUL E-VOTING RESMI
 * PEMILIHAN KETUA KOMITE KEPERAWATAN (2027–2030) RSUD dr. SOEDARSO PONTIANAK
 * ============================================================================
 * Jadwal dibaca dari satu sumber kebenaran: window.KOMKEP_CONFIG (config.js)
 * Catatan:
 * 1. Tidak menggunakan modal "Portal Sistem Kredensialing" di halaman ini.
 * 2. Seluruh penulisan NIP/NIPPPK/NIK tanpa spasi.
 * 3. Panel Panitia/Admin hanya untuk 24 Pengurus Komite sesuai SK Direktur.
 * ============================================================================
 */

(function () {
  'use strict';

  const SIMULATION_ELECTION_ID = (window.KOMKEP_CONFIG && window.KOMKEP_CONFIG.ELECTION_ID) || 'e1ec7100-2026-1221-0000-202720300001';

  const DEFAULT_GRADIENTS = [
    'linear-gradient(135deg, #0d5f5b 0%, #0f766e 100%)',
    'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
    'linear-gradient(135deg, #065f46 0%, #059669 100%)',
    'linear-gradient(135deg, #7c2d12 0%, #d97706 100%)',
    'linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)',
    'linear-gradient(135deg, #0f172a 0%, #334155 100%)',
    'linear-gradient(135deg, #831843 0%, #db2777 100%)',
    'linear-gradient(135deg, #115e59 0%, #0d9488 100%)',
    'linear-gradient(135deg, #1e40af 0%, #0284c7 100%)',
    'linear-gradient(135deg, #3f6212 0%, #65a30d 100%)'
  ];

  const DEFAULT_BADGE_COLORS = [
    '#0d5f5b', '#2563eb', '#059669', '#d97706', '#7c3aed',
    '#334155', '#db2777', '#0d9488', '#0284c7', '#65a30d'
  ];

  function formatNum(num) {
    return String(num || 0).padStart(2, '0');
  }

  function hasBallotNumber(c) {
    const n = Number(c && c.number);
    return Number.isFinite(n) && n > 0;
  }

  function getCandidateInitials(name) {
    const clean = String(name || '')
      .replace(/\b(Ns|dr|Dr|H|Hj)\.?\s+/gi, '')
      .split(',')[0]
      .trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'C';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function getConfiguredCandidates() {
    const cfg = window.KOMKEP_CONFIG || {};
    const shouldShow = Boolean(cfg.TAMPILKAN_CALON || cfg.PEMILIHAN_AKTIF);
    if (!shouldShow || !Array.isArray(cfg.CALON_RESMI)) return [];
    const list = cfg.CALON_RESMI
      .filter(c => c && (String(c.name || '').trim() !== '' || cfg.TAMPILKAN_CALON))
      .map((c, idx) => {
        const rawNum = Number(c.number);
        const num = (Number.isFinite(rawNum) && rawNum > 0) ? rawNum : null;
        return {
          ...c,
          id: c.id || `calon-${formatNum(idx + 1)}`,
          number: num,
          name: String(c.name || '').trim() || `Calon Ketua Komite ${formatNum(idx + 1)}`,
          unit: String(c.unit || '').trim() || 'RSUD dr. Soedarso',
          pengalaman: String(c.pengalaman || '').trim() || '-',
          visi: String(c.visi || '').trim(),
          misi: String(c.misi || '').trim(),
          cv: c.cv && typeof c.cv === 'object' ? c.cv : null,
          photoGradient: c.photoGradient || DEFAULT_GRADIENTS[idx % DEFAULT_GRADIENTS.length],
          badgeColor: c.badgeColor || DEFAULT_BADGE_COLORS[idx % DEFAULT_BADGE_COLORS.length]
        };
      });
    if (list.length > 0 && list.every(hasBallotNumber)) {
      list.sort((a, b) => a.number - b.number);
    }
    return list;
  }

  const CANDIDATES_RESMI = getConfiguredCandidates();

  const state = {
    election: {
      id: SIMULATION_ELECTION_ID,
      title: 'Pemilihan Ketua Komite Keperawatan (2027–2030)',
      period: '2027–2030',
      nomorBeritaAcara: 'Belum diterbitkan'
    },
    candidates: CANDIDATES_RESMI,
    activeSubTab: 'voting',
    pendingCandidateId: null,
    lastOpenState: null,
    countdownTimer: null
  };

  function notify(msg, type = 'info') {
    if (typeof window.showToast === 'function') {
      window.showToast(msg, type);
    } else {
      alert(msg);
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getActivePortalUser() {
    if (window.state && window.state.currentUser) {
      return window.state.currentUser;
    }
    try {
      const saved = localStorage.getItem('komite_auth_user');
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return null;
  }

  const PANITIA_ADHOC_NIPS = [
    '198911022014021002', // M. Mushlihuddin, S.Kep., Ns (Ketua)
    '198212282003121005', // Ns. Rusmulyadi, S.Kep., MARS (Sekretaris)
    '199311132020121012', // Ns. Noveriansyah Akbar, S.Kep. (Verifikasi)
    '198606052022211002', // Herkulanus Yunus, A.Md.Kep (Verifikasi)
    '198806092023211004', // Stevanus Darmo, A.Md.Kep., SKM (Pemungutan & Penghitungan)
    '198205292006042012', // Diana Rachmawati, S.ST (Pemungutan & Penghitungan)
    '199704212022041001'  // Munazzil, A.Md.Kep. (Data Pemilih & Sistem Informasi)
  ];

  function getPanitiaAdHocMember(user) {
    if (!user) return null;
    const cleanId = String(user.nip || user.id_login || user.username || '').replace(/\s+/g, '');
    const list = (window.KOMITE_DATA && window.KOMITE_DATA.panitiaAdHocSK && Array.isArray(window.KOMITE_DATA.panitiaAdHocSK.anggota))
      ? window.KOMITE_DATA.panitiaAdHocSK.anggota
      : [];
    return list.find(p => String(p.nip || '').replace(/\s+/g, '') === cleanId) || null;
  }

  function isPengurusKomite(user) {
    if (!user) return false;
    const cleanId = String(user.nip || user.id_login || user.username || '').replace(/\s+/g, '');
    return Boolean(user.isPanitiaAdHoc === true || PANITIA_ADHOC_NIPS.includes(cleanId));
  }

  function isSimulationMode() {
    const cfg = window.KOMKEP_CONFIG || {};
    if (typeof cfg.IS_SIMULASI === 'boolean') return cfg.IS_SIMULASI;
    const lbl = `${cfg.LABEL_PEMILIHAN || ''} ${cfg.JADWAL_LABEL || ''}`.toUpperCase();
    return lbl.includes('SIMULASI');
  }

  function getOfficialVotingScheduleLabel() {
    const cfg = window.KOMKEP_CONFIG || {};
    return cfg.JADWAL_PEMUNGUTAN_RESMI_LABEL || 'Senin, 21 Desember 2026 pukul 09.00 WIB – Selasa, 22 Desember 2026 pukul 09.00 WIB';
  }

  function buildSimulationNoticeHtml() {
    const officialSched = escapeHtml(getOfficialVotingScheduleLabel());
    return `
      <div style="font-weight: 800; color: #92400e; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
        <i class="fa-solid fa-triangle-exclamation" style="color: #d97706;"></i>
        PEMBERITAHUAN: INI ADALAH SIMULASI PEMUNGUTAN SUARA
      </div>
      <div>
        Suara yang Anda berikan saat ini merupakan <strong>uji coba sistem (simulasi)</strong> dan <strong>tidak dihitung</strong> sebagai hasil pemilihan resmi.
      </div>
      <div style="margin-top: 6px; padding-top: 6px; border-top: 1px dashed #fcd34d; font-weight: 700; color: #92400e;">
        <i class="fa-solid fa-calendar-check"></i> Jadwal Pemungutan Suara Resmi:<br>
        <span style="color: #0f172a;">${officialSched}</span>
      </div>
    `;
  }

  function getSchedule() {
    if (window.SupabaseKomkep && typeof window.SupabaseKomkep.checkElectionSchedule === 'function') {
      return window.SupabaseKomkep.checkElectionSchedule();
    }
    return {
      isOpen: false,
      isBefore: true,
      isUnscheduled: true,
      isAfter: false,
      countdownStr: 'Belum Dijadwalkan',
      statusText: 'Belum ada jadwal pemilihan resmi yang aktif',
      disclaimer: (window.KOMKEP_CONFIG && window.KOMKEP_CONFIG.LABEL_PEMILIHAN) || 'PEMILIHAN KETUA KOMITE KEPERAWATAN (2027–2030)'
    };
  }

  function getUserReceipt(user) {
    if (!user || !window.SupabaseKomkep || typeof window.SupabaseKomkep.getVoterRecord !== 'function') {
      return null;
    }
    const id = user.id_login || user.nip || user.username;
    return window.SupabaseKomkep.getVoterRecord(id);
  }

  function startCountdownLoop() {
    if (state.countdownTimer) return;
    state.countdownTimer = setInterval(() => {
      const sched = getSchedule();
      const cdEl = document.getElementById('pemilihanCountdownLive');
      const statusBadgeEl = document.getElementById('pemilihanScheduleBadgeLive');
      const wajibCdEl = document.getElementById('wajibVoteCountdown');
      const wajibStickyCdEl = document.getElementById('wajibStickyCountdown');
      if (cdEl) cdEl.textContent = sched.countdownStr;
      if (statusBadgeEl) statusBadgeEl.textContent = sched.statusText;
      if (wajibCdEl) wajibCdEl.textContent = sched.countdownStr;
      if (wajibStickyCdEl) wajibStickyCdEl.textContent = sched.countdownStr;
      if (!sched.isOpen && typeof window.onMandatoryVoteCompleted === 'function') {
        window.onMandatoryVoteCompleted();
      }
      if (typeof window.updateBerandaElectionBanner === 'function') {
        window.updateBerandaElectionBanner();
      }
      // Otomatis buka/tutup bilik suara begitu melewati 09.00 WIB
      if (state.lastOpenState !== null && state.lastOpenState !== sched.isOpen) {
        renderAll();
      }
      state.lastOpenState = sched.isOpen;
    }, 1000);
  }

  function syncPanitiaHasilActionsVisibility(userParam) {
    const user = userParam !== undefined ? userParam : getActivePortalUser();
    const isPanitia = isPengurusKomite(user);
    const panitiaActionsWrap = document.getElementById('pemilihanPanitiaHasilActions');
    const btnBA = document.getElementById('btnCetakBeritaAcaraHasil');
    const btnEmail = document.getElementById('btnKirimEmailHasil');

    if (panitiaActionsWrap) {
      panitiaActionsWrap.style.setProperty('display', isPanitia ? 'flex' : 'none', 'important');
      panitiaActionsWrap.hidden = !isPanitia;
      panitiaActionsWrap.setAttribute('aria-hidden', isPanitia ? 'false' : 'true');
    }
    if (btnBA) {
      btnBA.style.setProperty('display', isPanitia ? 'inline-flex' : 'none', 'important');
      btnBA.hidden = !isPanitia;
      btnBA.setAttribute('aria-hidden', isPanitia ? 'false' : 'true');
      btnBA.disabled = !isPanitia;
      btnBA.style.cursor = isPanitia ? 'pointer' : 'not-allowed';
      btnBA.style.opacity = isPanitia ? '1' : '0.65';
      btnBA.style.background = isPanitia ? '#0d5f5b' : '#94a3b8';
    }
    if (btnEmail) {
      btnEmail.style.setProperty('display', isPanitia ? 'inline-flex' : 'none', 'important');
      btnEmail.hidden = !isPanitia;
      btnEmail.setAttribute('aria-hidden', isPanitia ? 'false' : 'true');
      btnEmail.disabled = !isPanitia;
      btnEmail.style.cursor = isPanitia ? 'pointer' : 'not-allowed';
      btnEmail.style.opacity = isPanitia ? '1' : '0.65';
    }
    return isPanitia;
  }

  async function renderAll() {
    const sched = getSchedule();
    state.lastOpenState = sched.isOpen;
    // Sinkronkan status suara pemilih dari server pusat bila aktif
    const user = getActivePortalUser();
    // Kunci segera tombol Cetak Berita Acara & Kirim ke Email Komite sebelum request async
    syncPanitiaHasilActionsVisibility(user);
    if (user && window.SupabaseKomkep && typeof window.SupabaseKomkep.getVoterRecordAsync === 'function') {
      await window.SupabaseKomkep.getVoterRecordAsync(user.id_login || user.nip || user.username);
    }
    renderDisclaimerBanner(sched);
    renderUserPill();
    renderSubTabNavigation();
    renderVotingCards(sched);
    await renderResults(sched);
    renderProfileView(sched);
    await renderAdminPanel(sched);
    startCountdownLoop();
  }

  function renderDisclaimerBanner(sched) {
    const pane = document.getElementById('pane-evoting');
    if (!pane) return;

    let banner = document.getElementById('pemilihanSimulasiDisclaimerBanner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'pemilihanSimulasiDisclaimerBanner';
      pane.insertBefore(banner, pane.children[1] || pane.firstChild);
    }

    const bg = sched.isOpen ? '#ecfdf5' : (sched.isBefore ? '#fffbeb' : '#f1f5f9');
    const border = sched.isOpen ? '#10b981' : (sched.isBefore ? '#f59e0b' : '#64748b');
    const iconBg = sched.isOpen ? '#059669' : (sched.isBefore ? '#d97706' : '#475569');
    const titleColor = sched.isOpen ? '#065f46' : (sched.isBefore ? '#92400e' : '#334155');
    const iconClass = sched.isOpen ? 'fa-check-to-slot' : (sched.isBefore ? 'fa-hourglass-half' : 'fa-flag-checkered');
    const cdLabel = sched.isBefore ? 'Dibuka dalam:' : (sched.isOpen ? 'Sisa waktu:' : 'Status:');

    banner.style.cssText = `background: ${bg}; border: 2px solid ${border}; border-radius: 12px; padding: 1rem 1.25rem; margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; box-shadow: var(--shadow-sm);`;
    banner.innerHTML = `
      <div style="display: flex; align-items: center; gap: 0.85rem; flex: 1; min-width: 260px;">
        <div style="width: 44px; height: 44px; border-radius: 10px; background: ${iconBg}; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 1.25rem; flex-shrink: 0;">
          <i class="fa-solid ${iconClass}"></i>
        </div>
        <div>
          <div style="font-size: 0.82rem; font-weight: 900; color: ${titleColor}; text-transform: uppercase; letter-spacing: 0.4px;">
            ${escapeHtml((window.KOMKEP_CONFIG && window.KOMKEP_CONFIG.LABEL_PEMILIHAN) || 'PEMILIHAN KETUA KOMITE KEPERAWATAN (2027–2030)')}
          </div>
          <div id="pemilihanScheduleBadgeLive" style="font-size: 0.86rem; font-weight: 700; color: #0f172a; margin-top: 2px;">
            ${escapeHtml(sched.statusText)}
          </div>
          <div style="font-size: 0.78rem; color: #475569; margin-top: 2px;">
            Jadwal: <strong>${escapeHtml((window.KOMKEP_CONFIG && window.KOMKEP_CONFIG.JADWAL_LABEL) || 'Belum ada jadwal pemilihan resmi yang aktif')}</strong>
          </div>
        </div>
      </div>
      <div style="text-align: right; background: rgba(255,255,255,0.85); border: 1px solid ${border}; border-radius: 10px; padding: 0.5rem 0.9rem; min-width: 150px;">
        <div style="font-size: 0.7rem; font-weight: 700; color: #64748b; text-transform: uppercase;">${cdLabel}</div>
        <div id="pemilihanCountdownLive" style="font-size: 1.2rem; font-weight: 900; font-family: monospace; color: ${titleColor};">
          ${escapeHtml(sched.countdownStr)}
        </div>
      </div>
    `;
  }

  function renderUserPill() {
    const pill = document.getElementById('pemilihanUserPill');
    const actionBox = document.getElementById('pemilihanAuthActionBox');
    if (!pill || !actionBox) return;

    const user = getActivePortalUser();
    if (!user || user.role === 'guest') {
      pill.innerHTML = `
        <span style="font-size: 0.82rem; color: var(--text-muted); display: inline-flex; align-items: center; gap: 0.4rem;">
          <i class="fa-solid fa-lock"></i> Belum Masuk Akun
        </span>
      `;
      actionBox.innerHTML = `
        <button type="button" class="btn-secondary" onclick="logoutToPortal()" style="font-size: 0.78rem; padding: 5px 12px; border-radius: 6px;">
          <i class="fa-solid fa-right-to-bracket"></i> Masuk Akun Portal
        </button>
      `;
    } else {
      const cleanId = String(user.nip || user.id_login || user.username || '-').replace(/\s+/g, '');
      const receipt = getUserReceipt(user);
      const statusChip = receipt
        ? '<span style="font-size:0.7rem;font-weight:800;padding:2px 8px;border-radius:999px;background:#dcfce7;color:#166534;">Sudah Memilih</span>'
        : '<span style="font-size:0.7rem;font-weight:800;padding:2px 8px;border-radius:999px;background:#fef3c7;color:#92400e;">Belum Memilih</span>';
      pill.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem; background: var(--bg-surface); border: 1px solid var(--border-subtle); padding: 4px 10px; border-radius: 8px;">
          <div style="width: 24px; height: 24px; border-radius: 50%; background: #0d5f5b; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 0.72rem; font-weight: bold;">
            ${escapeHtml((user.name || 'P').charAt(0))}
          </div>
          <div style="line-height: 1.2;">
            <div style="font-size: 0.8rem; font-weight: 800; color: var(--text-main); display:flex; align-items:center; gap:6px;">
              ${escapeHtml(user.name)} ${statusChip}
            </div>
            <div style="font-size: 0.72rem; color: var(--text-muted); font-family: monospace;">ID: ${escapeHtml(cleanId)} &bull; ${escapeHtml(user.unit || 'RSUD dr. Soedarso')}</div>
          </div>
        </div>
      `;
      actionBox.innerHTML = receipt
        ? `<button type="button" class="btn-secondary" onclick="window.PemilihanKomkep.openSlipBuktiModal()" style="font-size: 0.78rem; padding: 5px 12px; border-radius: 6px;"><i class="fa-solid fa-receipt"></i> Lihat Bukti Suara</button>`
        : '';
    }
  }

  function renderSubTabNavigation() {
    const user = getActivePortalUser();
    const canAdmin = isPengurusKomite(user);
    const validTabs = canAdmin ? ['voting', 'hasil', 'profil', 'admin'] : ['voting', 'hasil', 'profil'];
    if (!validTabs.includes(state.activeSubTab)) {
      state.activeSubTab = 'voting';
    }

    const adminBtn = document.getElementById('pemilihan-nav-admin');
    if (adminBtn) {
      adminBtn.style.display = canAdmin ? 'flex' : 'none';
    }

    ['voting', 'hasil', 'profil', 'admin'].forEach(t => {
      const btn  = document.getElementById(`pemilihan-nav-${t}`);
      const pane = document.getElementById(`pemilihan-subpane-${t}`);
      if (btn && (t !== 'admin' || canAdmin)) {
        if (t === state.activeSubTab) {
          btn.style.background = '#0d5f5b';
          btn.style.color      = '#ffffff';
          btn.style.fontWeight = '800';
          btn.style.border     = '2px solid #0d5f5b';
          btn.classList.add('active');
        } else {
          btn.style.background = '#f8fafc';
          btn.style.color      = '#334155';
          btn.style.fontWeight = '600';
          btn.style.border     = '1.5px solid #cbd5e1';
          btn.classList.remove('active');
        }
      }
      if (pane) {
        pane.style.display = (t === state.activeSubTab && (t !== 'admin' || canAdmin)) ? 'block' : 'none';
      }
    });
  }

  function renderVotingCards(sched) {
    const container = document.getElementById('pemilihanVotingGrid');
    const statusBox = document.getElementById('pemilihanVoterStatusBox');
    if (!container) return;

    const user = getActivePortalUser();
    const receipt = getUserReceipt(user);
    const canVoteNow = Boolean(sched.isOpen && user && user.role !== 'guest' && !receipt);

    if (statusBox) {
      if (receipt) {
        statusBox.innerHTML = `
          <div style="background: #ecfdf5; border: 2px solid #10b981; border-radius: 14px; padding: 1.4rem; text-align: center;">
            <i class="fa-solid fa-circle-check" style="font-size: 2.2rem; color: #059669; margin-bottom: 0.5rem;"></i>
            <div style="font-size: 1.08rem; font-weight: 900; color: #065f46;">Terima Kasih! Hak Suara Anda Telah Tercatat</div>
            <div style="font-size: 0.85rem; color: #047857; margin-top: 0.3rem;">
              Kode Bukti Suara Rahasia: <strong style="font-family: monospace; font-size: 0.95rem;">${escapeHtml(receipt.kode_bukti)}</strong> &bull; ${escapeHtml(receipt.waktu_wib)}
            </div>
            <div style="margin-top: 0.85rem;">
              <button type="button" class="btn-primary" onclick="window.PemilihanKomkep.openSlipBuktiModal()" style="background: #0d5f5b; border: none; padding: 0.55rem 1.2rem; font-size: 0.84rem;">
                <i class="fa-solid fa-receipt"></i> Tampilkan / Cetak Slip Bukti Suara
              </button>
            </div>
          </div>
        `;
      } else if (sched.isBefore) {
        statusBox.innerHTML = `
          <div style="background: #fffbeb; border: 2px solid #f59e0b; border-radius: 14px; padding: 1.4rem; text-align: center;">
            <i class="fa-solid fa-clock" style="font-size: 2rem; color: #d97706; margin-bottom: 0.5rem;"></i>
            <div style="font-size: 1.08rem; font-weight: 900; color: #92400e;">Bilik Suara Belum Dibuka</div>
            <div style="font-size: 0.85rem; color: #78350f; margin-top: 0.35rem;">
              ${escapeHtml((window.KOMKEP_CONFIG && window.KOMKEP_CONFIG.JADWAL_LABEL) || 'Belum ada jadwal pemilihan resmi yang aktif')}.
            </div>
          </div>
        `;
      } else if (sched.isAfter) {
        statusBox.innerHTML = `
          <div style="background: #f1f5f9; border: 2px solid #94a3b8; border-radius: 14px; padding: 1.4rem; text-align: center;">
            <i class="fa-solid fa-flag-checkered" style="font-size: 2rem; color: #0d5f5b; margin-bottom: 0.5rem;"></i>
            <div style="font-size: 1.08rem; font-weight: 900; color: #0f172a;">Pemungutan Suara Resmi Telah Selesai &amp; Ditutup</div>
            <div style="font-size: 0.85rem; color: #475569; margin-top: 0.35rem;">
              Bilik suara ditutup pada Selasa, 22 Desember 2026 pukul 09.00 WIB. Hasil akhir perolehan suara sudah terbuka pada tab <strong>Rekapitulasi &amp; Hasil</strong>.
            </div>
            <div style="margin-top: 0.85rem;">
              <button type="button" class="btn-primary" onclick="window.PemilihanKomkep.switchSubtab('hasil')" style="background: #0d5f5b; border: none; padding: 0.58rem 1.15rem; font-size: 0.83rem; font-weight: 700; border-radius: 9px; cursor: pointer;">
                <i class="fa-solid fa-chart-column"></i> Lihat Hasil Resmi E-Voting
              </button>
            </div>
          </div>
        `;
      } else {
        statusBox.innerHTML = `
          <div style="background: #f0fdfa; border: 2px solid #14b8a6; border-radius: 14px; padding: 1.2rem; display: flex; align-items: center; gap: 0.9rem; flex-wrap: wrap;">
            <i class="fa-solid fa-shield-halved" style="font-size: 1.8rem; color: #0d9488;"></i>
            <div style="flex: 1; min-width: 240px;">
              <div style="font-size: 0.98rem; font-weight: 900; color: #0f766e;">Bilik Suara AKTIF (LUBER &amp; JURDIL)</div>
              <div style="font-size: 0.83rem; color: #115e59; margin-top: 2px;">
                Pilih <strong>1 (satu)</strong> calon di bawah ini. Pilihan Anda bersifat rahasia dan tidak terhubung dengan identitas NIP Anda.
              </div>
            </div>
          </div>
        `;
      }
    }

    if (!state.candidates || state.candidates.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; background: var(--bg-surface); border: 1.5px dashed var(--border-subtle); border-radius: 14px; padding: 2.25rem 1.5rem; text-align: center; color: var(--text-muted);">
          <i class="fa-solid fa-box-open" style="font-size: 2rem; color: var(--primary-500); margin-bottom: 0.65rem; display: block;"></i>
          <div style="font-size: 1rem; font-weight: 800; color: var(--text-main);">Belum ada data calon resmi</div>
          <div style="font-size: 0.84rem; margin-top: 0.35rem;">Daftar calon dan jadwal pemungutan suara akan ditampilkan setelah ditetapkan oleh Panitia Pemilihan Komite Keperawatan.</div>
        </div>
      `;
      return;
    }

    container.innerHTML = state.candidates.map(c => {
      const hasNum = hasBallotNumber(c);
      const noStr = hasNum ? formatNum(c.number) : '';
      const badgeHtml = hasNum
        ? `<div style="position: absolute; top: 12px; left: 12px; background: rgba(255,255,255,0.25); border: 1px solid rgba(255,255,255,0.3); color: #fff; font-weight: 900; font-size: 0.74rem; padding: 3px 10px; border-radius: 20px;">NOMOR URUT ${noStr}</div>`
        : '';
      let btnHtml = '';
      if (canVoteNow) {
        btnHtml = `
          <button type="button" class="btn-primary" onclick="window.PemilihanKomkep.openVoteModal('${c.id}')" style="width: 100%; justify-content: center; padding: 0.72rem; font-size: 0.85rem; font-weight: 800; border-radius: 10px; background: #0d5f5b; border: none; cursor: pointer;">
            <i class="fa-solid fa-check-to-slot"></i> ${hasNum ? `PILIH NOMOR URUT ${noStr}` : 'PILIH CALON INI'}
          </button>
        `;
      } else {
        const label = receipt
          ? 'HAK SUARA SUDAH DIGUNAKAN'
          : (sched.isBefore ? 'BELUM DIBUKA' : 'PEMILIHAN DITUTUP');
        btnHtml = `
          <button type="button" class="btn-primary" disabled style="width: 100%; justify-content: center; padding: 0.7rem; font-size: 0.8rem; font-weight: 800; border-radius: 10px; background: #94a3b8; cursor: not-allowed; border: none;">
            <i class="fa-solid fa-lock"></i> ${label}
          </button>
        `;
      }

      const videoLinkBtn = c.videoUrl
        ? `<button type="button" class="btn-secondary" onclick="window.PemilihanKomkep.openCandidateVideo('${c.id}')" style="width: 100%; justify-content: center; padding: 0.55rem; font-size: 0.78rem; font-weight: 700; border-radius: 8px; margin-bottom: 0.5rem;">
             <i class="fa-solid fa-circle-play" style="color: #0d5f5b;"></i> Tonton Video Visi &amp; Misi
           </button>`
        : '';

      const cv = c.cv || {};
      const topEdu = Array.isArray(cv.pendidikan) && cv.pendidikan[0] ? cv.pendidikan[0] : null;
      const topJob = Array.isArray(cv.pekerjaan) && cv.pekerjaan[0] ? cv.pekerjaan[0] : null;
      const ballotMetaHtml = Array.isArray(cv.metaBadges) && cv.metaBadges.length
        ? `<div style="display:flex;flex-wrap:wrap;gap:0.35rem;margin-bottom:0.55rem;">${cv.metaBadges.map(b => `<span class="komkep-cv-pill">${escapeHtml(b)}</span>`).join('')}</div>`
        : '';
      const cvSummaryBallot = (topEdu || topJob)
        ? `
            ${ballotMetaHtml}
            ${topJob ? `<div style="font-size:0.8rem;color:#1e293b;line-height:1.45;margin-bottom:0.3rem;"><i class="fa-solid fa-briefcase" style="color:#0d5f5b;width:15px;"></i> <strong>${escapeHtml(topJob.jabatan)}</strong> <span style="color:#64748b;">(${escapeHtml(topJob.tahun)})</span></div>` : ''}
            ${topEdu ? `<div style="font-size:0.79rem;color:#475569;line-height:1.45;"><i class="fa-solid fa-graduation-cap" style="color:#0d5f5b;width:15px;"></i> ${escapeHtml(topEdu.jenjang)} &bull; ${escapeHtml(topEdu.institusi)} (${escapeHtml(topEdu.tahun)})</div>` : ''}
            <button type="button" class="komkep-cv-inline-link" onclick="window.PemilihanKomkep.openCandidateCv('${escapeHtml(c.id)}')">
              <i class="fa-solid fa-id-card"></i> Lihat CV Lengkap (DRH)
            </button>
          `
        : `<p style="font-size: 0.82rem; line-height: 1.5; color: #475569; margin: 0;">${escapeHtml(c.pengalaman !== '-' ? c.pengalaman : c.unit)}</p>`;

      return `
        <div style="background: var(--bg-surface); border: 2px solid ${canVoteNow ? '#cbd5e1' : '#e2e8f0'}; border-radius: 16px; overflow: hidden; box-shadow: var(--shadow-sm); display: flex; flex-direction: column; opacity: ${canVoteNow ? '1' : '0.85'};">
          <div style="background: ${c.photoGradient}; padding: 1.5rem 1rem; text-align: center; color: #ffffff; position: relative;">
            ${badgeHtml}
            <div style="width: 72px; height: 72px; margin: 0 auto; border-radius: 50%; background: rgba(255,255,255,0.2); border: 3px solid rgba(255,255,255,0.6); display: flex; align-items: center; justify-content: center; font-size: 1.65rem; font-weight: 900;">
              ${c.isAbstain ? '<i class="fa-solid fa-ban fa-sm"></i>' : escapeHtml(getCandidateInitials(c.name))}
            </div>
            <h3 style="font-size: 1rem; font-weight: 800; margin-top: 0.75rem; line-height: 1.3;">${escapeHtml(c.name)}</h3>
            <div style="font-size: 0.8rem; opacity: 0.9; margin-top: 2px;">${escapeHtml(c.unit)}</div>
          </div>

          <div style="padding: 1.25rem; flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem;">
            <div>
              ${cvSummaryBallot}
            </div>
            <div>
              ${videoLinkBtn}
              ${btnHtml}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function openVoteModal(candidateId) {
    const sched = getSchedule();
    if (!sched.isOpen) {
      notify(sched.isBefore ? 'Bilik suara baru dibuka pukul 09.00 WIB.' : 'Pemungutan suara telah ditutup.', 'warning');
      return;
    }
    const user = getActivePortalUser();
    if (!user || user.role === 'guest') {
      notify('Silakan masuk akun terlebih dahulu.', 'warning');
      return;
    }
    if (getUserReceipt(user)) {
      notify('Anda sudah menggunakan hak suara pada pemilihan ini.', 'info');
      return;
    }
    const cand = state.candidates.find(c => c.id === candidateId);
    if (!cand) return;

    state.pendingCandidateId = candidateId;
    const numEl = document.getElementById('modalVoteCandNum');
    const nameEl = document.getElementById('modalVoteCandName');
    const unitEl = document.getElementById('modalVoteCandUnit');
    if (numEl) {
      if (hasBallotNumber(cand)) {
        numEl.textContent = `NOMOR URUT ${formatNum(cand.number)}`;
        numEl.style.display = 'inline-block';
      } else {
        numEl.textContent = '';
        numEl.style.display = 'none';
      }
    }
    if (nameEl) nameEl.textContent = cand.name;
    if (unitEl) unitEl.textContent = cand.unit;

    const simNotice = document.getElementById('modalVoteSimulasiNotice');
    if (simNotice) {
      if (isSimulationMode() && !isPengurusKomite(user)) {
        simNotice.innerHTML = buildSimulationNoticeHtml();
        simNotice.style.display = 'block';
      } else {
        simNotice.innerHTML = '';
        simNotice.style.display = 'none';
      }
    }

    const modal = document.getElementById('modalKonfirmasiVoting');
    if (modal) {
      modal.classList.add('active');
      modal.style.display = 'flex';
    }
  }

  function closeVoteModal() {
    state.pendingCandidateId = null;
    const modal = document.getElementById('modalKonfirmasiVoting');
    if (modal) {
      modal.classList.remove('active');
      modal.style.display = 'none';
    }
  }

  async function confirmVote() {
    const user = getActivePortalUser();
    if (!user || !state.pendingCandidateId) return;

    const idLogin = user.id_login || user.nip || user.username;
    const res = await window.SupabaseKomkep.castVote(state.election.id, idLogin, state.pendingCandidateId);
    closeVoteModal();

    if (!res || !res.success) {
      notify(res?.message || 'Gagal menyimpan suara.', 'warning');
      await renderAll();
      return;
    }

    if (isSimulationMode() && !isPengurusKomite(user)) {
      notify(
        `Suara SIMULASI Anda berhasil direkam. Perhatian: ini adalah uji coba sistem — pemungutan suara resmi dilaksanakan pada ${getOfficialVotingScheduleLabel()}.`,
        'info'
      );
    } else {
      notify('Suara rahasia Anda berhasil direkam! Akses penuh Portal Komite Keperawatan kini terbuka.', 'success');
    }
    if (typeof window.onMandatoryVoteCompleted === 'function') {
      window.onMandatoryVoteCompleted();
    }
    await renderAll();
    openSlipBuktiModal(res.receipt);
  }

  function openSlipBuktiModal(receiptParam = null) {
    const user = getActivePortalUser();
    const receipt = receiptParam || getUserReceipt(user);
    if (!receipt) {
      notify('Belum ada bukti suara untuk akun ini.', 'info');
      return;
    }
    const cleanId = String(user?.nip || user?.id_login || '-').replace(/\s+/g, '');
    const tEl = document.getElementById('slipTokenBukti');
    const nEl = document.getElementById('slipNamaPemilih');
    const idEl = document.getElementById('slipNipPemilih');
    const uEl = document.getElementById('slipUnitPemilih');
    const wEl = document.getElementById('slipWaktuPemilihan');
    const statusEl = document.getElementById('slipStatusVerif');
    const simNoticeEl = document.getElementById('slipSimulasiNotice');
    const footerEl = document.getElementById('slipFooterNote');

    if (tEl) tEl.textContent = receipt.kode_bukti || '-';
    if (nEl) nEl.textContent = user?.name || '-';
    if (idEl) idEl.textContent = cleanId;
    if (uEl) uEl.textContent = user?.unit || 'RSUD dr. Soedarso';
    if (wEl) wEl.textContent = receipt.waktu_wib || '-';

    const showNonPanitiaSimNotice = isSimulationMode() && !isPengurusKomite(user);
    if (statusEl) {
      statusEl.textContent = showNonPanitiaSimNotice ? 'Bukti Partisipasi Simulasi' : 'Bukti Suara Tercatat';
    }
    if (simNoticeEl) {
      if (showNonPanitiaSimNotice) {
        simNoticeEl.innerHTML = buildSimulationNoticeHtml();
        simNoticeEl.style.display = 'block';
      } else {
        simNoticeEl.innerHTML = '';
        simNoticeEl.style.display = 'none';
      }
    }
    if (footerEl) {
      footerEl.textContent = showNonPanitiaSimNotice
        ? 'Kartu ini merupakan tanda terima partisipasi SIMULASI. Mohon gunakan kembali hak suara Anda pada jadwal pemungutan suara resmi di atas.'
        : 'Simpan kartu ini sebagai bukti bahwa Anda telah berpartisipasi dalam pemungutan suara resmi Komite Keperawatan RSUD dr. Soedarso.';
    }

    const modal = document.getElementById('modalSlipBuktiSuara');
    if (modal) {
      modal.classList.add('active');
      modal.style.display = 'flex';
    }
  }

  function closeSlipBuktiModal() {
    const modal = document.getElementById('modalSlipBuktiSuara');
    if (modal) {
      modal.classList.remove('active');
      modal.style.display = 'none';
    }
  }

  const turnoutUiState = {
    filter: 'auto', // 'auto' | 'active' | 'all' | 'zero' | 'full'
    sort: 'votes_desc', // 'votes_desc' | 'pct_desc' | 'name_asc'
    search: '',
    lastStats: null,
    lastRekap: null,
    lastUpdatedAt: null,
    isRefreshing: false,
    pollTimer: null
  };

  function formatJamWib(dateObj) {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: 'Asia/Jakarta'
      }).format(dateObj || new Date()).replace(/\./g, ':') + ' WIB';
    } catch {
      const d = dateObj || new Date();
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')} WIB`;
    }
  }

  function buildTurnoutStats(rekap) {
    const pegawaiList = Array.isArray(window.KOMKEP_PEGAWAI_717) ? window.KOMKEP_PEGAWAI_717 : [];
    const votersMap = (rekap && rekap.voters_map && typeof rekap.voters_map === 'object') ? rekap.voters_map : {};

    const normalizedVoters = {};
    Object.keys(votersMap).forEach(k => {
      const clean = String(k || '').replace(/\s+/g, '');
      if (clean) normalizedVoters[clean] = votersMap[k];
    });

    const unitMap = new Map();
    const catMap = {
      Perawat: { label: 'Perawat', total: 0, voted: 0, color: '#0d9488' },
      Bidan: { label: 'Bidan', total: 0, voted: 0, color: '#d97706' }
    };
    const matchedIds = new Set();

    pegawaiList.forEach(p => {
      const cleanId = String(p && p.id ? p.id : '').replace(/\s+/g, '');
      const unitName = String(p && p.unit ? p.unit : 'Unit Lainnya').trim() || 'Unit Lainnya';
      const katRaw = String(p && p.kat ? p.kat : '').trim().toLowerCase();
      const katKey = katRaw.includes('bidan') ? 'Bidan' : 'Perawat';

      if (!unitMap.has(unitName)) {
        unitMap.set(unitName, { unit: unitName, total: 0, voted: 0, pct: 0 });
      }
      const entry = unitMap.get(unitName);
      entry.total += 1;
      catMap[katKey].total += 1;

      if (cleanId && normalizedVoters[cleanId]) {
        entry.voted += 1;
        catMap[katKey].voted += 1;
        matchedIds.add(cleanId);
      }
    });

    // Sertakan suara tambahan bila ada pemilih di luar daftar manifest lokal agar total tetap sinkron
    let unmappedCount = 0;
    Object.keys(normalizedVoters).forEach(id => {
      if (!matchedIds.has(id)) unmappedCount += 1;
    });
    if (unmappedCount > 0) {
      unitMap.set('UNIT LAINNYA / NON-DPT', {
        unit: 'UNIT LAINNYA / NON-DPT',
        total: unmappedCount,
        voted: unmappedCount,
        pct: 100
      });
    }

    const units = Array.from(unitMap.values()).map(u => ({
      ...u,
      pct: u.total > 0 ? Number(((u.voted / u.total) * 100).toFixed(1)) : 0
    }));

    const totalDpt = rekap?.metrics?.total_dpt || pegawaiList.length || 717;
    const totalVoted = rekap?.metrics?.total_voted ?? Object.keys(normalizedVoters).length;
    const remaining = Math.max(0, totalDpt - totalVoted);
    const pct = totalDpt > 0 ? Number(((totalVoted / totalDpt) * 100).toFixed(1)) : 0;
    const quorumTarget = totalDpt > 0 ? Math.floor(totalDpt / 2) + 1 : 0;
    const quorumReached = totalVoted >= quorumTarget;
    const quorumNeeded = Math.max(0, quorumTarget - totalVoted);

    const activeUnits = units.filter(u => u.voted > 0);
    const fullUnits = units.filter(u => u.total > 0 && u.voted >= u.total);
    const zeroUnits = units.filter(u => u.voted === 0);

    const topUnits = [...activeUnits]
      .sort((a, b) => (b.voted - a.voted) || (b.pct - a.pct) || a.unit.localeCompare(b.unit, 'id'))
      .slice(0, 5);

    const categories = Object.values(catMap).map(c => ({
      ...c,
      pct: c.total > 0 ? Number(((c.voted / c.total) * 100).toFixed(1)) : 0
    }));

    return {
      totalDpt,
      totalVoted,
      remaining,
      pct,
      quorumTarget,
      quorumReached,
      quorumNeeded,
      units,
      totalUnits: units.length,
      activeUnitsCount: activeUnits.length,
      fullUnitsCount: fullUnits.length,
      zeroUnitsCount: zeroUnits.length,
      topUnits,
      categories,
      isCentral: Boolean(rekap && rekap.isCentral)
    };
  }

  function resolveEffectiveTurnoutFilter(stats) {
    if (turnoutUiState.filter !== 'auto') return turnoutUiState.filter;
    return stats.activeUnitsCount > 0 ? 'active' : 'all';
  }

  function renderTurnoutUnitList() {
    const listEl = document.getElementById('pemilihanTurnoutUnitList');
    const summaryEl = document.getElementById('pemilihanTurnoutListMeta');
    const stats = turnoutUiState.lastStats;
    if (!listEl || !stats) return;

    const effectiveFilter = resolveEffectiveTurnoutFilter(stats);
    const query = String(turnoutUiState.search || '').trim().toLowerCase();
    const user = getActivePortalUser();
    const myUnit = String(user && user.unit ? user.unit : '').trim().toUpperCase();

    let filtered = stats.units.filter(u => {
      if (effectiveFilter === 'active' && u.voted <= 0) return false;
      if (effectiveFilter === 'zero' && u.voted > 0) return false;
      if (effectiveFilter === 'full' && !(u.total > 0 && u.voted >= u.total)) return false;
      if (query && !u.unit.toLowerCase().includes(query)) return false;
      return true;
    });

    if (turnoutUiState.sort === 'pct_desc') {
      filtered.sort((a, b) => (b.pct - a.pct) || (b.voted - a.voted) || a.unit.localeCompare(b.unit, 'id'));
    } else if (turnoutUiState.sort === 'name_asc') {
      filtered.sort((a, b) => a.unit.localeCompare(b.unit, 'id'));
    } else {
      filtered.sort((a, b) => (b.voted - a.voted) || (b.pct - a.pct) || a.unit.localeCompare(b.unit, 'id'));
    }

    if (summaryEl) {
      summaryEl.textContent = `Menampilkan ${filtered.length} dari ${stats.totalUnits} unit/ruangan`;
    }

    if (filtered.length === 0) {
      const emptyMsg = query
        ? `Tidak ditemukan unit dengan kata kunci "${escapeHtml(turnoutUiState.search)}".`
        : (effectiveFilter === 'active'
          ? 'Belum ada unit yang mencatat pemilih masuk.'
          : (effectiveFilter === 'full'
            ? 'Belum ada unit yang mencapai partisipasi 100%.'
            : 'Seluruh unit sudah memiliki pemilih yang menggunakan hak suaranya.'));
      listEl.innerHTML = `<div class="komkep-turnout-empty"><i class="fa-solid fa-hospital" style="margin-right: 6px; color: #0d9488;"></i>${emptyMsg}</div>`;
      return;
    }

    listEl.innerHTML = filtered.map(u => {
      const isMyUnit = Boolean(myUnit && u.unit.toUpperCase() === myUnit);
      const isFull = u.total > 0 && u.voted >= u.total;
      const barWidth = Math.min(100, Math.max(0, u.pct));
      const dotColor = isFull ? '#10b981' : (u.voted > 0 ? '#0d9488' : '#cbd5e1');
      const fillColor = isFull ? '#10b981' : (u.pct >= 50 ? '#0d9488' : '#14b8a6');
      const pctCls = isFull ? 'is-full' : (u.voted > 0 ? 'has-votes' : '');
      const cardCls = `${isMyUnit ? ' is-my-unit' : ''}${isFull ? ' is-complete' : ''}`;
      return `
        <div class="komkep-unit-bar-card${cardCls}">
          <div class="komkep-unit-bar-top">
            <div class="komkep-unit-bar-name">
              <span class="komkep-unit-dot" style="background: ${dotColor};"></span>
              <span>${escapeHtml(u.unit)}</span>
              ${isMyUnit ? '<span class="komkep-my-unit-tag">Unit Anda</span>' : ''}
            </div>
            <div class="komkep-unit-bar-stat">
              <span class="komkep-unit-bar-frac">${u.voted}/${u.total}</span>
              <span class="komkep-unit-bar-pct ${pctCls}">${u.pct.toFixed(1)}%</span>
            </div>
          </div>
          <div class="komkep-unit-bar-track" role="progressbar" aria-valuenow="${barWidth}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(u.unit)}">
            <div class="komkep-unit-bar-fill" style="width: ${barWidth}%; background: ${fillColor};"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderTurnoutInfographic(rekap) {
    const root = document.getElementById('pemilihanTurnoutInfographic');
    if (!root) return;

    const stats = buildTurnoutStats(rekap);
    turnoutUiState.lastStats = stats;
    turnoutUiState.lastRekap = rekap;
    turnoutUiState.lastUpdatedAt = new Date();

    const effectiveFilter = resolveEffectiveTurnoutFilter(stats);
    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    const clampedPct = Math.min(100, Math.max(0, stats.pct));
    const dashOffset = circumference * (1 - clampedPct / 100);

    const spinCls = turnoutUiState.isRefreshing ? ' is-spinning' : '';

    const topUnitsHtml = stats.topUnits.length > 0
      ? stats.topUnits.map((u, idx) => `
          <div class="komkep-top-unit-row">
            <div class="komkep-top-unit-name">
              <span class="komkep-top-rank">${idx + 1}</span>
              <span title="${escapeHtml(u.unit)}">${escapeHtml(u.unit)}</span>
            </div>
            <span class="komkep-top-unit-count">${u.voted}/${u.total} (${u.pct.toFixed(0)}%)</span>
          </div>
        `).join('')
      : `<div style="font-size: 0.78rem; color: var(--text-muted); padding: 0.65rem 0.75rem; background: var(--bg-surface); border: 1px dashed var(--border-strong); border-radius: 8px; text-align: center;">
           Belum ada suara masuk. Sebaran unit teraktif akan tampil otomatis begitu pemilih mulai menggunakan hak suaranya.
         </div>`;

    const pillBtn = (key, label, count) => `
      <button type="button"
              class="komkep-turnout-pill${effectiveFilter === key ? ' is-active' : ''}"
              onclick="window.PemilihanKomkep.setTurnoutFilter('${key}')">
        ${label} (${count})
      </button>
    `;

    root.innerHTML = `
      <div class="komkep-turnout-head">
        <div>
          <div class="komkep-turnout-title">
            <i class="fa-solid fa-chart-simple" style="color: #0d9488;"></i>
            <span>Infografis Real-Time Pengguna Suara &amp; Sebaran Unit</span>
          </div>
          <div class="komkep-turnout-sub">
            Gambaran jumlah pemilih yang telah menyalurkan hak suara beserta sebaran unit/ruangan.
          </div>
        </div>
        <div class="komkep-turnout-head-right">
          <span class="komkep-turnout-ts" id="pemilihanTurnoutUpdatedAt">Diperbarui ${formatJamWib(turnoutUiState.lastUpdatedAt)}</span>
          <button type="button" class="komkep-turnout-refresh${spinCls}" onclick="window.PemilihanKomkep.refreshResultsRealtime()" title="Muat ulang data partisipasi terbaru">
            <i class="fa-solid fa-arrows-rotate"></i> Perbarui
          </button>
        </div>
      </div>

      <div class="komkep-turnout-overview">
        <div class="komkep-turnout-panel">
          <div class="komkep-turnout-panel-title">
            <i class="fa-solid fa-bullseye" style="color: #0d9488;"></i> Capaian Partisipasi Pemilih
          </div>
          <div class="komkep-turnout-donut-wrap">
            <div class="komkep-turnout-donut" aria-label="Partisipasi pemilih ${stats.pct.toFixed(1)} persen">
              <svg viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="${radius}" fill="none" stroke="var(--border-subtle)" stroke-width="12"></circle>
                <circle cx="60" cy="60" r="${radius}" fill="none" stroke="#0d9488" stroke-width="12"
                        stroke-linecap="round"
                        stroke-dasharray="${circumference.toFixed(2)}"
                        stroke-dashoffset="${dashOffset.toFixed(2)}"
                        style="transition: stroke-dashoffset 0.45s ease;"></circle>
              </svg>
              <div class="komkep-turnout-donut-center">
                <div class="komkep-turnout-donut-pct">${stats.pct.toFixed(1)}%</div>
                <div class="komkep-turnout-donut-lbl">Partisipasi</div>
              </div>
            </div>
            <div class="komkep-turnout-legend">
              <div class="komkep-turnout-legend-row">
                <span class="komkep-turnout-legend-key"><span class="komkep-turnout-swatch" style="background: #0d9488;"></span>Sudah Memilih</span>
                <span class="komkep-turnout-legend-val">${stats.totalVoted} pemilih</span>
              </div>
              <div class="komkep-turnout-legend-row">
                <span class="komkep-turnout-legend-key"><span class="komkep-turnout-swatch" style="background: #cbd5e1;"></span>Belum Memilih</span>
                <span class="komkep-turnout-legend-val">${stats.remaining} pemilih</span>
              </div>
              <div class="komkep-turnout-legend-row">
                <span class="komkep-turnout-legend-key"><span class="komkep-turnout-swatch" style="background: #d97706;"></span>Unit Berpartisipasi</span>
                <span class="komkep-turnout-legend-val">${stats.activeUnitsCount} / ${stats.totalUnits} unit</span>
              </div>
              <div class="komkep-turnout-legend-row">
                <span class="komkep-turnout-legend-key"><span class="komkep-turnout-swatch" style="background: #10b981;"></span>Unit Tuntas 100%</span>
                <span class="komkep-turnout-legend-val">${stats.fullUnitsCount} unit</span>
              </div>
            </div>
          </div>
          <div class="komkep-quorum-box">
            <span>Ambang Kuorum (&gt;50% DPT, Pasal 19 ayat 3): <strong>${stats.quorumTarget} pemilih</strong></span>
            <span class="komkep-quorum-badge ${stats.quorumReached ? 'is-ok' : 'is-pending'}">
              ${stats.quorumReached ? 'Kuorum Tercapai' : `Kurang ${stats.quorumNeeded} suara lagi`}
            </span>
          </div>
        </div>

        <div class="komkep-turnout-panel">
          <div class="komkep-turnout-panel-title">
            <i class="fa-solid fa-ranking-star" style="color: #0d9488;"></i> 5 Unit Teraktif
          </div>
          <div class="komkep-top-units-list">${topUnitsHtml}</div>
        </div>
      </div>

      <div class="komkep-turnout-controls">
        <div class="komkep-turnout-pills">
          ${pillBtn('active', 'Sudah Memilih', stats.activeUnitsCount)}
          ${pillBtn('all', 'Semua Unit', stats.totalUnits)}
          ${pillBtn('full', 'Tuntas 100%', stats.fullUnitsCount)}
          ${pillBtn('zero', 'Belum Ada Suara', stats.zeroUnitsCount)}
        </div>
        <div class="komkep-turnout-search-wrap">
          <input type="search"
                 id="pemilihanTurnoutSearchInput"
                 class="komkep-turnout-search"
                 placeholder="Cari nama unit / ruangan..."
                 value="${escapeHtml(turnoutUiState.search)}"
                 oninput="window.PemilihanKomkep.setTurnoutSearch(this.value)">
          <select class="komkep-turnout-sort"
                  aria-label="Urutkan unit"
                  onchange="window.PemilihanKomkep.setTurnoutSort(this.value)">
            <option value="votes_desc"${turnoutUiState.sort === 'votes_desc' ? ' selected' : ''}>Suara Terbanyak</option>
            <option value="pct_desc"${turnoutUiState.sort === 'pct_desc' ? ' selected' : ''}>Persentase Tertinggi</option>
            <option value="name_asc"${turnoutUiState.sort === 'name_asc' ? ' selected' : ''}>Nama Unit (A–Z)</option>
          </select>
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.55rem; font-size: 0.74rem; color: var(--text-muted); flex-wrap: wrap; gap: 0.4rem;">
        <span id="pemilihanTurnoutListMeta"></span>
        <span>Pembaruan otomatis setiap 20 detik saat tab Hasil Rekapitulasi dibuka</span>
      </div>

      <div id="pemilihanTurnoutUnitList" class="komkep-unit-bars-scroll"></div>
    `;

    renderTurnoutUnitList();
  }

  function syncResultsRealtimePolling() {
    if (turnoutUiState.pollTimer) {
      clearInterval(turnoutUiState.pollTimer);
      turnoutUiState.pollTimer = null;
    }
    if (state.activeSubTab !== 'hasil') return;

    turnoutUiState.pollTimer = setInterval(() => {
      if (state.activeSubTab !== 'hasil') {
        clearInterval(turnoutUiState.pollTimer);
        turnoutUiState.pollTimer = null;
        return;
      }
      if (document.visibilityState === 'hidden') return;
      const evotingPane = document.getElementById('pane-evoting');
      if (evotingPane && !evotingPane.classList.contains('active') && evotingPane.offsetParent === null) return;
      // Jangan ganggu pengguna yang sedang mengetik di kotak pencarian unit
      const searchEl = document.getElementById('pemilihanTurnoutSearchInput');
      if (searchEl && document.activeElement === searchEl) return;
      if (!turnoutUiState.isRefreshing) {
        renderResults(getSchedule(), { silent: true });
      }
    }, 20000);
  }

  async function renderResults(sched, opts = {}) {
    const mDpt = document.getElementById('pemilihanMetricTotalDpt');
    const mTotal = document.getElementById('pemilihanMetricTotalVotes');
    const barsBox = document.getElementById('pemilihanResultsBars');

    // Terapkan segera visibilitas tombol khusus Panitia sebelum fetch rekap
    const user = getActivePortalUser();
    const isPanitia = syncPanitiaHasilActionsVisibility(user);

    turnoutUiState.isRefreshing = true;
    let rekap;
    try {
      rekap = window.SupabaseKomkep && typeof window.SupabaseKomkep.getElectionRekap === 'function'
        ? await window.SupabaseKomkep.getElectionRekap(state.election.id)
        : { metrics: { total_dpt: 717, total_voted: 0 }, voters_map: {}, rekap_kandidat: [], resultsAvailable: false };
    } finally {
      turnoutUiState.isRefreshing = false;
    }

    const totalDpt = rekap.metrics?.total_dpt || 717;
    const totalVoted = rekap.metrics?.total_voted || 0;
    const pct = totalDpt > 0 ? ((totalVoted / totalDpt) * 100).toFixed(1) : '0.0';

    if (mDpt) mDpt.textContent = `${totalDpt} Pemilih`;
    if (mTotal) mTotal.textContent = `${totalVoted} Pemilih (${pct}%)`;

    renderTurnoutInfographic(rekap);
    if (!opts.silent) {
      syncResultsRealtimePolling();
    }

    // Rincian perolehan suara per calon: hanya akun Panitia saat pemungutan berlangsung,
    // dan terbuka untuk seluruh pemilih setelah pemungutan resmi ditutup (schedNow.isAfter).
    const schedNow = getSchedule();
    const canSeeBreakdown = Boolean(isPanitia || schedNow.isAfter);

    const leaderCard = document.getElementById('pemilihanCardLeaderAfterClose');
    if (leaderCard && !canSeeBreakdown) {
      leaderCard.style.display = 'none';
    }

    // Pastikan ulang tombol 'Cetak Berita Acara Resmi (A4)' & 'Kirim ke Email Komite' HANYA untuk Panitia Ad Hoc
    syncPanitiaHasilActionsVisibility(user);

    if (!barsBox) return;
    if (!canSeeBreakdown) {
      barsBox.innerHTML = `
        <div style="text-align: center; padding: 2rem 1rem; color: #475569;">
          <i class="fa-solid fa-lock" style="font-size: 2rem; color: #0d9488; margin-bottom: 0.75rem;"></i>
          <div style="font-size: 1rem; font-weight: 800; color: #0f172a;">Rekapitulasi Perolehan Suara Khusus Akun Panitia</div>
          <div style="font-size: 0.85rem; margin-top: 0.35rem;">
            Rincian perolehan suara per calon hanya ditampilkan pada akun Panitia Pemilihan sesuai SK Direktur selama pemungutan berlangsung, dan terbuka otomatis setelah pemungutan suara selesai.
          </div>
        </div>
      `;
      return;
    }

    const voteMap = {};
    (rekap.rekap_kandidat || []).forEach(r => { voteMap[r.candidate_id] = r.votes; });

    const rankedCandidates = [...state.candidates].sort((a, b) => {
      const va = voteMap[a.id] || 0;
      const vb = voteMap[b.id] || 0;
      return (vb - va) || ((Number(a.number) || 0) - (Number(b.number) || 0));
    });

    barsBox.innerHTML = rankedCandidates.map((c, idx) => {
      const v = voteMap[c.id] || 0;
      const p = totalVoted > 0 ? ((v / totalVoted) * 100).toFixed(1) : '0.0';
      return `
        <div style="margin-bottom: 1rem;">
          <div style="display: flex; justify-content: space-between; font-size: 0.86rem; font-weight: 700; margin-bottom: 0.3rem; gap: 0.5rem;">
            <span>#${idx + 1} · ${hasBallotNumber(c) ? `No. Urut ${formatNum(c.number)} — ` : ''}${escapeHtml(c.name)}</span>
            <span style="white-space: nowrap;">${v} suara (${p}%)</span>
          </div>
          <div style="height: 12px; background: #e2e8f0; border-radius: 999px; overflow: hidden;">
            <div style="width: ${p}%; height: 100%; background: ${c.badgeColor}; border-radius: 999px; transition: width 0.4s ease;"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderProfileView() {
    const container = document.getElementById('pemilihanProfilContainer');
    if (!container) return;

    if (!state.candidates || state.candidates.length === 0) {
      container.innerHTML = `
        <div style="background: var(--bg-surface); border: 1.5px dashed var(--border-subtle); border-radius: 14px; padding: 2.25rem 1.5rem; text-align: center; color: var(--text-muted);">
          <i class="fa-solid fa-users-viewfinder fa-2x" style="color: #0d5f5b; margin-bottom: 0.75rem;"></i>
          <div style="font-weight: 800; font-size: 1rem; color: var(--text-main); margin-bottom: 0.35rem;">Profil Calon Belum Diterbitkan</div>
          <div style="font-size: 0.84rem; max-width: 520px; margin: 0 auto; line-height: 1.5;">
            Profil lengkap beserta video paparan visi &amp; misi calon Ketua Komite Keperawatan (2027–2030) akan tampil di sini setelah penetapan resmi oleh Panitia Pemilihan.
          </div>
        </div>
      `;
      return;
    }

    function parseVideoSource(raw) {
      const val = String(raw || '').trim();
      if (!val) return null;
      // 1. YouTube ID langsung (11 karakter) atau URL YouTube (watch, youtu.be, shorts, embed)
      const ytMatch = val.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|^)([A-Za-z0-9_-]{11})(?:[?&#]|$)/);
      if (ytMatch && ytMatch[1]) {
        const ytId = ytMatch[1];
        return {
          provider: 'youtube',
          embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`,
          thumbUrl: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`
        };
      }
      // 2. Google Drive file URL (/file/d/ID atau open?id=ID)
      const gdMatch = val.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([A-Za-z0-9_-]+)/);
      if (gdMatch && gdMatch[1]) {
        return {
          provider: 'gdrive',
          embedUrl: `https://drive.google.com/file/d/${gdMatch[1]}/preview`,
          thumbUrl: ''
        };
      }
      // 3. Direct MP4 / WebM video file
      if (/\.(mp4|webm)(\?.*)?$/i.test(val)) {
        return {
          provider: 'video',
          embedUrl: val,
          thumbUrl: ''
        };
      }
      return null;
    }

    function renderLazyVideoCard(c) {
      const hasNum = hasBallotNumber(c);
      const noStr = hasNum ? formatNum(c.number) : '';
      const src = parseVideoSource(c.videoUrl || c.youtubeId);
      if (!src) {
        return `
          <div style="margin-top: 0.85rem; padding: 0.7rem 0.9rem; border-radius: 10px; background: #f8fafc; border: 1px dashed #cbd5e1; font-size: 0.78rem; color: #64748b; display: flex; align-items: center; gap: 0.5rem;">
            <i class="fa-solid fa-video-slash"></i>
            <span>Video paparan visi &amp; misi (2–3 menit) sedang disiapkan panitia.</span>
          </div>
        `;
      }
      const thumb = c.videoThumbnail || src.thumbUrl;
      const durBadge = c.videoDuration ? ` &bull; ${escapeHtml(c.videoDuration)}` : ' &bull; 2–3 Menit';
      const titleText = hasNum
        ? `Video Paparan Visi & Misi Calon No. ${noStr} - ${c.name}`
        : `Video Paparan Visi & Misi - ${c.name}`;
      const metaPrefix = hasNum ? `Calon No. ${noStr}` : 'Calon Ketua Komite';
      return `
        <div class="komkep-lazy-video"
             role="button"
             tabindex="0"
             aria-label="${escapeHtml(titleText)}"
             data-provider="${escapeHtml(src.provider)}"
             data-embed-url="${escapeHtml(src.embedUrl)}"
             data-embed-title="${escapeHtml(titleText)}"
             onclick="window.PemilihanKomkep.playCandidateVideo(this)"
             onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.PemilihanKomkep.playCandidateVideo(this);}">
          ${thumb ? `<img class="komkep-lazy-video-thumb" src="${escapeHtml(thumb)}" alt="${escapeHtml(titleText)}" loading="lazy" decoding="async">` : ''}
          <div class="komkep-lazy-video-overlay">
            <div class="komkep-lazy-video-play" aria-hidden="true">
              <i class="fa-solid fa-play" style="margin-left: 3px;"></i>
            </div>
            <div class="komkep-lazy-video-label">Tonton Video Visi &amp; Misi</div>
            <div class="komkep-lazy-video-meta">${metaPrefix}${durBadge} &bull; Klik untuk memutar</div>
          </div>
        </div>
      `;
    }

    function renderCvCardBlock(c) {
      const cv = c.cv || {};
      const accent = c.badgeColor || '#0d5f5b';
      const pendidikan = Array.isArray(cv.pendidikan) ? cv.pendidikan : [];
      const pekerjaan = Array.isArray(cv.pekerjaan) ? cv.pekerjaan : [];
      const pelatihan = Array.isArray(cv.pelatihan) ? cv.pelatihan : [];
      const organisasi = Array.isArray(cv.organisasi) ? cv.organisasi : [];
      const prestasi = Array.isArray(cv.prestasi) ? cv.prestasi : [];
      const metaBadges = Array.isArray(cv.metaBadges) ? cv.metaBadges : [];

      // Filter pendidikan tinggi untuk ringkasan kartu (S2, Profesi, S1, D3, ABA), lengkap tetap di modal CV
      const higherEdu = pendidikan.filter(p => !/^(SD|SMP|SMA|SMK)\b/i.test(String(p.jenjang || '').trim()));
      const previewEdu = (higherEdu.length > 0 ? higherEdu : pendidikan).slice(0, 2);
      const previewJobs = pekerjaan.slice(0, 3);

      // Pilih sorotan utama di kartu: organisasi/prestasi/pelatihan teratas
      const highlightItems = [];
      if (prestasi.length > 0) {
        highlightItems.push({
          icon: 'fa-award',
          label: 'Karya / Prestasi',
          text: prestasi[0].judul + (prestasi.length > 1 ? ` (+${prestasi.length - 1} lainnya)` : '')
        });
      }
      if (organisasi.length > 0) {
        highlightItems.push({
          icon: 'fa-sitemap',
          label: 'Organisasi',
          text: `${organisasi[0].peran} — ${organisasi[0].organisasi}` + (organisasi.length > 1 ? ` (+${organisasi.length - 1})` : '')
        });
      }
      if (pelatihan.length > 0 && highlightItems.length < 2) {
        highlightItems.push({
          icon: 'fa-certificate',
          label: 'Pelatihan Utama',
          text: pelatihan[0].nama + (pelatihan.length > 1 ? ` (+${pelatihan.length - 1} sertifikat)` : '')
        });
      }

      const statChips = [
        pendidikan.length ? `${pendidikan.length} Pendidikan` : '',
        pekerjaan.length ? `${pekerjaan.length} Jabatan` : '',
        pelatihan.length ? `${pelatihan.length} Pelatihan` : '',
        organisasi.length ? `${organisasi.length} Organisasi` : '',
        prestasi.length ? `${prestasi.length} Karya/Prestasi` : ''
      ].filter(Boolean);

      return `
        <div class="komkep-cv-sheet" style="--cv-accent: ${escapeHtml(accent)};">
          <div class="komkep-cv-sheet-top">
            <span class="komkep-cv-eyebrow"><i class="fa-solid fa-file-lines"></i> Curriculum Vitae (DRH)</span>
            <span class="komkep-cv-count">${statChips.slice(0, 3).join(' &bull; ')}</span>
          </div>

          ${metaBadges.length ? `
            <div class="komkep-cv-pills">
              ${metaBadges.map(b => `<span class="komkep-cv-pill">${escapeHtml(b)}</span>`).join('')}
            </div>
          ` : ''}

          ${previewEdu.length ? `
            <div class="komkep-cv-section">
              <div class="komkep-cv-section-title"><i class="fa-solid fa-graduation-cap"></i> Pendidikan</div>
              <ul class="komkep-cv-edu-list">
                ${previewEdu.map(e => `
                  <li>
                    <div class="komkep-cv-edu-main">
                      <strong>${escapeHtml(e.jenjang)}</strong>
                      <span>${escapeHtml(e.institusi)}</span>
                    </div>
                    <span class="komkep-cv-year">${escapeHtml(e.tahun)}</span>
                  </li>
                `).join('')}
              </ul>
            </div>
          ` : ''}

          ${previewJobs.length ? `
            <div class="komkep-cv-section">
              <div class="komkep-cv-section-title"><i class="fa-solid fa-briefcase"></i> Riwayat Jabatan &amp; Pengalaman</div>
              <ol class="komkep-cv-timeline">
                ${previewJobs.map(j => `
                  <li>
                    <div class="komkep-cv-tl-head">
                      <strong>${escapeHtml(j.jabatan)}</strong>
                      <span class="komkep-cv-year">${escapeHtml(j.tahun)}</span>
                    </div>
                    <div class="komkep-cv-tl-sub">${escapeHtml(j.instansi)}</div>
                  </li>
                `).join('')}
              </ol>
            </div>
          ` : ''}

          ${highlightItems.length ? `
            <div class="komkep-cv-highlights">
              ${highlightItems.map(h => `
                <div class="komkep-cv-hl-item">
                  <i class="fa-solid ${h.icon}"></i>
                  <div><span class="komkep-cv-hl-label">${escapeHtml(h.label)}:</span> ${escapeHtml(h.text)}</div>
                </div>
              `).join('')}
            </div>
          ` : ''}

          <button type="button" class="komkep-cv-full-btn" onclick="window.PemilihanKomkep.openCandidateCv('${escapeHtml(c.id)}')">
            <span><i class="fa-solid fa-id-card"></i> Lihat CV Lengkap (Daftar Riwayat Hidup)</span>
            <i class="fa-solid fa-arrow-up-right-from-square"></i>
          </button>
        </div>
      `;
    }

    const allHaveNumbers = state.candidates.every(hasBallotNumber);
    const headerHtml = `
      <div style="background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 12px; padding: 0.9rem 1.15rem; margin-bottom: 1.25rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
        <div style="font-size: 0.84rem; color: #115e59;">
          <i class="fa-solid fa-id-card-clip" style="color: #0d5f5b;"></i>
          <strong>Profil CV (DRH) &amp; Video Visi Misi:</strong> Pelajari rekam jejak profesional tiap calon melalui kartu CV dan klik tombol putar untuk menonton video paparan visi &amp; misi.${allHaveNumbers ? '' : ' <em>(Daftar calon ditampilkan sesuai abjad.)</em>'}
        </div>
        <span style="background: #0d5f5b; color: #fff; font-size: 0.75rem; font-weight: 800; padding: 4px 10px; border-radius: 999px;">
          ${state.candidates.length} Calon Ketua Komite
        </span>
      </div>
    `;

    const cardsHtml = state.candidates.map(c => {
      const hasNum = hasBallotNumber(c);
      const badgeText = hasNum ? formatNum(c.number) : getCandidateInitials(c.name);
      const subTitle = (c.cv && c.cv.jabatanSaatIni) ? c.cv.jabatanSaatIni : c.unit;
      return `
        <div id="calon-card-${escapeHtml(c.id)}" class="komkep-calon-card" style="background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: 16px; padding: 1.25rem; box-shadow: var(--shadow-sm); display: flex; flex-direction: column; justify-content: space-between; gap: 0.85rem;">
          <div>
            <div style="display: flex; gap: 0.85rem; align-items: center; margin-bottom: 0.85rem;">
              <div style="width: 48px; height: 48px; border-radius: 14px; background: ${c.photoGradient || c.badgeColor || '#0d5f5b'}; color: #fff; display: flex; align-items: center; justify-content: center; font-size: ${hasNum ? '1.15rem' : '0.98rem'}; font-weight: 800; flex-shrink: 0; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.14);">
                ${escapeHtml(badgeText)}
              </div>
              <div style="min-width: 0;">
                <h3 style="font-size: 1.02rem; font-weight: 800; margin: 0; color: var(--text-main); line-height: 1.3;">${escapeHtml(c.name)}</h3>
                <div style="font-size: 0.79rem; color: var(--text-muted); margin-top: 2px;">${escapeHtml(subTitle)} &bull; ${escapeHtml(c.unit)}</div>
              </div>
            </div>
            ${renderCvCardBlock(c)}
          </div>
          ${renderLazyVideoCard(c)}
        </div>
      `;
    }).join('');

    container.innerHTML = `${headerHtml}<div class="pemilihan-profil-grid">${cardsHtml}</div>`;
  }

  async function renderAdminPanel(sched) {
    const container = document.getElementById('pemilihanAdminPanelContainer');
    const statusTextEl = document.getElementById('pemilihanAdminStatusText');
    const tbody = document.getElementById('pemilihanDptTableBody');
    const btnToggle = document.getElementById('pemilihanBtnToggleElection');

    const rekap = window.SupabaseKomkep && typeof window.SupabaseKomkep.getElectionRekap === 'function'
      ? await window.SupabaseKomkep.getElectionRekap(state.election.id)
      : { voters_map: {}, metrics: { total_dpt: 717, total_voted: 0 } };
    const votersMap = rekap.voters_map || {};

    if (container) {
      const isCentral = Boolean(window.SupabaseKomkep && typeof window.SupabaseKomkep.isCentralBackendActive === 'function' && window.SupabaseKomkep.isCentralBackendActive());
      const syncBanner = isCentral
        ? `<div style="background:#ecfdf5;border:1.5px solid #10b981;border-radius:10px;padding:0.85rem 1rem;margin-bottom:0.85rem;color:#065f46;font-size:0.83rem;">
             <i class="fa-solid fa-cloud-check"></i> <strong>Server Pusat Lintas-Perangkat AKTIF:</strong> Seluruh suara dari semua HP &amp; komputer masuk ke 1 kotak suara Google Sheets pusat secara real-time.
           </div>`
        : `<div style="background:#fffbeb;border:1.5px solid #f59e0b;border-radius:10px;padding:0.85rem 1rem;margin-bottom:0.85rem;color:#92400e;font-size:0.83rem;">
             <i class="fa-solid fa-triangle-exclamation"></i> <strong>Mode Lokal (Perangkat Ini Saja):</strong> URL Server Pusat Google Apps Script (<code>GAS_EXEC_URL</code> di <code>config.js</code>) belum diisi, sehingga suara dari HP/device lain belum tergabung. Pasang <code>apps-script/SimulasiTahap2.gs</code> lalu isi <code>GAS_EXEC_URL</code> untuk mengaktifkan voting lintas-perangkat.
           </div>`;
      const member = getPanitiaAdHocMember(getActivePortalUser());
      const roleInfo = member ? `${member.kedudukan} (${member.unit})` : 'Panitia Ad Hoc SK Direktur';
      container.innerHTML = `
        ${syncBanner}
        <div style="background: #f0fdfa; border: 1.5px solid #14b8a6; border-radius: 12px; padding: 1.15rem; margin-bottom: 1.25rem; color: #115e59; font-weight: 700; font-size: 0.86rem;">
          <i class="fa-solid fa-user-shield"></i> Panel Panitia Ad Hoc Pemilihan Ketua Komite Keperawatan 2027–2030 &bull;
          Akses: <strong>${escapeHtml(roleInfo)}</strong> &bull;
          Partisipasi: <strong>${rekap.metrics?.total_voted || 0} / ${rekap.metrics?.total_dpt || 717}</strong> pemilih.
        </div>
        <div id="pemilihanPantauanAktivitasRoot" style="margin-bottom: 1.25rem;"></div>
      `;
      renderActivityMonitoringWidget(votersMap);
    }
    if (statusTextEl) {
      statusTextEl.innerHTML = `<span style="color: ${sched.isOpen ? '#059669' : '#d97706'}; font-weight: 800;"><i class="fa-solid fa-circle-dot"></i> ${escapeHtml(sched.statusText)}</span>`;
    }
    if (btnToggle) {
      btnToggle.innerHTML = sched.isOpen
        ? '<i class="fa-solid fa-lock"></i> Tutup Bilik Suara Sekarang'
        : '<i class="fa-solid fa-lock-open"></i> Buka Bilik Suara Sekarang';
    }
    if (tbody) {
      const list = (window.KOMKEP_PEGAWAI_717 || []).slice(0, 150);
      tbody.innerHTML = list.map((p, idx) => {
        const cleanNip = String(p.id || '').replace(/\s+/g, '');
        const isNik = String(p.jenis || '').toUpperCase() === 'NIK' || /^\d{16}$/.test(cleanNip);
        const displayId = isNik && cleanNip.length >= 10
          ? `${cleanNip.slice(0, 6)}******${cleanNip.slice(-4)}`
          : cleanNip;
        const voted = Boolean(votersMap[cleanNip]);
        return `
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 0.65rem 0.75rem; color: #64748b;">${idx + 1}</td>
            <td style="padding: 0.65rem 0.75rem; font-weight: 700; color: #0f172a;">${escapeHtml(p.nama)}</td>
            <td style="padding: 0.65rem 0.75rem; color: #334155;">${escapeHtml(p.unit || '-')}</td>
            <td style="padding: 0.65rem 0.75rem; font-family: monospace; color: #475569;">${escapeHtml(displayId)}</td>
            <td style="padding: 0.65rem 0.75rem; text-align: center;">
              <span style="font-size: 0.75rem; font-weight: 700; padding: 3px 8px; border-radius: 6px; background: ${voted ? '#dcfce7' : '#f1f5f9'}; color: ${voted ? '#166534' : '#64748b'};">
                ${voted ? 'Sudah Memilih' : 'Belum Memilih'}
              </span>
            </td>
          </tr>
        `;
      }).join('');
    }
  }

  const activityMonitorState = {
    loading: false,
    data: null,
    search: '',
    unitFilter: '',
    statusFilter: 'all'
  };

  async function renderActivityMonitoringWidget(votersMap = {}, forceFetch = false) {
    const root = document.getElementById('pemilihanPantauanAktivitasRoot');
    if (!root) return;
    if (!isPengurusKomite(getActivePortalUser())) {
      root.innerHTML = '';
      return;
    }

    if (!activityMonitorState.data || forceFetch) {
      activityMonitorState.loading = true;
      root.innerHTML = `<div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;padding:1rem;font-size:0.84rem;color:#475569;"><i class="fa-solid fa-spinner fa-spin"></i> Memuat data Pantauan Aktivitas Pemilih (login, Gmail, ganti sandi, CV &amp; video)...</div>`;
      try {
        activityMonitorState.data = (window.SupabaseKomkep && typeof window.SupabaseKomkep.getActivityMonitoringRekap === 'function')
          ? await window.SupabaseKomkep.getActivityMonitoringRekap()
          : { ok: false, records_map: {}, summary: {} };
      } catch (_) {
        activityMonitorState.data = { ok: false, records_map: {}, summary: {} };
      } finally {
        activityMonitorState.loading = false;
      }
    }

    const res = activityMonitorState.data || { records_map: {}, summary: {} };
    const rmap = res.records_map || {};
    const dpt = Array.isArray(window.KOMKEP_PEGAWAI_717) ? window.KOMKEP_PEGAWAI_717 : [];
    const totalDpt = dpt.length || 717;

    const merged = dpt.map((p) => {
      const nip = String(p.id || '').replace(/\s+/g, '');
      const rec = rmap[nip] || {};
      const voted = Boolean(rec.sudah_memilih || votersMap[nip]);
      const cvs = Array.isArray(rec.cv_dilihat) ? rec.cv_dilihat : [];
      const vids = Array.isArray(rec.video_diputar) ? rec.video_diputar : [];
      const sudahGmail = Boolean(rec.sudah_isi_gmail || rec.gmail);
      const sudahPass = Boolean(rec.sudah_ganti_password);
      const sudahLogin = Boolean(rec.sudah_login || sudahGmail || sudahPass || cvs.length || vids.length || voted);
      return {
        nip,
        nama: p.nama || '-',
        unit: p.unit || '-',
        status: p.status || '-',
        sudahLogin,
        loginTerakhir: rec.login_terakhir_wib || '',
        jumlahLogin: rec.jumlah_login || 0,
        gmail: rec.gmail || '',
        sudahGmail,
        sudahPass,
        cvs,
        vids,
        voted
      };
    });

    const stats = {
      login: merged.filter(x => x.sudahLogin).length,
      gmail: merged.filter(x => x.sudahGmail).length,
      pass: merged.filter(x => x.sudahPass).length,
      cv: merged.filter(x => x.cvs.length > 0).length,
      video: merged.filter(x => x.vids.length > 0).length,
      voted: merged.filter(x => x.voted).length
    };

    const units = Array.from(new Set(merged.map(x => x.unit).filter(Boolean))).sort();
    const q = activityMonitorState.search.trim().toLowerCase();
    const uf = activityMonitorState.unitFilter;
    const sf = activityMonitorState.statusFilter;

    const filtered = merged.filter((x) => {
      if (uf && x.unit !== uf) return false;
      if (sf === 'sudah_login' && !x.sudahLogin) return false;
      if (sf === 'belum_login' && x.sudahLogin) return false;
      if (sf === 'sudah_gmail' && !x.sudahGmail) return false;
      if (sf === 'sudah_pass' && !x.sudahPass) return false;
      if (sf === 'sudah_cv' && x.cvs.length === 0) return false;
      if (sf === 'sudah_video' && x.vids.length === 0) return false;
      if (sf === 'sudah_memilih' && !x.voted) return false;
      if (q && !`${x.nama} ${x.nip} ${x.unit} ${x.gmail}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const badge = (ok, yesTxt, noTxt = 'Belum') => ok
      ? `<span style="display:inline-block;padding:2px 7px;border-radius:999px;font-size:0.72rem;font-weight:700;background:#dcfce7;color:#166534;">✓ ${escapeHtml(yesTxt)}</span>`
      : `<span style="display:inline-block;padding:2px 7px;border-radius:999px;font-size:0.72rem;font-weight:600;background:#f1f5f9;color:#64748b;">${escapeHtml(noTxt)}</span>`;

    const deployWarn = res.needsDeploy
      ? `<div style="background:#fffbeb;border:1px solid #f59e0b;border-radius:8px;padding:0.65rem 0.85rem;margin-bottom:0.85rem;font-size:0.8rem;color:#92400e;">
           <i class="fa-solid fa-triangle-exclamation"></i> <strong>Perlu 1× Deploy Ulang Google Apps Script:</strong> Salin kode terbaru <code>apps-script/SimulasiTahap2.gs</code> ke Apps Script lalu pilih <em>Terapkan → Kelola deployment → Edit → Versi baru</em> agar data lintas-perangkat aktif.
         </div>`
      : '';

    root.innerHTML = `
      <div style="background:#ffffff;border:1.5px solid #cbd5e1;border-radius:14px;padding:1.15rem;box-shadow:0 2px 8px rgba(15,23,42,0.04);">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;margin-bottom:0.9rem;">
          <div>
            <h4 style="margin:0;font-size:0.98rem;color:#0f172a;"><i class="fa-solid fa-chart-line" style="color:#0d9488;"></i> Pantauan Aktivitas Pemilih (Khusus Pengurus / Panitia)</h4>
            <div style="font-size:0.78rem;color:#64748b;margin-top:2px;">Memantau akun yang login, isi Gmail, ganti password, buka CV calon, dan putar video visi-misi (tanpa menampilkan pilihan suara / asas LUBER).</div>
          </div>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <button type="button" id="btnRefreshPantauanAktivitas" class="btn-secondary" style="padding:0.4rem 0.8rem;font-size:0.78rem;font-weight:700;"><i class="fa-solid fa-rotate"></i> Muat Ulang</button>
            <button type="button" id="btnExportPantauanCsv" class="btn-primary" style="padding:0.4rem 0.8rem;font-size:0.78rem;font-weight:700;"><i class="fa-solid fa-file-csv"></i> Unduh CSV (${filtered.length})</button>
          </div>
        </div>

        ${deployWarn}

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:0.6rem;margin-bottom:0.95rem;">
          <div style="padding:0.7rem;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;">
            <div style="font-size:0.7rem;font-weight:700;color:#64748b;">SUDAH LOGIN</div>
            <div style="font-size:1.3rem;font-weight:800;color:#0f172a;">${stats.login} <span style="font-size:0.75rem;font-weight:600;color:#64748b;">/ ${totalDpt}</span></div>
          </div>
          <div style="padding:0.7rem;border-radius:10px;background:#eff6ff;border:1px solid #bfdbfe;">
            <div style="font-size:0.7rem;font-weight:700;color:#1d4ed8;">ISI GMAIL</div>
            <div style="font-size:1.3rem;font-weight:800;color:#1e40af;">${stats.gmail}</div>
          </div>
          <div style="padding:0.7rem;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;">
            <div style="font-size:0.7rem;font-weight:700;color:#047857;">GANTI PASSWORD</div>
            <div style="font-size:1.3rem;font-weight:800;color:#065f46;">${stats.pass}</div>
          </div>
          <div style="padding:0.7rem;border-radius:10px;background:#fdf4ff;border:1px solid #f0abfc;">
            <div style="font-size:0.7rem;font-weight:700;color:#86198f;">LIHAT CV CALON</div>
            <div style="font-size:1.3rem;font-weight:800;color:#701a75;">${stats.cv}</div>
          </div>
          <div style="padding:0.7rem;border-radius:10px;background:#fff7ed;border:1px solid #fed7aa;">
            <div style="font-size:0.7rem;font-weight:700;color:#c2410c;">PUTAR VIDEO</div>
            <div style="font-size:1.3rem;font-weight:800;color:#9a3412;">${stats.video}</div>
          </div>
          <div style="padding:0.7rem;border-radius:10px;background:#f0fdfa;border:1px solid #99f6e4;">
            <div style="font-size:0.7rem;font-weight:700;color:#0f766e;">SUDAH MEMILIH</div>
            <div style="font-size:1.3rem;font-weight:800;color:#115e59;">${stats.voted}</div>
          </div>
        </div>

        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.8rem;">
          <input id="pantauanSearchInput" type="search" value="${escapeHtml(activityMonitorState.search)}" placeholder="Cari nama, NIP, unit, atau Gmail..." style="flex:1;min-width:190px;padding:0.45rem 0.7rem;border:1px solid #cbd5e1;border-radius:8px;font-size:0.82rem;">
          <select id="pantauanUnitSelect" style="padding:0.45rem 0.7rem;border:1px solid #cbd5e1;border-radius:8px;font-size:0.82rem;max-width:210px;">
            <option value="">Semua Unit Kerja</option>
            ${units.map(u => `<option value="${escapeHtml(u)}" ${uf === u ? 'selected' : ''}>${escapeHtml(u)}</option>`).join('')}
          </select>
          <select id="pantauanStatusSelect" style="padding:0.45rem 0.7rem;border:1px solid #cbd5e1;border-radius:8px;font-size:0.82rem;">
            <option value="all" ${sf === 'all' ? 'selected' : ''}>Semua Status (${merged.length})</option>
            <option value="sudah_login" ${sf === 'sudah_login' ? 'selected' : ''}>Sudah Login (${stats.login})</option>
            <option value="belum_login" ${sf === 'belum_login' ? 'selected' : ''}>Belum Login (${merged.length - stats.login})</option>
            <option value="sudah_gmail" ${sf === 'sudah_gmail' ? 'selected' : ''}>Sudah Isi Gmail (${stats.gmail})</option>
            <option value="sudah_pass" ${sf === 'sudah_pass' ? 'selected' : ''}>Sudah Ganti Password (${stats.pass})</option>
            <option value="sudah_cv" ${sf === 'sudah_cv' ? 'selected' : ''}>Sudah Lihat CV (${stats.cv})</option>
            <option value="sudah_video" ${sf === 'sudah_video' ? 'selected' : ''}>Sudah Putar Video (${stats.video})</option>
            <option value="sudah_memilih" ${sf === 'sudah_memilih' ? 'selected' : ''}>Sudah Memilih (${stats.voted})</option>
          </select>
        </div>

        <div style="max-height:360px;overflow:auto;border:1px solid #e2e8f0;border-radius:10px;">
          <table style="width:100%;border-collapse:collapse;font-size:0.79rem;">
            <thead style="position:sticky;top:0;background:#f1f5f9;z-index:1;">
              <tr>
                <th style="padding:0.55rem;text-align:center;border-bottom:1px solid #cbd5e1;">No</th>
                <th style="padding:0.55rem;text-align:left;border-bottom:1px solid #cbd5e1;">Nama &amp; Unit</th>
                <th style="padding:0.55rem;text-align:center;border-bottom:1px solid #cbd5e1;">Login</th>
                <th style="padding:0.55rem;text-align:left;border-bottom:1px solid #cbd5e1;">Gmail</th>
                <th style="padding:0.55rem;text-align:center;border-bottom:1px solid #cbd5e1;">Ganti Sandi</th>
                <th style="padding:0.55rem;text-align:center;border-bottom:1px solid #cbd5e1;">Lihat CV</th>
                <th style="padding:0.55rem;text-align:center;border-bottom:1px solid #cbd5e1;">Video Visi-Misi</th>
                <th style="padding:0.55rem;text-align:center;border-bottom:1px solid #cbd5e1;">Memilih</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.slice(0, 200).map((x, idx) => `
                <tr style="border-bottom:1px solid #f1f5f9;">
                  <td style="padding:0.5rem;text-align:center;color:#64748b;">${idx + 1}</td>
                  <td style="padding:0.5rem;">
                    <div style="font-weight:700;color:#0f172a;">${escapeHtml(x.nama)}</div>
                    <div style="font-size:0.72rem;color:#64748b;">${escapeHtml(x.unit)}</div>
                  </td>
                  <td style="padding:0.5rem;text-align:center;">
                    ${badge(x.sudahLogin, x.jumlahLogin > 0 ? `${x.jumlahLogin}×` : 'Ya')}
                    ${x.loginTerakhir ? `<div style="font-size:0.68rem;color:#64748b;margin-top:2px;">${escapeHtml(x.loginTerakhir)}</div>` : ''}
                  </td>
                  <td style="padding:0.5rem;font-size:0.74rem;color:${x.sudahGmail ? '#0f172a' : '#94a3b8'};">${x.sudahGmail ? escapeHtml(x.gmail) : 'Belum diisi'}</td>
                  <td style="padding:0.5rem;text-align:center;">${badge(x.sudahPass, 'Sudah')}</td>
                  <td style="padding:0.5rem;text-align:center;" title="${escapeHtml(x.cvs.join(', '))}">${badge(x.cvs.length > 0, `${x.cvs.length} calon`)}</td>
                  <td style="padding:0.5rem;text-align:center;" title="${escapeHtml(x.vids.join(', '))}">${badge(x.vids.length > 0, `${x.vids.length} video`)}</td>
                  <td style="padding:0.5rem;text-align:center;">${badge(x.voted, 'Sudah')}</td>
                </tr>
              `).join('') || `<tr><td colspan="8" style="padding:1.2rem;text-align:center;color:#64748b;">Tidak ada data yang cocok dengan filter.</td></tr>`}
            </tbody>
          </table>
        </div>
        ${filtered.length > 200 ? `<div style="font-size:0.74rem;color:#64748b;margin-top:0.45rem;">Menampilkan 200 baris pertama dari ${filtered.length} hasil. Gunakan filter/pencarian atau klik <strong>Unduh CSV</strong> untuk seluruh data.</div>` : ''}
      </div>
    `;

    const btnRef = document.getElementById('btnRefreshPantauanAktivitas');
    if (btnRef) btnRef.addEventListener('click', () => renderActivityMonitoringWidget(votersMap, true));

    const searchEl = document.getElementById('pantauanSearchInput');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        activityMonitorState.search = e.target.value || '';
        renderActivityMonitoringWidget(votersMap, false);
        const el2 = document.getElementById('pantauanSearchInput');
        if (el2) { el2.focus(); el2.setSelectionRange(el2.value.length, el2.value.length); }
      });
    }
    const unitEl = document.getElementById('pantauanUnitSelect');
    if (unitEl) {
      unitEl.addEventListener('change', (e) => {
        activityMonitorState.unitFilter = e.target.value || '';
        renderActivityMonitoringWidget(votersMap, false);
      });
    }
    const statusEl = document.getElementById('pantauanStatusSelect');
    if (statusEl) {
      statusEl.addEventListener('change', (e) => {
        activityMonitorState.statusFilter = e.target.value || 'all';
        renderActivityMonitoringWidget(votersMap, false);
      });
    }
    const btnCsv = document.getElementById('btnExportPantauanCsv');
    if (btnCsv) {
      btnCsv.addEventListener('click', () => {
        const csvEsc = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
        const lines = [
          ['No', 'Nama', 'Unit', 'Sudah Login', 'Login Terakhir', 'Gmail', 'Ganti Password', 'CV Dilihat', 'Video Diputar', 'Sudah Memilih'].join(',')
        ];
        filtered.forEach((x, i) => {
          lines.push([
            i + 1,
            csvEsc(x.nama),
            csvEsc(x.unit),
            x.sudahLogin ? 'Ya' : 'Belum',
            csvEsc(x.loginTerakhir),
            csvEsc(x.gmail),
            x.sudahPass ? 'Sudah' : 'Belum',
            csvEsc(x.cvs.join('; ')),
            csvEsc(x.vids.join('; ')),
            x.voted ? 'Sudah' : 'Belum'
          ].join(','));
        });
        const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'pantauan_aktivitas_pemilih_komkep.csv';
        a.click();
      });
    }
  }

  async function openBeritaAcaraModal() {
    if (!isPengurusKomite(getActivePortalUser())) {
      notify('Fungsi Cetak Berita Acara Resmi (A4) hanya tersedia untuk Panitia Ad Hoc Pemilihan Ketua Komite Keperawatan.', 'warning');
      return;
    }
    const rekap = await window.SupabaseKomkep.getElectionRekap(state.election.id);
    const voteMap = {};
    (rekap.rekap_kandidat || []).forEach(r => { voteMap[r.candidate_id] = r.votes; });
    const totalVoted = rekap.metrics?.total_voted || 0;

    const tbody = document.getElementById('baTabelHasilBody');
    const totalEl = document.getElementById('baTotalSuara');
    const winnerEl = document.getElementById('baKetuaTerpilih');
    let winner = state.candidates[0];
    let maxVotes = -1;

    if (tbody) {
      tbody.innerHTML = state.candidates.map(c => {
        const v = voteMap[c.id] || 0;
        if (!c.isAbstain && v > maxVotes) { maxVotes = v; winner = c; }
        const p = totalVoted > 0 ? ((v / totalVoted) * 100).toFixed(2) : '0.00';
        const ket = c.isAbstain ? 'Abstain Sah' : 'Sah';
        return `
          <tr>
            <td style="border:1px solid #334155;padding:8px;text-align:center;">${hasBallotNumber(c) ? formatNum(c.number) : '-'}</td>
            <td style="border:1px solid #334155;padding:8px;">${escapeHtml(c.name)}</td>
            <td style="border:1px solid #334155;padding:8px;font-family:monospace;">${escapeHtml(String(c.nip || '-').replace(/\s+/g, ''))}</td>
            <td style="border:1px solid #334155;padding:8px;">${escapeHtml(c.unit)}</td>
            <td style="border:1px solid #334155;padding:8px;text-align:center;font-weight:bold;">${v}</td>
            <td style="border:1px solid #334155;padding:8px;text-align:center;">${p}%</td>
            <td style="border:1px solid #334155;padding:8px;text-align:center;">${ket}</td>
          </tr>
        `;
      }).join('');
    }
    if (totalEl) totalEl.textContent = `${totalVoted} Suara`;
    if (winnerEl) winnerEl.textContent = totalVoted > 0 ? winner.name : '(Belum ada suara masuk)';

    const modal = document.getElementById('modalBeritaAcaraPemilihan');
    if (modal) {
      modal.classList.add('active');
      modal.style.display = 'flex';
    }
  }

  function closeBeritaAcaraModal() {
    const modal = document.getElementById('modalBeritaAcaraPemilihan');
    if (modal) {
      modal.classList.remove('active');
      modal.style.display = 'none';
    }
  }

  async function toggleElection() {
    if (!isPengurusKomite(getActivePortalUser())) {
      notify('Hanya 7 Anggota Panitia Ad Hoc sesuai SK Direktur yang dapat mengubah status bilik suara.', 'warning');
      return;
    }
    const sched = getSchedule();
    window.SupabaseKomkep.setManualScheduleOverride(sched.isOpen ? 'CLOSED' : 'OPEN');
    notify(sched.isOpen ? 'Bilik suara ditutup sementara oleh Panitia Ad Hoc.' : 'Bilik suara dibuka oleh Panitia Ad Hoc.', 'info');
    await renderAll();
  }

  async function resetSimulationData() {
    if (!isPengurusKomite(getActivePortalUser())) {
      notify('Hanya 7 Anggota Panitia Ad Hoc sesuai SK Direktur yang dapat mereset simulasi.', 'warning');
      return;
    }
    if (!confirm('Reset data suara lokal pada browser ini (khusus Panitia)?')) return;
    await window.SupabaseKomkep.resetSimulation();
    notify('Data suara lokal berhasil direset.', 'success');
    await renderAll();
  }

  async function exportResultsCsv() {
    if (!isPengurusKomite(getActivePortalUser())) {
      notify('Fungsi Unduh Hasil Rekapitulasi (CSV) hanya tersedia untuk 7 Anggota Panitia Ad Hoc sesuai SK Direktur.', 'warning');
      return;
    }
    const rekap = await window.SupabaseKomkep.getElectionRekap(state.election.id);
    const voteMap = {};
    (rekap.rekap_kandidat || []).forEach(r => { voteMap[r.candidate_id] = r.votes; });
    const rows = [['No Urut', 'Nama Calon', 'Unit', 'Jumlah Suara']];
    state.candidates.forEach(c => rows.push([hasBallotNumber(c) ? formatNum(c.number) : 'Belum ditetapkan', c.name, c.unit, voteMap[c.id] || 0]));
    const csv = rows.map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'rekap_pemilihan_komkep_soedarso.csv';
    a.click();
  }

  window.PemilihanKomkep = {
    init: renderAll,
    switchSubTab: function (tabId) {
      if (tabId === 'admin' && !isPengurusKomite(getActivePortalUser())) {
        notify('Panel Panitia/Admin hanya dapat diakses oleh 7 Anggota Panitia Ad Hoc sesuai SK Direktur.', 'warning');
        return;
      }
      state.activeSubTab = tabId;
      syncResultsRealtimePolling();
      renderAll();
    },
    refreshResultsRealtime: async function () {
      if (turnoutUiState.isRefreshing) return;
      const btn = document.querySelector('#pemilihanTurnoutInfographic .komkep-turnout-refresh');
      if (btn) btn.classList.add('is-spinning');
      await renderResults(getSchedule(), { silent: true });
      const btnAfter = document.querySelector('#pemilihanTurnoutInfographic .komkep-turnout-refresh');
      if (btnAfter) btnAfter.classList.remove('is-spinning');
    },
    setTurnoutFilter: function (mode) {
      turnoutUiState.filter = mode || 'all';
      if (turnoutUiState.lastRekap) {
        renderTurnoutInfographic(turnoutUiState.lastRekap);
      }
    },
    setTurnoutSort: function (sortBy) {
      turnoutUiState.sort = sortBy || 'votes_desc';
      renderTurnoutUnitList();
    },
    setTurnoutSearch: function (query) {
      turnoutUiState.search = String(query || '');
      renderTurnoutUnitList();
    },
    enterBoothFlow: function () {
      state.activeSubTab = 'voting';
      renderAll();
    },
    openBuktiBilikSuaraModal: openSlipBuktiModal,
    printBuktiBilikSuara: function () { window.print(); },
    openVoteModal,
    closeVoteModal,
    confirmVote,
    openSlipBuktiModal,
    closeSlipBuktiModal,
    printSlipBukti: function () { window.print(); },
    openBeritaAcaraModal,
    closeBeritaAcaraModal,
    printBeritaAcara: function () { window.print(); },
    exportResultsCsv,
    resetSimulationData,
    sendEmailLaporan: function () {
      if (!isPengurusKomite(getActivePortalUser())) {
        notify('Fungsi Kirim ke Email Komite hanya tersedia untuk Panitia Ad Hoc Pemilihan Ketua Komite Keperawatan.', 'warning');
        return;
      }
      const subj = encodeURIComponent('Laporan Rekap Pemilihan Ketua Komite Keperawatan 2027-2030');
      window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=komitekeperawatanrsds2023@gmail.com&su=${subj}`, '_blank', 'noopener');
    },
    exportLogVotesCsv: exportResultsCsv,
    toggleElection,
    resetAllVotes: resetSimulationData,
    selectCandidateFromProfile: function (candId) {
      state.activeSubTab = 'voting';
      renderAll().then(() => openVoteModal(candId));
    },
    openCandidateVideo: function (candId) {
      state.activeSubTab = 'profil';
      renderAll().then(() => {
        const card = document.getElementById(`calon-card-${candId}`);
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    },
    openCandidateCv: function (candId) {
      const c = state.candidates.find(item => item.id === candId);
      if (!c) return;
      if (window.SupabaseKomkep && typeof window.SupabaseKomkep.recordVoterActivity === 'function') {
        window.SupabaseKomkep.recordVoterActivity('lihat_cv', c.name || candId);
      }
      const cv = c.cv || {};
      const pendidikan = Array.isArray(cv.pendidikan) ? cv.pendidikan : [];
      const pekerjaan = Array.isArray(cv.pekerjaan) ? cv.pekerjaan : [];
      const pelatihan = Array.isArray(cv.pelatihan) ? cv.pelatihan : [];
      const organisasi = Array.isArray(cv.organisasi) ? cv.organisasi : [];
      const prestasi = Array.isArray(cv.prestasi) ? cv.prestasi : [];
      const metaBadges = Array.isArray(cv.metaBadges) ? cv.metaBadges : [];
      const hasNum = hasBallotNumber(c);
      const badgeText = hasNum ? formatNum(c.number) : getCandidateInitials(c.name);

      let modal = document.getElementById('modalCvCalon');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modalCvCalon';
        modal.className = 'komkep-cv-modal-backdrop';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.addEventListener('click', (ev) => {
          if (ev.target === modal) window.PemilihanKomkep.closeCandidateCv();
        });
        document.body.appendChild(modal);
      }

      const emptyNote = (txt) => `<div class="komkep-cv-modal-empty">${escapeHtml(txt)}</div>`;

      modal.innerHTML = `
        <div class="komkep-cv-modal-dialog" style="--cv-accent: ${escapeHtml(c.badgeColor || '#0d5f5b')};">
          <div class="komkep-cv-modal-hero" style="background: ${c.photoGradient || 'linear-gradient(135deg, #0d5f5b, #14b8a6)'};">
            <button type="button" class="komkep-cv-modal-close" aria-label="Tutup CV" onclick="window.PemilihanKomkep.closeCandidateCv()">
              <i class="fa-solid fa-xmark"></i>
            </button>
            <div class="komkep-cv-modal-hero-inner">
              <div class="komkep-cv-modal-avatar">${escapeHtml(badgeText)}</div>
              <div class="komkep-cv-modal-identity">
                <div class="komkep-cv-modal-kicker">CURRICULUM VITAE &bull; DAFTAR RIWAYAT HIDUP</div>
                <h3>${escapeHtml(cv.gelarLengkap || c.name)}</h3>
                <div class="komkep-cv-modal-role">${escapeHtml(cv.jabatanSaatIni || c.unit)} &bull; Unit ${escapeHtml(c.unit)}</div>
                ${metaBadges.length ? `<div class="komkep-cv-modal-badges">${metaBadges.map(b => `<span>${escapeHtml(b)}</span>`).join('')}</div>` : ''}
              </div>
            </div>
          </div>

          <div class="komkep-cv-modal-body">
            <section class="komkep-cv-modal-sec">
              <h4><i class="fa-solid fa-graduation-cap"></i> 1. Riwayat Pendidikan</h4>
              ${pendidikan.length ? `
                <div class="komkep-cv-modal-grid-list">
                  ${pendidikan.map(p => `
                    <div class="komkep-cv-modal-row">
                      <div>
                        <strong>${escapeHtml(p.jenjang)}</strong>
                        <div class="komkep-cv-modal-sub">${escapeHtml(p.institusi)}</div>
                      </div>
                      <span class="komkep-cv-year">${escapeHtml(p.tahun)}</span>
                    </div>
                  `).join('')}
                </div>
              ` : emptyNote('Tidak tercantum pada DRH.')}
            </section>

            <section class="komkep-cv-modal-sec">
              <h4><i class="fa-solid fa-briefcase"></i> 2. Riwayat Pekerjaan &amp; Jabatan</h4>
              ${pekerjaan.length ? `
                <ol class="komkep-cv-timeline komkep-cv-timeline--modal">
                  ${pekerjaan.map(j => `
                    <li>
                      <div class="komkep-cv-tl-head">
                        <strong>${escapeHtml(j.jabatan)}</strong>
                        <span class="komkep-cv-year">${escapeHtml(j.tahun)}</span>
                      </div>
                      <div class="komkep-cv-tl-sub">${escapeHtml(j.instansi)}</div>
                    </li>
                  `).join('')}
                </ol>
              ` : emptyNote('Tidak tercantum pada DRH.')}
            </section>

            <section class="komkep-cv-modal-sec">
              <h4><i class="fa-solid fa-certificate"></i> 3. Pelatihan &amp; Sertifikat Kompetensi</h4>
              ${pelatihan.length ? `
                <div class="komkep-cv-modal-grid-list">
                  ${pelatihan.map(t => `
                    <div class="komkep-cv-modal-row">
                      <div>
                        <strong>${escapeHtml(t.nama)}</strong>
                        <div class="komkep-cv-modal-sub">${escapeHtml(t.penyelenggara)}</div>
                      </div>
                      ${t.tahun && t.tahun !== '-' ? `<span class="komkep-cv-year">${escapeHtml(t.tahun)}</span>` : ''}
                    </div>
                  `).join('')}
                </div>
              ` : emptyNote('Tidak tercantum pada DRH.')}
            </section>

            <section class="komkep-cv-modal-sec">
              <h4><i class="fa-solid fa-sitemap"></i> 4. Pengalaman Organisasi Profesi &amp; Kepemimpinan Klinis</h4>
              ${organisasi.length ? `
                <div class="komkep-cv-modal-grid-list">
                  ${organisasi.map(o => `
                    <div class="komkep-cv-modal-row">
                      <div>
                        <strong>${escapeHtml(o.peran)}</strong>
                        <div class="komkep-cv-modal-sub">${escapeHtml(o.organisasi)}</div>
                      </div>
                      ${o.tahun && o.tahun !== '-' ? `<span class="komkep-cv-year">${escapeHtml(o.tahun)}</span>` : ''}
                    </div>
                  `).join('')}
                </div>
              ` : emptyNote('Tidak tercantum pada DRH.')}
            </section>

            <section class="komkep-cv-modal-sec">
              <h4><i class="fa-solid fa-award"></i> 5. Karya Ilmiah, Penghargaan, atau Prestasi</h4>
              ${prestasi.length ? `
                <div class="komkep-cv-modal-grid-list">
                  ${prestasi.map(pr => `
                    <div class="komkep-cv-modal-row">
                      <div>
                        <strong>${escapeHtml(pr.judul)}</strong>
                        <div class="komkep-cv-modal-sub">${escapeHtml(pr.detail)}</div>
                      </div>
                      ${pr.tahun && pr.tahun !== '-' ? `<span class="komkep-cv-year">${escapeHtml(pr.tahun)}</span>` : ''}
                    </div>
                  `).join('')}
                </div>
              ` : emptyNote('Tidak tercantum pada DRH.')}
            </section>
          </div>

          <div class="komkep-cv-modal-foot">
            <span class="komkep-cv-modal-source"><i class="fa-solid fa-shield-check"></i> Sumber: Daftar Riwayat Hidup (DRH) Calon Ketua Komite Keperawatan 2027–2030</span>
            <button type="button" class="btn-secondary" onclick="window.PemilihanKomkep.closeCandidateCv()" style="padding: 0.45rem 1rem; font-size: 0.82rem; font-weight: 700;">Tutup</button>
          </div>
        </div>
      `;

      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      if (!window._komkepCvEscBound) {
        window._komkepCvEscBound = true;
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') window.PemilihanKomkep.closeCandidateCv();
        });
      }
    },
    closeCandidateCv: function () {
      const modal = document.getElementById('modalCvCalon');
      if (modal) modal.classList.remove('is-open');
      document.body.style.overflow = '';
    },
    playCandidateVideo: function (el) {
      if (!el || el.dataset.loaded === '1') return;
      const embedUrl = el.dataset.embedUrl;
      const embedTitle = el.dataset.embedTitle || 'Video Paparan Visi & Misi Calon';
      const provider = el.dataset.provider || 'youtube';
      if (!embedUrl) return;
      if (window.SupabaseKomkep && typeof window.SupabaseKomkep.recordVoterActivity === 'function') {
        window.SupabaseKomkep.recordVoterActivity('putar_video', embedTitle);
      }
      el.dataset.loaded = '1';
      el.style.cursor = 'default';
      el.innerHTML = '';
      if (provider === 'video') {
        const video = document.createElement('video');
        video.src = embedUrl;
        video.controls = true;
        video.autoplay = true;
        video.playsInline = true;
        video.setAttribute('aria-label', embedTitle);
        el.appendChild(video);
      } else {
        const iframe = document.createElement('iframe');
        iframe.src = embedUrl;
        iframe.title = embedTitle;
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        el.appendChild(iframe);
      }
    },
    renderDptTable: function () { renderAdminPanel(getSchedule()); },
    renderAll
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.PemilihanKomkep.init());
  } else {
    window.PemilihanKomkep.init();
  }

})();
