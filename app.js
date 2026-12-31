'use strict';

(() => {
  const STORAGE_KEY = 'pixel-peel:v1:state';
  const RTL_LANGS = new Set(['ar']);
  const PACK_ICONS = {
    all: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 3 21 3 21 8"></polyline><line x1="4" y1="20" x2="21" y2="3"></line><polyline points="21 16 21 21 16 21"></polyline><line x1="15" y1="15" x2="21" y2="21"></line><line x1="4" y1="4" x2="9" y2="9"></line></svg>',
    music: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>',
    utensils: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"></path><path d="M7 2v20"></path><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"></path></svg>',
    film: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="M7 4v16"></path><path d="M17 4v16"></path><path d="M2 12h20"></path></svg>',
    book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"></path></svg>',
    briefcase: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2"></rect><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"></path><path d="M2 13h20"></path></svg>',
    custom: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>'
  };

  // ==================== SAFE STORAGE ====================
  function readSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
      return null;
    }
  }

  function writeSaved(payload) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch { /* Quota full or private browsing — keep running in memory. */ }
  }

  // ==================== STATE ====================
  const saved = readSaved();
  const urlLang = (() => {
    try {
      const p = new URLSearchParams(location.search).get('lang');
      return p && Object.hasOwn(messages, p) ? p : null;
    } catch {
      return null;
    }
  })();

  const defaultLang = urlLang ||
    (saved?.lang && Object.hasOwn(messages, saved.lang) ? saved.lang : null) ||
    detectLanguage(navigator.languages, navigator.language);

  const state = {
    lang: defaultLang,
    theme: saved?.theme === 'light' ? 'light' : 'dark',
    sound: saved?.sound === false ? false : true,
    showHint: saved?.showHint === false ? false : true,
    packId: typeof saved?.packId === 'string' ? saved.packId : WORD_PACKS[0].id,
    speedSec: [12, 18, 25].includes(saved?.speedSec) ? saved.speedSec : 18,
    teamCount: [2, 3, 4].includes(saved?.teamCount) ? saved.teamCount : 2,
    teamNames: Array.isArray(saved?.teamNames) && saved.teamNames.length === 4
      ? saved.teamNames.map(n => typeof n === 'string' ? n.slice(0, 14) : '')
      : ['', '', '', ''],
    scores: Array.isArray(saved?.scores) && saved.scores.length === 4
      ? saved.scores.map(n => (Number.isInteger(n) && n >= 0 && n <= 9999) ? n : 0)
      : [0, 0, 0, 0],
    customRaw: typeof saved?.customRaw === 'string' ? saved.customRaw : '',
    screen: 'setup',
    phase: 'ready', // 'ready' | 'peeling' | 'frozen' | 'revealed'
    deck: [],
    deckIndex: 0,
    currentClue: null,
    progress: 0, // 0..1
    frozenProgress: null,
    roundAwardedTeam: -1,
    lastScoreAction: null,
    seed: 1337,
    resetConfirmUntil: 0
  };

  let customItems = parseCustomDeck(state.customRaw);
  const validPackIds = new Set(['all', 'custom', ...WORD_PACKS.map(p => p.id)]);
  if (!validPackIds.has(state.packId) || (state.packId === 'custom' && customItems.length === 0)) {
    state.packId = WORD_PACKS[0].id;
  }

  // Expose live guard for site.js update reload safety.
  window.isPeelBusy = () => state.screen === 'play' && state.phase === 'peeling';

  // ==================== DOM REFS ====================
  const el = id => document.getElementById(id);
  const dom = {
    version: el('version'),
    appTitle: el('appTitle'),
    btnSound: el('btnSound'),
    iconSoundOn: el('iconSoundOn'),
    iconSoundOff: el('iconSoundOff'),
    btnFullscreen: el('btnFullscreen'),
    iconFsEnter: el('iconFsEnter'),
    iconFsExit: el('iconFsExit'),
    btnShare: el('btnShare'),
    help: el('help'),
    screenSetup: el('screenSetup'),
    setupHeading: el('setupHeading'),
    setupTotalMeta: el('setupTotalMeta'),
    packSectionLabel: el('packSectionLabel'),
    packGrid: el('packGrid'),
    speedSectionLabel: el('speedSectionLabel'),
    speedSlowLabel: el('speedSlowLabel'),
    speedNormalLabel: el('speedNormalLabel'),
    speedFastLabel: el('speedFastLabel'),
    speedGroup: el('speedGroup'),
    teamSectionLabel: el('teamSectionLabel'),
    teamCountGroup: el('teamCountGroup'),
    btnStartGame: el('btnStartGame'),
    btnStartGameLabel: el('btnStartGameLabel'),
    setupKeyHint: el('setupKeyHint'),
    screenPlay: el('screenPlay'),
    btnBackSetup: el('btnBackSetup'),
    btnBackSetupLabel: el('btnBackSetupLabel'),
    hudPackBadge: el('hudPackBadge'),
    hudRoundNum: el('hudRoundNum'),
    btnUndoScore: el('btnUndoScore'),
    btnUndoScoreLabel: el('btnUndoScoreLabel'),
    statusPill: el('statusPill'),
    revealPctLabel: el('revealPctLabel'),
    revealPct: el('revealPct'),
    bonusBadge: el('bonusBadge'),
    canvasBezel: el('canvasBezel'),
    canvas: el('peelCanvas'),
    canvasOverlay: el('canvasOverlay'),
    canvasPrompt: el('canvasPrompt'),
    answerHintBar: el('answerHintBar'),
    peelProgressFill: el('peelProgressFill'),
    controlsDock: el('controlsDock'),
    btnPrimaryPeel: el('btnPrimaryPeel'),
    iconPlayPeel: el('iconPlayPeel'),
    iconFreezePeel: el('iconFreezePeel'),
    btnPrimaryLabel: el('btnPrimaryLabel'),
    btnReveal: el('btnReveal'),
    btnRevealLabel: el('btnRevealLabel'),
    btnNext: el('btnNext'),
    btnNextLabel: el('btnNextLabel'),
    btnReplay: el('btnReplay'),
    btnReplayLabel: el('btnReplayLabel'),
    scoreboard: el('scoreboard'),
    helpDialog: el('helpDialog'),
    howTitle: el('howTitle'),
    howBody1: el('howBody1'),
    howBody2: el('howBody2'),
    howKeys: el('howKeys'),
    customTitle: el('customTitle'),
    customCountLabel: el('customCountLabel'),
    customDesc: el('customDesc'),
    customInput: el('customInput'),
    btnSaveCustom: el('btnSaveCustom'),
    btnClearCustom: el('btnClearCustom'),
    prefsTitle: el('prefsTitle'),
    prefThemeLabel: el('prefThemeLabel'),
    prefTheme: el('prefTheme'),
    optThemeDark: el('optThemeDark'),
    optThemeLight: el('optThemeLight'),
    prefHintLabel: el('prefHintLabel'),
    prefHint: el('prefHint'),
    optHintOn: el('optHintOn'),
    optHintOff: el('optHintOff'),
    language: el('language'),
    prefTeamsLabel: el('prefTeamsLabel'),
    teamInputs: [el('teamName0'), el('teamName1'), el('teamName2'), el('teamName3')],
    btnResetScores: el('btnResetScores'),
    toast: el('toast'),
    shareFallbackBar: el('shareFallbackBar'),
    shareFallbackInput: el('shareFallbackInput'),
    shareFallbackClose: el('shareFallbackClose')
  };

  function persist() {
    writeSaved({
      lang: state.lang,
      theme: state.theme,
      sound: state.sound,
      showHint: state.showHint,
      packId: state.packId,
      speedSec: state.speedSec,
      teamCount: state.teamCount,
      teamNames: state.teamNames,
      scores: state.scores,
      customRaw: state.customRaw
    });
  }

  function tShell(key) {
    return (messages[state.lang] || messages.en)[key] || messages.en[key] || key;
  }

  function tUi(key, vars) {
    const langPack = state.lang === 'zh-TW' ? uiStrings['zh-TW'] : uiStrings.en;
    let str = langPack[key] ?? uiStrings.en[key] ?? key;
    if (vars && typeof str === 'string') {
      for (const [k, v] of Object.entries(vars)) {
        str = str.replaceAll('{' + k + '}', String(v));
      }
    }
    return str;
  }

  function packLocale() {
    return state.lang === 'zh-TW' ? 'zh-TW' : 'en';
  }

  function getTeamLabel(index) {
    const custom = state.teamNames[index]?.trim();
    if (custom) return custom;
    const defaults = tUi('defaultTeams');
    return defaults[index] || ('Team ' + (index + 1));
  }

  // ==================== TOAST (Top Layer Popover) ====================
  let toastTimer = null;
  function showToast(text) {
    if (!dom.toast) return;
    dom.toast.textContent = text;
    if (typeof dom.toast.showPopover === 'function') {
      try {
        if (dom.toast.matches(':popover-open')) dom.toast.hidePopover();
        dom.toast.showPopover();
      } catch { /* fallback to fixed overlay */ }
    }
    dom.toast.classList.add('visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.classList.remove('visible');
      if (typeof dom.toast.hidePopover === 'function') {
        try {
          if (dom.toast.matches(':popover-open')) dom.toast.hidePopover();
        } catch { /* ignore */ }
      }
      toastTimer = null;
    }, 2000);
  }

  // ==================== WEBAUDIO SYNTH ====================
  let audioCtx = null;
  let lastBeatTime = 0;

  function ensureAudio() {
    if (!state.sound) return null;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    } catch {
      return null;
    }
  }

  function suspendAudio() {
    if (audioCtx && audioCtx.state === 'running') {
      audioCtx.suspend().catch(() => {});
    }
  }

  function closeAudio() {
    if (audioCtx) {
      const ctx = audioCtx;
      audioCtx = null;
      ctx.close().catch(() => {});
    }
  }

  function playBeatTick(progress) {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const baseFreq = 190 + progress * 240;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(80, baseFreq * 0.45), now + 0.055);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11 + progress * 0.07, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } catch { /* ignore audio errors */ }
  }

  function playFreezeChime() {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      for (const [freq, delay] of [[523.25, 0], [392.0, 0.055]]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, now + delay);
        gain.gain.setValueAtTime(0.001, now + delay);
        gain.gain.linearRampToValueAtTime(0.08, now + delay + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + 0.17);
      }
    } catch { /* ignore */ }
  }

  function playRevealBoom() {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Low tactile punch
      const bass = ctx.createOscillator();
      const bGain = ctx.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(140, now);
      bass.frequency.exponentialRampToValueAtTime(48, now + 0.28);
      bGain.gain.setValueAtTime(0.24, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      bass.connect(bGain);
      bGain.connect(ctx.destination);
      bass.start(now);
      bass.stop(now + 0.32);
      // Warm major chord
      for (const freq of [261.63, 329.63, 392.0, 523.25]) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.065, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.44);
      }
    } catch { /* ignore */ }
  }

  function playAwardChime() {
    const ctx = ensureAudio();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      for (const [freq, delay] of [[523.25, 0], [659.25, 0.075], [783.99, 0.145]]) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + delay);
        g.gain.setValueAtTime(0.001, now + delay);
        g.gain.linearRampToValueAtTime(0.09, now + delay + 0.008);
        g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.22);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + 0.24);
      }
    } catch { /* ignore */ }
  }

  // ==================== CANVAS PIXEL-PEEL ENGINE ====================
  const ctx2d = dom.canvas.getContext('2d');
  const offText = document.createElement('canvas');
  const offTextCtx = offText.getContext('2d', { willReadFrequently: true });

  let stageW = 0;
  let stageH = 0;
  let dpr = 1;
  let cols = 18;
  let rows = 10;
  let cellDensities = [];
  let peelOrder = [];
  let peelRank = []; // cellIndex -> normalized reveal step 0..1
  let cellFlashAt = new Map(); // cellIndex -> animation progress timestamp
  let lastRevealedCount = 0;

  function themePalette() {
    if (state.theme === 'light') {
      return {
        bg: '#f8f6f0',
        ink: '#141619',
        tileBase: '#ece8de',
        tileLow: '#d7d1c3',
        tileMid: '#b9b19f',
        tileHigh: '#7a756c',
        grid: 'rgba(20, 22, 25, 0.12)',
        flash: '#c9481d'
      };
    }
    return {
      bg: '#181b20',
      ink: '#f4f1ea',
      tileBase: '#20242b',
      tileLow: '#2d333d',
      tileMid: '#485160',
      tileHigh: '#7e8694',
      grid: 'rgba(244, 241, 234, 0.08)',
      flash: '#e05a2b'
    };
  }

  function wrapWordLines(text, maxWidth, fontSpec) {
    offTextCtx.font = fontSpec;
    if (offTextCtx.measureText(text).width <= maxWidth) return [text];

    // Prefer splitting on spaces if English/multi-word text.
    if (text.includes(' ')) {
      const words = text.split(/\s+/);
      const lines = [];
      let cur = '';
      for (const w of words) {
        const test = cur ? cur + ' ' + w : w;
        if (cur && offTextCtx.measureText(test).width > maxWidth) {
          lines.push(cur);
          cur = w;
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);
      return lines;
    }

    // For CJK strings without spaces, split evenly across 2 or 3 balanced lines.
    const chars = [...text];
    const lineCount = chars.length > 10 ? 3 : 2;
    const targetLen = Math.ceil(chars.length / lineCount);
    const lines = [];
    for (let i = 0; i < chars.length; i += targetLen) {
      lines.push(chars.slice(i, i + targetLen).join(''));
    }
    return lines;
  }

  function computeLayoutAndRasterize() {
    if (!dom.canvasBezel || state.screen !== 'play') return;
    const rect = dom.canvasBezel.getBoundingClientRect();
    const w = Math.max(240, Math.floor(rect.width));
    const h = Math.max(200, Math.floor(rect.height - 6)); // minus progress bar
    dpr = Math.min(2, window.devicePixelRatio || 1);
    stageW = w;
    stageH = h;
    dom.canvas.width = Math.round(w * dpr);
    dom.canvas.height = Math.round(h * dpr);
    offText.width = w;
    offText.height = h;

    // Choose crisp square-ish tile density responsive to viewport size.
    cols = w >= 900 ? 22 : w >= 600 ? 18 : 14;
    const approxCell = w / cols;
    rows = Math.max(7, Math.min(14, Math.round(h / approxCell)));

    const pal = themePalette();
    offTextCtx.fillStyle = pal.bg;
    offTextCtx.fillRect(0, 0, w, h);

    const clue = state.currentClue;
    if (!clue?.word) return;

    const padX = Math.max(18, w * 0.08);
    const padY = Math.max(22, h * 0.14);
    const maxW = w - padX * 2;
    const maxH = h - padY * 2;
    const isCjk = /[\u4e00-\u9fff]/.test(clue.word);
    const family = 'system-ui, -apple-system, "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif';

    // Binary/step down search for largest crisp font size that fits cleanly with zero clip.
    let fontSize = Math.min(Math.floor(h * 0.48), isCjk ? 210 : 156);
    let lines = [clue.word];
    while (fontSize >= 26) {
      const fontSpec = `800 ${fontSize}px ${family}`;
      lines = wrapWordLines(clue.word, maxW, fontSpec);
      offTextCtx.font = fontSpec;
      const widest = Math.max(...lines.map(l => offTextCtx.measureText(l).width));
      const lineHeight = fontSize * 1.18;
      if (widest <= maxW && lines.length * lineHeight <= maxH && lines.length <= 3) {
        break;
      }
      fontSize -= 4;
    }

    offTextCtx.font = `800 ${fontSize}px ${family}`;
    offTextCtx.fillStyle = pal.ink;
    offTextCtx.textAlign = 'center';
    offTextCtx.textBaseline = 'middle';
    const lineHeight = fontSize * 1.18;
    const totalTextH = lines.length * lineHeight;
    const startY = (h - totalTextH) / 2 + lineHeight / 2;
    lines.forEach((line, idx) => {
      offTextCtx.fillText(line, w / 2, startY + idx * lineHeight);
    });

    // Sample ink density per tile cell so unpeeled blocks form tantalizing silhouettes.
    const img = offTextCtx.getImageData(0, 0, w, h).data;
    const isLight = state.theme === 'light';
    const total = cols * rows;
    cellDensities = new Float32Array(total);
    const inkIndices = [];
    const cw = w / cols;
    const ch = h / rows;

    for (let r = 0; r < rows; r++) {
      const y0 = Math.floor(r * ch);
      const y1 = Math.min(h, Math.floor((r + 1) * ch));
      for (let c = 0; c < cols; c++) {
        const x0 = Math.floor(c * cw);
        const x1 = Math.min(w, Math.floor((c + 1) * cw));
        let inkSum = 0;
        let samples = 0;
        const step = Math.max(1, Math.floor((x1 - x0) / 10));
        for (let py = y0; py < y1; py += step) {
          for (let px = x0; px < x1; px += step) {
            const idx = (py * w + px) * 4;
            const lum = (img[idx] * 0.299 + img[idx + 1] * 0.587 + img[idx + 2] * 0.114) / 255;
            const strength = isLight ? (1 - lum) : lum;
            inkSum += strength;
            samples++;
          }
        }
        const avg = samples ? inkSum / samples : 0;
        const cellIdx = r * cols + c;
        cellDensities[cellIdx] = avg;
        if (avg > 0.14) inkIndices.push(cellIdx);
      }
    }

    peelOrder = buildPeelOrder(total, inkIndices, state.seed);
    peelRank = new Array(total);
    for (let i = 0; i < total; i++) {
      peelRank[peelOrder[i]] = i;
    }
    lastRevealedCount = Math.floor(state.progress * total);
  }

  function renderCanvas(nowMs) {
    if (!ctx2d || stageW <= 0 || stageH <= 0) return;
    const pal = themePalette();
    ctx2d.save();
    ctx2d.scale(dpr, dpr);

    // Base sharp text layer underneath.
    ctx2d.drawImage(offText, 0, 0, stageW, stageH);

    if (state.phase === 'revealed') {
      ctx2d.restore();
      return;
    }

    const total = cols * rows;
    const cw = stageW / cols;
    const ch = stageH / rows;
    const revealedCount = Math.floor(state.progress * total);

    // Track freshly peeled tiles for crisp 150ms tactile reveal accent.
    if (revealedCount > lastRevealedCount && nowMs) {
      for (let i = lastRevealedCount; i < revealedCount; i++) {
        cellFlashAt.set(peelOrder[i], nowMs);
      }
      lastRevealedCount = revealedCount;
    }

    for (let r = 0; r < rows; r++) {
      const y = r * ch;
      const cellH = Math.ceil(ch) + 0.5;
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const rank = peelRank[idx];
        const x = c * cw;
        const cellW = Math.ceil(cw) + 0.5;

        if (rank < revealedCount) {
          const flashStart = cellFlashAt.get(idx);
          if (flashStart && nowMs) {
            const elapsed = nowMs - flashStart;
            if (elapsed < 160) {
              const alpha = (1 - elapsed / 160) * 0.42;
              ctx2d.fillStyle = pal.flash;
              ctx2d.globalAlpha = alpha;
              ctx2d.fillRect(x, y, cellW, cellH);
              ctx2d.globalAlpha = 1;
            } else {
              cellFlashAt.delete(idx);
            }
          }
          continue;
        }

        // Unpeeled block: in 'ready' phase keep uniform curtain tiles to prevent pre-start silhouette spoilers.
        let fill = pal.tileBase;
        if (state.phase !== 'ready') {
          const d = cellDensities[idx] || 0;
          if (d > 0.42) fill = pal.tileHigh;
          else if (d > 0.25) fill = pal.tileMid;
          else if (d > 0.14) fill = pal.tileLow;
        }

        ctx2d.fillStyle = fill;
        ctx2d.fillRect(x, y, cellW, cellH);

        // Subtle tactile block seam so blocks read as physical tiles on a projector.
        ctx2d.strokeStyle = pal.grid;
        ctx2d.lineWidth = 1;
        ctx2d.strokeRect(x + 0.5, y + 0.5, Math.max(0, cw - 1), Math.max(0, ch - 1));
      }
    }

    ctx2d.restore();
  }

  // ==================== ANIMATION LOOP ====================
  let rafId = null;
  let lastFrameMs = 0;

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastFrameMs = 0;
  }

  function startLoop() {
    stopLoop();
    lastFrameMs = performance.now();
    const tick = now => {
      if (state.phase !== 'peeling') {
        rafId = null;
        renderCanvas(now);
        return;
      }
      const dtSec = Math.min(0.1, Math.max(0, (now - lastFrameMs) / 1000));
      lastFrameMs = now;
      state.progress = Math.min(1, state.progress + dtSec / state.speedSec);

      // Accelerating suspense beat from ~1.1 Hz up to ~4.5 Hz as reveal nears 100%.
      const beatIntervalMs = 920 - state.progress * 690;
      if (state.sound && now - lastBeatTime >= beatIntervalMs) {
        lastBeatTime = now;
        playBeatTick(state.progress);
      }

      if (state.progress >= 1) {
        state.progress = 1;
        state.phase = 'revealed';
        playRevealBoom();
        stopLoop();
        updatePlayHud();
        renderCanvas(now);
        return;
      }

      updateProgressReadout();
      renderCanvas(now);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  // ==================== GAME FLOW ====================
  function activePackMeta() {
    if (state.packId === 'custom') {
      return { id: 'custom', title: tUi('customPackName'), items: customItems };
    }
    if (state.packId === 'all') {
      const locale = packLocale();
      const combined = [];
      for (const pack of WORD_PACKS) {
        const catTitle = pack.title[locale] || pack.title.en;
        const list = pack.items[locale] || pack.items.en;
        for (const item of list) {
          combined.push({ word: item.word, hint: item.hint, category: catTitle });
        }
      }
      return { id: 'all', title: tUi('allPackName'), items: combined };
    }
    const found = WORD_PACKS.find(p => p.id === state.packId) || WORD_PACKS[0];
    return {
      id: found.id,
      title: found.title[packLocale()] || found.title.en,
      items: found.items[packLocale()] || found.items.en
    };
  }

  function buildShuffledDeck() {
    const meta = activePackMeta();
    const list = meta.items.slice();
    const rng = createRng(Date.now() ^ Math.floor(Math.random() * 1e9));
    shuffleInPlace(list, rng);
    state.deck = list;
    state.deckIndex = 0;
  }

  function loadCurrentClue() {
    if (!state.deck.length) buildShuffledDeck();
    if (state.deckIndex >= state.deck.length) {
      buildShuffledDeck();
      showToast(tUi('deckExhausted'));
    }
    state.currentClue = state.deck[state.deckIndex];
    state.progress = 0;
    state.frozenProgress = null;
    state.roundAwardedTeam = -1;
    state.phase = 'ready';
    state.seed = (Math.random() * 0xffffffff) >>> 0;
    cellFlashAt.clear();
    lastRevealedCount = 0;
    computeLayoutAndRasterize();
    updatePlayHud();
    renderCanvas(0);
  }

  function startGame() {
    if (state.packId === 'custom' && customItems.length === 0) {
      openHelpDialog();
      showToast(tUi('customEmptyWarn'));
      return;
    }
    state.screen = 'play';
    dom.screenSetup.hidden = true;
    dom.screenPlay.hidden = false;
    buildShuffledDeck();
    renderScoreboard();
    loadCurrentClue();
    // Auto-unlock WebAudio on Start gesture.
    ensureAudio();
  }

  function backToSetup() {
    stopLoop();
    suspendAudio();
    state.screen = 'setup';
    state.phase = 'ready';
    dom.screenPlay.hidden = true;
    dom.screenSetup.hidden = false;
    renderSetupPacks();
  }

  function togglePeel() {
    if (state.screen !== 'play') return;
    if (state.phase === 'ready' || state.phase === 'frozen') {
      ensureAudio();
      state.phase = 'peeling';
      state.frozenProgress = null;
      lastBeatTime = performance.now() - 800;
      updatePlayHud();
      startLoop();
    } else if (state.phase === 'peeling') {
      stopLoop();
      state.phase = 'frozen';
      state.frozenProgress = state.progress;
      cellFlashAt.clear();
      playFreezeChime();
      updatePlayHud();
      renderCanvas(performance.now());
    } else if (state.phase === 'revealed') {
      nextClue();
    }
  }

  function revealAnswer() {
    if (state.screen !== 'play' || state.phase === 'revealed') return;
    stopLoop();
    if (state.frozenProgress === null && state.progress < 1) {
      state.frozenProgress = state.progress;
    }
    state.phase = 'revealed';
    state.progress = 1;
    playRevealBoom();
    updatePlayHud();
    renderCanvas(performance.now());
  }

  function replayClue() {
    if (state.screen !== 'play' || !state.currentClue) return;
    stopLoop();
    state.progress = 0;
    state.frozenProgress = null;
    state.roundAwardedTeam = -1;
    state.phase = 'ready';
    state.seed = (Math.random() * 0xffffffff) >>> 0;
    cellFlashAt.clear();
    lastRevealedCount = 0;
    computeLayoutAndRasterize();
    updatePlayHud();
    renderCanvas(0);
  }

  function nextClue() {
    if (state.screen !== 'play') return;
    stopLoop();
    state.deckIndex++;
    loadCurrentClue();
  }

  function activeBonusPts() {
    const pctBasis = state.frozenProgress !== null ? state.frozenProgress : state.progress;
    return scoreTierForProgress(Math.round(pctBasis * 100)).points;
  }

  function awardTeam(teamIdx, deltaOverride) {
    if (teamIdx < 0 || teamIdx >= state.teamCount) return;
    const pts = typeof deltaOverride === 'number' ? deltaOverride : activeBonusPts();
    const prevScore = state.scores[teamIdx];
    const nextVal = Math.max(0, Math.min(9999, prevScore + pts));
    if (nextVal === prevScore) return;
    state.lastScoreAction = {
      teamIdx,
      prevScore,
      prevAwardedTeam: state.roundAwardedTeam
    };
    state.scores[teamIdx] = nextVal;
    if (pts > 0 && typeof deltaOverride !== 'number') {
      state.roundAwardedTeam = teamIdx;
      playAwardChime();
      showToast(tUi('scoreAwarded', { team: getTeamLabel(teamIdx), pts }));
    } else {
      showToast(tUi('scoreAdjusted', { team: getTeamLabel(teamIdx), delta: (pts >= 0 ? '+' : '') + pts }));
    }
    persist();
    syncUndoButton();
    renderScoreboard();
  }

  function undoLastScore() {
    const act = state.lastScoreAction;
    if (!act) return;
    state.scores[act.teamIdx] = act.prevScore;
    state.roundAwardedTeam = act.prevAwardedTeam;
    state.lastScoreAction = null;
    persist();
    syncUndoButton();
    renderScoreboard();
    showToast(tUi('scoreUndoneToast', { team: getTeamLabel(act.teamIdx) }));
  }

  function syncUndoButton() {
    if (!dom.btnUndoScore) return;
    dom.btnUndoScore.hidden = !state.lastScoreAction;
  }

  // ==================== UI RENDERING ====================
  function updateProgressReadout() {
    const pctBasis = state.phase === 'revealed' && state.frozenProgress !== null
      ? state.frozenProgress
      : state.progress;
    const pct = Math.round(pctBasis * 100);
    const tier = scoreTierForProgress(pct);
    dom.revealPct.textContent = pct + '%';
    dom.bonusBadge.textContent = '+' + tier.points;
    dom.bonusBadge.dataset.tier = String(tier.points);
    dom.peelProgressFill.style.width = Math.round(state.progress * 100) + '%';
  }

  function updatePlayHud() {
    const meta = activePackMeta();
    dom.hudPackBadge.hidden = !state.showHint;
    dom.hudPackBadge.textContent = (state.packId === 'all' && state.currentClue?.category)
      ? state.currentClue.category
      : meta.title;
    dom.hudRoundNum.textContent = `${Math.min(state.deckIndex + 1, Math.max(1, state.deck.length))} / ${Math.max(1, state.deck.length)}`;
    syncUndoButton();

    dom.statusPill.dataset.state = state.phase;
    const statusMap = {
      ready: 'statusReady',
      peeling: 'statusPeeling',
      frozen: 'statusFrozen',
      revealed: 'statusRevealed'
    };
    dom.statusPill.textContent = tUi(statusMap[state.phase]);

    dom.canvasOverlay.hidden = state.phase !== 'ready';
    dom.canvasPrompt.textContent = tUi('canvasReadyPrompt');

    const hintText = state.currentClue?.hint?.trim();
    if (state.phase === 'revealed' && hintText) {
      dom.answerHintBar.hidden = false;
      dom.answerHintBar.textContent = hintText;
    } else {
      dom.answerHintBar.hidden = true;
    }

    if (dom.controlsDock) dom.controlsDock.dataset.phase = state.phase;
    dom.btnNext.hidden = state.phase === 'revealed';

    if (state.phase === 'peeling') {
      dom.btnPrimaryLabel.textContent = tUi('btnFreeze');
      dom.btnPrimaryPeel.dataset.mode = 'freeze';
      dom.iconPlayPeel.hidden = true;
      dom.iconFreezePeel.hidden = false;
    } else if (state.phase === 'frozen') {
      dom.btnPrimaryLabel.textContent = tUi('btnResume');
      dom.btnPrimaryPeel.dataset.mode = 'play';
      dom.iconPlayPeel.hidden = false;
      dom.iconFreezePeel.hidden = true;
    } else if (state.phase === 'revealed') {
      dom.btnPrimaryLabel.textContent = tUi('btnNext');
      dom.btnPrimaryPeel.dataset.mode = 'play';
      dom.iconPlayPeel.hidden = false;
      dom.iconFreezePeel.hidden = true;
    } else {
      dom.btnPrimaryLabel.textContent = tUi('btnStartPeel');
      dom.btnPrimaryPeel.dataset.mode = 'play';
      dom.iconPlayPeel.hidden = false;
      dom.iconFreezePeel.hidden = true;
    }

    dom.btnReveal.disabled = state.phase === 'revealed';
    updateProgressReadout();
    renderScoreboard();
  }

  function renderScoreboard() {
    dom.scoreboard.style.setProperty('--team-cols', String(state.teamCount));
    dom.scoreboard.replaceChildren();
    const pts = activeBonusPts();
    for (let i = 0; i < state.teamCount; i++) {
      const card = document.createElement('div');
      card.className = 'team-card' + (state.roundAwardedTeam === i ? ' awarded' : '');

      const info = document.createElement('div');
      info.className = 'team-info';
      const name = document.createElement('span');
      name.className = 'team-name';
      name.textContent = getTeamLabel(i);
      const score = document.createElement('span');
      score.className = 'team-score';
      score.textContent = String(state.scores[i]);
      info.append(name, score);

      const actions = document.createElement('div');
      actions.className = 'team-actions';
      const minus = document.createElement('button');
      minus.type = 'button';
      minus.className = 'score-btn score-btn-minus';
      minus.textContent = '−1';
      minus.setAttribute('aria-label', tUi('undoPointAria', { team: getTeamLabel(i) }));
      minus.addEventListener('click', () => awardTeam(i, -1));

      const award = document.createElement('button');
      award.type = 'button';
      award.className = 'score-btn score-btn-award';
      award.textContent = tUi('awardBtn', { pts });
      award.setAttribute('aria-label', tUi('awardPointAria', { team: getTeamLabel(i), pts }));
      award.addEventListener('click', () => awardTeam(i));

      actions.append(minus, award);
      card.append(info, actions);
      dom.scoreboard.append(card);
    }
  }

  function renderSetupPacks() {
    dom.packGrid.replaceChildren();
    const localeKey = packLocale();
    let totalBuiltIn = 0;
    for (const pack of WORD_PACKS) {
      totalBuiltIn += pack.items[localeKey].length;
    }

    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'pack-card pack-card-all' + (state.packId === 'all' ? ' active' : '');
    allBtn.setAttribute('role', 'radio');
    allBtn.setAttribute('aria-checked', String(state.packId === 'all'));
    allBtn.innerHTML = `<div class="pack-card-all-main">${PACK_ICONS.all}<div class="pack-card-all-text"><span class="pack-card-title"></span><span class="pack-card-sub"></span></div></div><span class="pack-card-count">${totalBuiltIn}</span>`;
    allBtn.querySelector('.pack-card-title').textContent = tUi('allPackName');
    allBtn.querySelector('.pack-card-sub').textContent = tUi('allPackSub');
    allBtn.addEventListener('click', () => {
      state.packId = 'all';
      persist();
      renderSetupPacks();
    });
    dom.packGrid.append(allBtn);

    for (const pack of WORD_PACKS) {
      const count = pack.items[localeKey].length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pack-card' + (state.packId === pack.id ? ' active' : '');
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', String(state.packId === pack.id));
      btn.innerHTML = `<div class="pack-card-top">${PACK_ICONS[pack.icon] || ''}<span class="pack-card-count">${count}</span></div><span class="pack-card-title"></span>`;
      btn.querySelector('.pack-card-title').textContent = pack.title[localeKey] || pack.title.en;
      btn.addEventListener('click', () => {
        state.packId = pack.id;
        persist();
        renderSetupPacks();
      });
      dom.packGrid.append(btn);
    }

    const customBtn = document.createElement('button');
    customBtn.type = 'button';
    customBtn.className = 'pack-card' + (state.packId === 'custom' ? ' active' : '');
    customBtn.setAttribute('role', 'radio');
    customBtn.setAttribute('aria-checked', String(state.packId === 'custom'));
    customBtn.innerHTML = `<div class="pack-card-top">${PACK_ICONS.custom}<span class="pack-card-count">${customItems.length}</span></div><span class="pack-card-title"></span><span class="pack-card-sub"></span>`;
    customBtn.querySelector('.pack-card-title').textContent = tUi('customPackName');
    customBtn.querySelector('.pack-card-sub').textContent = customItems.length
      ? tUi('customPackReadyHint', { n: customItems.length })
      : tUi('customPackEmptyHint');
    customBtn.addEventListener('click', () => {
      if (customItems.length === 0) {
        openHelpDialog();
        dom.customInput.focus();
      } else {
        state.packId = 'custom';
        persist();
        renderSetupPacks();
      }
    });
    dom.packGrid.append(customBtn);

    dom.setupTotalMeta.textContent = tUi('totalCardsLabel', { n: totalBuiltIn + customItems.length });
  }

  function applyTheme() {
    document.documentElement.dataset.theme = state.theme;
    const themeColor = state.theme === 'light' ? '#f4f1ea' : '#141619';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', themeColor);
    if (dom.prefTheme) dom.prefTheme.value = state.theme;
    if (state.screen === 'play') {
      computeLayoutAndRasterize();
      renderCanvas(0);
    }
  }

  function applySoundIcon() {
    dom.btnSound.setAttribute('aria-pressed', String(state.sound));
    dom.btnSound.setAttribute('aria-label', state.sound ? tUi('btnSoundOn') : tUi('btnSoundOff'));
    dom.iconSoundOn.hidden = !state.sound;
    dom.iconSoundOff.hidden = state.sound;
  }

  function applyLanguage() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = RTL_LANGS.has(state.lang) ? 'rtl' : 'ltr';
    const title = tShell('appTitle');
    document.title = title;
    dom.appTitle.textContent = title;
    dom.version.textContent = RELEASE;

    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (key) node.textContent = tShell(key);
    }

    dom.help.setAttribute('aria-label', tShell('help'));
    dom.btnShare.setAttribute('aria-label', tShell('share'));
    dom.setupHeading.textContent = tUi('subtitle');
    dom.packSectionLabel.textContent = tUi('pickPack');
    dom.speedSectionLabel.textContent = tUi('speedLabel');
    dom.speedSlowLabel.textContent = tUi('speedSlow');
    dom.speedNormalLabel.textContent = tUi('speedNormal');
    dom.speedFastLabel.textContent = tUi('speedFast');
    dom.teamSectionLabel.textContent = tUi('teamsLabel');
    dom.btnStartGameLabel.textContent = tUi('startGame');
    dom.setupKeyHint.textContent = tUi('setupHint');
    dom.btnBackSetupLabel.textContent = tUi('btnSetup');
    dom.btnUndoScoreLabel.textContent = tUi('btnUndoScore');
    dom.revealPctLabel.textContent = tUi('revealPctLabel');
    dom.btnRevealLabel.textContent = tUi('btnReveal');
    dom.btnNextLabel.textContent = tUi('btnNext');
    dom.btnReplayLabel.textContent = tUi('btnReplay');
    dom.howTitle.textContent = tUi('howTitle');
    dom.howBody1.textContent = tUi('howBody1');
    dom.howBody2.textContent = tUi('howBody2');
    dom.howKeys.textContent = tUi('howKeys');
    dom.customTitle.textContent = tUi('customTitle');
    dom.customDesc.textContent = tUi('customDesc');
    dom.customInput.placeholder = tUi('customPlaceholder');
    dom.btnSaveCustom.textContent = tUi('customSave');
    dom.btnClearCustom.textContent = tUi('customClear');
    dom.customCountLabel.textContent = tUi('customCount', { n: customItems.length });
    dom.prefsTitle.textContent = tUi('prefsTitle');
    dom.prefThemeLabel.textContent = tUi('prefTheme');
    dom.optThemeDark.textContent = tUi('themeDark');
    dom.optThemeLight.textContent = tUi('themeLight');
    dom.prefHintLabel.textContent = tUi('prefHint');
    dom.optHintOn.textContent = tUi('prefHintOn');
    dom.optHintOff.textContent = tUi('prefHintOff');
    dom.prefTeamsLabel.textContent = tUi('prefTeams');
    dom.btnResetScores.textContent = Date.now() < state.resetConfirmUntil
      ? tUi('resetScoresConfirm')
      : tUi('resetScores');

    const defaults = tUi('defaultTeams');
    dom.teamInputs.forEach((inp, idx) => {
      inp.placeholder = defaults[idx] || ('Team ' + (idx + 1));
      inp.value = state.teamNames[idx] || '';
      inp.hidden = idx >= state.teamCount;
    });

    const feedbackLink = el('feedback');
    if (feedbackLink) {
      feedbackLink.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?app=pixel-peel&lang=' + encodeURIComponent(state.lang));
    }

    if (dom.language) dom.language.value = state.lang;
    applySoundIcon();
    updateFullscreenIcon();
    renderSetupPacks();
    if (state.screen === 'play') updatePlayHud();
  }

  function populateLanguageSelect() {
    dom.language.replaceChildren();
    for (const [code, dict] of Object.entries(messages)) {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = dict.name;
      dom.language.append(opt);
    }
  }

  function updateFullscreenIcon() {
    const supported = Boolean(document.fullscreenEnabled && document.documentElement.requestFullscreen);
    dom.btnFullscreen.hidden = !supported;
    if (!supported) return;
    const active = Boolean(document.fullscreenElement);
    dom.iconFsEnter.hidden = active;
    dom.iconFsExit.hidden = !active;
    dom.btnFullscreen.setAttribute('aria-label', active ? tUi('btnExitFullscreen') : tUi('btnFullscreen'));
  }

  function openHelpDialog() {
    dom.customInput.value = state.customRaw;
    dom.customCountLabel.textContent = tUi('customCount', { n: parseCustomDeck(state.customRaw).length });
    dom.prefTheme.value = state.theme;
    dom.prefHint.value = state.showHint ? 'on' : 'off';
    dom.teamInputs.forEach((inp, idx) => { inp.hidden = idx >= state.teamCount; });
    if (typeof dom.helpDialog.showModal === 'function') {
      if (!dom.helpDialog.open) dom.helpDialog.showModal();
    } else {
      dom.helpDialog.setAttribute('open', '');
    }
  }

  // ==================== SHARE & DECK HASH ====================
  function encodeDeckHash(rawText) {
    try {
      const bytes = new TextEncoder().encode(rawText.trim());
      if (!bytes.length || bytes.length > 2400) return '';
      let bin = '';
      for (const b of bytes) bin += String.fromCharCode(b);
      return btoa(bin).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
    } catch {
      return '';
    }
  }

  function decodeDeckHash(encoded) {
    try {
      if (!encoded || encoded.length > 3600) return '';
      const padded = encoded.replaceAll('-', '+').replaceAll('_', '/') + '==='.slice((encoded.length + 3) % 4);
      const bin = atob(padded);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    } catch {
      return '';
    }
  }

  function tryImportDeckFromHash() {
    try {
      const hash = location.hash || '';
      const match = hash.match(/deck=([A-Za-z0-9_-]+)/);
      if (!match) return;
      const decoded = decodeDeckHash(match[1]);
      const parsed = parseCustomDeck(decoded);
      if (!parsed.length) return;
      state.customRaw = decoded;
      customItems = parsed;
      state.packId = 'custom';
      persist();
      try {
        history.replaceState(null, '', location.pathname + location.search);
      } catch { /* ignore file:// restrictions */ }
      setTimeout(() => showToast(tUi('customImportedToast', { n: parsed.length })), 250);
    } catch { /* ignore malformed hash */ }
  }

  function shareApp() {
    const baseUrl = /^https?:/.test(location.protocol)
      ? location.origin + location.pathname
      : 'https://peterkuo.github.io/pixel-peel/';
    let url = baseUrl;
    let text = tUi('shareText');
    let copiedToast = tShell('shareCopied');
    const title = tUi('shareTitle');

    if (state.packId === 'custom' && customItems.length > 0) {
      const encoded = encodeDeckHash(state.customRaw);
      if (encoded) {
        url = baseUrl + '#deck=' + encoded;
        copiedToast = tUi('shareCustomCopied', { n: customItems.length });
      }
    } else if (state.scores.slice(0, state.teamCount).some(s => s > 0)) {
      const summary = Array.from({ length: state.teamCount }, (_, i) => `${getTeamLabel(i)} ${state.scores[i]}`).join(' · ');
      text = tUi('shareScoreReport', { summary });
      copiedToast = tUi('shareScoreCopied');
    }

    if (navigator.share) {
      try {
        navigator.share({ title, text, url }).catch(err => {
          if (err?.name !== 'AbortError') fallbackCopyShare(url, copiedToast, text !== tUi('shareText') ? text + ' ' + url : url);
        });
        return;
      } catch { /* fallback below */ }
    }
    fallbackCopyShare(url, copiedToast, text !== tUi('shareText') ? text + ' ' + url : url);
  }

  function fallbackCopyShare(url, toastMsg, copyPayload) {
    const payload = copyPayload || url;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        navigator.clipboard.writeText(payload)
          .then(() => showToast(toastMsg || tShell('shareCopied')))
          .catch(() => openShareBar(payload));
        return;
      } catch { /* open manual bar */ }
    }
    openShareBar(payload);
  }

  function openShareBar(url) {
    dom.shareFallbackInput.value = url;
    dom.shareFallbackBar.hidden = false;
    dom.shareFallbackInput.focus();
    dom.shareFallbackInput.select();
  }

  // ==================== WIRE EVENTS ====================
  function syncSegmentedButtons() {
    for (const btn of dom.speedGroup.querySelectorAll('.seg-btn')) {
      const active = Number(btn.dataset.speed) === state.speedSec;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', String(active));
    }
    for (const btn of dom.teamCountGroup.querySelectorAll('.seg-btn')) {
      const active = Number(btn.dataset.teams) === state.teamCount;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', String(active));
    }
  }

  dom.speedGroup.addEventListener('click', ev => {
    const btn = ev.target.closest('[data-speed]');
    if (!btn) return;
    state.speedSec = Number(btn.dataset.speed);
    persist();
    syncSegmentedButtons();
  });

  dom.teamCountGroup.addEventListener('click', ev => {
    const btn = ev.target.closest('[data-teams]');
    if (!btn) return;
    state.teamCount = Number(btn.dataset.teams);
    dom.teamInputs.forEach((inp, idx) => { inp.hidden = idx >= state.teamCount; });
    persist();
    syncSegmentedButtons();
  });

  dom.btnStartGame.addEventListener('click', startGame);
  dom.btnBackSetup.addEventListener('click', backToSetup);
  dom.btnUndoScore.addEventListener('click', undoLastScore);
  dom.btnPrimaryPeel.addEventListener('click', togglePeel);
  dom.btnReveal.addEventListener('click', revealAnswer);
  dom.btnNext.addEventListener('click', nextClue);
  dom.btnReplay.addEventListener('click', replayClue);

  dom.btnSound.addEventListener('click', () => {
    state.sound = !state.sound;
    if (!state.sound) suspendAudio();
    else ensureAudio();
    persist();
    applySoundIcon();
  });

  dom.btnFullscreen.addEventListener('click', () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch { /* ignore */ }
  });
  document.addEventListener('fullscreenchange', updateFullscreenIcon);

  dom.btnShare.addEventListener('click', shareApp);
  dom.shareFallbackClose.addEventListener('click', () => { dom.shareFallbackBar.hidden = true; });

  dom.help.addEventListener('click', openHelpDialog);

  dom.customInput.addEventListener('input', () => {
    const parsed = parseCustomDeck(dom.customInput.value);
    dom.customCountLabel.textContent = tUi('customCount', { n: parsed.length });
  });

  dom.btnSaveCustom.addEventListener('click', () => {
    const raw = dom.customInput.value;
    const parsed = parseCustomDeck(raw);
    if (!parsed.length) {
      showToast(tUi('customEmptyWarn'));
      return;
    }
    state.customRaw = raw;
    customItems = parsed;
    state.packId = 'custom';
    persist();
    dom.customCountLabel.textContent = tUi('customCount', { n: parsed.length });
    renderSetupPacks();
    if (dom.helpDialog.open) dom.helpDialog.close();
    if (state.screen === 'play') {
      buildShuffledDeck();
      loadCurrentClue();
    }
    showToast(tUi('customSavedToast', { n: parsed.length }));
  });

  dom.btnClearCustom.addEventListener('click', () => {
    state.customRaw = '';
    customItems = [];
    dom.customInput.value = '';
    if (state.packId === 'custom') state.packId = WORD_PACKS[0].id;
    persist();
    dom.customCountLabel.textContent = tUi('customCount', { n: 0 });
    renderSetupPacks();
    showToast(tUi('customClearedToast'));
  });

  dom.prefTheme.addEventListener('change', () => {
    state.theme = dom.prefTheme.value === 'light' ? 'light' : 'dark';
    persist();
    applyTheme();
  });

  dom.prefHint.addEventListener('change', () => {
    state.showHint = dom.prefHint.value !== 'off';
    persist();
    if (state.screen === 'play') updatePlayHud();
  });

  dom.language.addEventListener('change', () => {
    if (Object.hasOwn(messages, dom.language.value)) {
      state.lang = dom.language.value;
      persist();
      applyLanguage();
      if (state.screen === 'play') {
        buildShuffledDeck();
        loadCurrentClue();
      }
    }
  });

  dom.teamInputs.forEach((inp, idx) => {
    inp.addEventListener('input', () => {
      state.teamNames[idx] = inp.value.slice(0, 14);
      persist();
      if (state.screen === 'play') renderScoreboard();
    });
  });

  dom.btnResetScores.addEventListener('click', () => {
    const now = Date.now();
    if (now > state.resetConfirmUntil) {
      state.resetConfirmUntil = now + 3500;
      dom.btnResetScores.classList.add('confirming');
      dom.btnResetScores.textContent = tUi('resetScoresConfirm');
      setTimeout(() => {
        if (Date.now() >= state.resetConfirmUntil) {
          dom.btnResetScores.classList.remove('confirming');
          dom.btnResetScores.textContent = tUi('resetScores');
        }
      }, 3600);
      return;
    }
    state.resetConfirmUntil = 0;
    state.scores = [0, 0, 0, 0];
    state.roundAwardedTeam = -1;
    state.lastScoreAction = null;
    dom.btnResetScores.classList.remove('confirming');
    dom.btnResetScores.textContent = tUi('resetScores');
    persist();
    syncUndoButton();
    if (state.screen === 'play') renderScoreboard();
    showToast(tUi('scoresResetToast'));
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', ev => {
    if (ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const tag = ev.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (dom.helpDialog.open) {
      if (ev.key === 'Escape') dom.helpDialog.close();
      return;
    }
    if (ev.key === '?') {
      ev.preventDefault();
      openHelpDialog();
      return;
    }
    if (state.screen === 'setup') {
      if (ev.key === 'Enter' || ev.key === ' ') {
        if (ev.target?.tagName === 'BUTTON') return;
        ev.preventDefault();
        startGame();
      }
      return;
    }
    if (ev.key === ' ') {
      ev.preventDefault();
      if (!ev.repeat) togglePeel();
    } else if (ev.key === 'Enter') {
      ev.preventDefault();
      if (!ev.repeat) revealAnswer();
    } else if (ev.key === 'n' || ev.key === 'N') {
      ev.preventDefault();
      nextClue();
    } else if (ev.key === 'r' || ev.key === 'R') {
      ev.preventDefault();
      replayClue();
    } else if (/^[1-4]$/.test(ev.key)) {
      const idx = Number(ev.key) - 1;
      if (idx < state.teamCount) {
        ev.preventDefault();
        awardTeam(idx);
      }
    }
  });

  // Pause cleanly when tab hidden and close audio on pagehide.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.phase === 'peeling') {
      stopLoop();
      state.phase = 'frozen';
      state.frozenProgress = state.progress;
      updatePlayHud();
    }
    if (document.hidden) suspendAudio();
  });

  window.addEventListener('pagehide', () => {
    stopLoop();
    closeAudio();
  });

  let resizeTimer = null;
  function handleResize() {
    if (state.screen !== 'play') return;
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resizeTimer = null;
      computeLayoutAndRasterize();
      renderCanvas(0);
    }, 80);
  }
  window.addEventListener('resize', handleResize);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(handleResize).observe(dom.canvasBezel);
  }

  // ==================== BOOT ====================
  tryImportDeckFromHash();
  populateLanguageSelect();
  syncSegmentedButtons();
  applyTheme();
  applyLanguage();
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
