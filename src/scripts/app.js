/**
 * Main interactive controller for achux.xyz (Wired Twilight Violet Edition).
 * Powers catenary canvas, kinetic role decode, live Dalian/Casablanca clocks,
 * HTTP headers popover, CRT scanlines toggle, specular hover sheen,
 * prize meter linkage, packguard pipeline lab, writeup HTTP/HEX/cURL + replay
 * + kill-chain stepper, validated contact composer, drawer, and Wire CLI.
 */

import { LAYERS, ROLES, NOESIS_AGENTS, PACKGUARD_SAMPLES, WRITEUP_TRACES, toHexDump } from './data.js';
import { initWiredCanvas } from './canvas.js';
import { initCli } from './cli.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* --------------------------------------------------------------------------
   Toast & Clipboard Helpers
   -------------------------------------------------------------------------- */
let toastTimer = null;

export function showToast(message) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2400);
}

export async function copyText(text, successMsg = 'Copied to clipboard') {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(successMsg);
    return true;
  } catch {
    showToast('Copy unavailable — select text manually');
    return false;
  }
}

/* --------------------------------------------------------------------------
   Theme & Optional CRT Scanline Mode
   -------------------------------------------------------------------------- */
export function setTheme(theme) {
  const next = theme === 'paper' ? 'paper' : 'dusk';
  if (next === 'paper') {
    document.documentElement.setAttribute('data-theme', 'paper');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  try {
    localStorage.setItem('achux-theme', next);
  } catch {}

  const metaTheme = $('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', next === 'paper' ? '#f6f3fb' : '#0c0a12');
  }
  const btn = $('#theme-toggle');
  if (btn) {
    const label = btn.querySelector('.topbar__btn-label--theme');
    const icon = btn.querySelector('.theme-glyph');
    btn.setAttribute('aria-pressed', String(next === 'paper'));
    btn.setAttribute('aria-label', next === 'paper' ? 'Switch to Dusk violet theme' : 'Switch to Archival Paper light theme');
    if (label) label.textContent = next === 'paper' ? 'Paper' : 'Dusk';
    if (icon) icon.textContent = next === 'paper' ? '◐' : '◑';
  }
  const hdrTheme = $('#hdr-theme');
  if (hdrTheme) hdrTheme.textContent = next;
}

export function setCrtMode(enabled) {
  const on = Boolean(enabled);
  if (on) {
    document.documentElement.setAttribute('data-crt', 'on');
  } else {
    document.documentElement.removeAttribute('data-crt');
  }
  try {
    localStorage.setItem('achux-crt', on ? 'on' : 'off');
  } catch {}
  const btn = $('#crt-toggle');
  if (btn) btn.setAttribute('aria-pressed', String(on));
}

function initThemeAndCrt() {
  let savedTheme = null;
  let savedCrt = null;
  try {
    savedTheme = localStorage.getItem('achux-theme');
    savedCrt = localStorage.getItem('achux-crt');
  } catch {}

  setTheme(savedTheme === 'paper' ? 'paper' : 'dusk');
  setCrtMode(savedCrt === 'on');

  $('#theme-toggle')?.addEventListener('click', () => {
    const isPaper = document.documentElement.getAttribute('data-theme') === 'paper';
    setTheme(isPaper ? 'dusk' : 'paper');
    showToast(isPaper ? 'Theme: Dusk Violet' : 'Theme: Archival Paper');
  });

  $('#crt-toggle')?.addEventListener('click', () => {
    const isOn = document.documentElement.getAttribute('data-crt') === 'on';
    setCrtMode(!isOn);
    showToast(!isOn ? 'Wired CRT scanlines: ON' : 'Wired CRT scanlines: OFF');
  });
}

/* --------------------------------------------------------------------------
   Live Dual-Timezone Clocks (Dalian UTC+8 & Casablanca UTC+1)
   -------------------------------------------------------------------------- */
function initClocks() {
  const dalianTop = $('#dalian-clock');
  const dalianCard = $('#tz-dalian-time');
  const casaCard = $('#tz-casa-time');

  const fmtDalian = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Shanghai',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const fmtCasa = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Casablanca',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const tick = () => {
    const now = new Date();
    const dStr = fmtDalian.format(now);
    const cStr = fmtCasa.format(now);
    if (dalianTop) {
      dalianTop.textContent = dStr;
      dalianTop.setAttribute('datetime', now.toISOString());
    }
    if (dalianCard) dalianCard.textContent = dStr;
    if (casaCard) casaCard.textContent = cStr;
  };

  tick();
  setInterval(tick, 1000);
}

/* --------------------------------------------------------------------------
   Hero Kinetic Decode Role Switcher
   -------------------------------------------------------------------------- */
function initRoleDecode() {
  const el = $('#role-word');
  if (!el) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  const charset = '01/:._<>#%*abcdef';
  let idx = 0;

  const scrambleTo = (target) => {
    let frame = 0;
    const total = Math.max(12, target.length * 2);
    const step = () => {
      frame++;
      const resolved = Math.floor((frame / total) * target.length);
      let out = '';
      for (let i = 0; i < target.length; i++) {
        if (i < resolved || target[i] === ' ') {
          out += target[i];
        } else {
          out += charset[(frame + i * 7) % charset.length];
        }
      }
      el.textContent = out;
      if (frame < total) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    };
    requestAnimationFrame(step);
  };

  setInterval(() => {
    idx = (idx + 1) % ROLES.length;
    scrambleTo(ROLES[idx]);
  }, 3200);
}

/* --------------------------------------------------------------------------
   Pointer Specular Surface Tracking
   -------------------------------------------------------------------------- */
function initSpecularSurfaces() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  $$('.surface-track').forEach((card) => {
    card.addEventListener(
      'pointermove',
      (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      },
      { passive: true }
    );
  });
}

/* --------------------------------------------------------------------------
   Scrollspy, Telemetry Topbar, Progress Hairline & Response Headers Popover
   -------------------------------------------------------------------------- */
function initScrollspyAndHeaders() {
  const progressBar = $('#scroll-progress');
  const topReq = $('#topbar-req');
  const topLayer = $('#topbar-layer');
  const topSlug = $('#topbar-slug');
  const hdrRoute = $('#hdr-route');
  const hdrLayer = $('#hdr-layer');
  const hdrStatus = $('#hdr-status');
  const navLinks = $$('.rail__link, .drawer__link');

  const sections = LAYERS
    .map((l) => ({ ...l, el: document.getElementById(l.id) }))
    .filter((l) => l.el);

  let activeId = 'top';

  const applyActive = (id) => {
    if (id === activeId && topLayer && topLayer.textContent) return;
    activeId = id;
    const meta = LAYERS.find((l) => l.id === id) || LAYERS[0];
    if (topReq) topReq.textContent = meta.req;
    if (topLayer) topLayer.textContent = meta.layer;
    if (topSlug) topSlug.textContent = meta.slug;
    if (hdrRoute) hdrRoute.textContent = meta.req;
    if (hdrLayer) hdrLayer.textContent = `${meta.layer} (${meta.slug})`;
    if (hdrStatus) hdrStatus.textContent = meta.status;

    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      if (target === id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };

  const update = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    const trigger = scrollY + window.innerHeight * 0.28;
    let current = sections[0]?.id || 'top';

    if (scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24) {
      current = sections[sections.length - 1]?.id || current;
    } else {
      for (const s of sections) {
        if (s.el.offsetTop <= trigger) current = s.id;
      }
    }
    applyActive(current);
  };

  let ticking = false;
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        update();
        ticking = false;
      });
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  applyActive('top');
  update();

  // Live HTTP Response Headers Popover
  const toggleBtn = $('#headers-toggle');
  const popover = $('#headers-popover');
  const closeBtn = $('#headers-close');

  const setPopoverOpen = (open) => {
    if (!popover || !toggleBtn) return;
    popover.classList.toggle('is-open', open);
    popover.setAttribute('aria-hidden', String(!open));
    toggleBtn.setAttribute('aria-expanded', String(open));
  };

  toggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setPopoverOpen(!popover.classList.contains('is-open'));
  });

  closeBtn?.addEventListener('click', () => setPopoverOpen(false));

  document.addEventListener('click', (e) => {
    if (popover?.classList.contains('is-open') && !popover.contains(e.target) && !toggleBtn?.contains(e.target)) {
      setPopoverOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && popover?.classList.contains('is-open')) {
      setPopoverOpen(false);
    }
  });
}

/* --------------------------------------------------------------------------
   Mobile Drawer (Mutually exclusive with Wire CLI)
   -------------------------------------------------------------------------- */
function initDrawer(closeCli) {
  const drawer = $('#nav-drawer');
  const backdrop = $('#drawer-backdrop');
  const openBtn = $('#nav-open');
  const closeBtn = $('#nav-close');
  if (!drawer || !backdrop || !openBtn) return { closeDrawer: () => {} };

  const setOpen = (open) => {
    if (open && typeof closeCli === 'function') closeCli();
    drawer.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    openBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && closeBtn) closeBtn.focus();
    else if (!open) openBtn.focus();
  };

  openBtn.addEventListener('click', () => setOpen(true));
  closeBtn?.addEventListener('click', () => setOpen(false));
  backdrop.addEventListener('click', () => setOpen(false));

  $$('.drawer__link', drawer).forEach((link) => {
    link.addEventListener('click', () => {
      drawer.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      openBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      setOpen(false);
    }
  });

  return {
    closeDrawer: () => {
      if (drawer.classList.contains('is-open')) {
        drawer.classList.remove('is-open');
        backdrop.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        openBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    },
  };
}

/* --------------------------------------------------------------------------
   Record Filters & Interactive Prize Breakdown Linkage
   -------------------------------------------------------------------------- */
function initRecordAndWorkFilters() {
  const recordTabs = $$('[data-record-filter]');
  const placementCards = $$('[data-placement]');
  const recordCount = $('#record-filter-count');

  const applyRecordFilter = (mode) => {
    recordTabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.recordFilter === mode)));
    let visible = 0;
    placementCards.forEach((card) => {
      const rank = card.dataset.rank;
      const year = card.dataset.year;
      const show =
        mode === 'all' ||
        (mode === 'first' && rank === '1st') ||
        (mode === '2025' && year === '2025') ||
        (mode === '2024' && year === '2024');
      card.classList.toggle('is-hidden', !show);
      if (show) visible++;
    });
    if (recordCount) {
      recordCount.textContent = `Showing ${visible} of ${placementCards.length} placements · 80,000 DH team prizes`;
    }
  };

  recordTabs.forEach((tab) => {
    tab.addEventListener('click', () => applyRecordFilter(tab.dataset.recordFilter));
  });

  // Link proportional prize segments & legend items to placement cards (hover preview + click pin)
  const segTriggers = $$('[data-prize-target]');
  let pinnedTarget = null;
  const setHighlight = (targetId) => {
    segTriggers.forEach((el) => el.classList.toggle('is-active', el.dataset.prizeTarget === targetId));
    placementCards.forEach((c) => c.classList.toggle('is-highlighted', c.id === targetId));
  };

  segTriggers.forEach((el) => {
    el.addEventListener('mouseenter', () => setHighlight(el.dataset.prizeTarget));
    el.addEventListener('mouseleave', () => setHighlight(pinnedTarget));
    el.addEventListener('click', () => {
      const next = el.dataset.prizeTarget;
      pinnedTarget = pinnedTarget === next ? null : next;
      applyRecordFilter('all');
      setHighlight(pinnedTarget);
      if (pinnedTarget) {
        const card = document.getElementById(pinnedTarget);
        card?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  });

  // Work category filters
  const workTabs = $$('[data-work-filter]');
  const workItems = $$('[data-work-cat]');

  workTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const cat = tab.dataset.workFilter;
      workTabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
      workItems.forEach((item) => {
        const show = cat === 'all' || item.dataset.workCat === cat;
        item.classList.toggle('is-hidden', !show);
      });
    });
  });
}

/* --------------------------------------------------------------------------
   Interactive packguard 3-Stage Local Scanner Lab
   -------------------------------------------------------------------------- */
let pgTimers = [];

export function runPackguardDemo(sampleKey) {
  const sample = PACKGUARD_SAMPLES[sampleKey];
  const out = $('#pg-lab-out');
  const steps = $$('[data-pg-stage]');
  const btns = $$('[data-pg-sample]');
  if (!sample || !out) return;

  pgTimers.forEach((t) => clearTimeout(t));
  pgTimers = [];

  btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pgSample === sampleKey)));
  steps.forEach((s) => {
    s.classList.remove('is-scanning', 'is-clean', 'is-flagged');
    const st = s.querySelector('.pipeline__state');
    if (st) st.textContent = 'QUEUED';
  });

  out.innerHTML = `<span class="pg-out--accent">$ packguard scan ${escapeHtml(sample.pkg)}</span>\n<span class="pg-out--muted">Running 3-stage offline inspection (nothing leaves the machine)...</span>`;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const delayStep = reduced ? 0 : 190;

  sample.stages.forEach((stData, idx) => {
    const stepEl = steps[idx];
    const tStart = setTimeout(() => {
      if (stepEl) {
        stepEl.classList.add('is-scanning');
        const label = stepEl.querySelector('.pipeline__state');
        if (label) label.textContent = 'SCANNING';
      }
    }, idx * delayStep);

    const tDone = setTimeout(() => {
      if (stepEl) {
        stepEl.classList.remove('is-scanning');
        stepEl.classList.add(stData.state === 'clean' ? 'is-clean' : 'is-flagged');
        const label = stepEl.querySelector('.pipeline__state');
        if (label) label.textContent = stData.tag;
      }
      const cls = stData.state === 'clean' ? 'pg-out--ok' : 'pg-out--danger';
      out.innerHTML += `\n<span class="${cls}">${escapeHtml(stData.line)}</span>`;

      if (idx === sample.stages.length - 1) {
        const sumCls = sample.verdict === 'clean' ? 'pg-out--ok' : 'pg-out--danger';
        out.innerHTML += `\n<span class="${sumCls}">${escapeHtml(sample.summary)}</span>`;
      }
    }, idx * delayStep + (reduced ? 0 : 140));

    pgTimers.push(tStart, tDone);
  });
}

function initPackguardLab() {
  $$('[data-pg-sample]').forEach((btn) => {
    btn.addEventListener('click', () => runPackguardDemo(btn.dataset.pgSample));
  });
}

/* --------------------------------------------------------------------------
   Interactive NoeSIS 4-Agent Architecture Explorer
   -------------------------------------------------------------------------- */
function initNoesisExplorer() {
  const btns = $$('[data-noesis-agent]');
  const roleEl = $('#noesis-agent-role');
  const summaryEl = $('#noesis-agent-summary');
  const highlightsEl = $('#noesis-agent-highlights');
  if (!btns.length || !summaryEl) return;

  const selectAgent = (key) => {
    const info = NOESIS_AGENTS[key];
    if (!info) return;
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.noesisAgent === key)));
    if (roleEl) roleEl.textContent = `${info.title.toUpperCase()} · ${info.role}`;
    summaryEl.textContent = info.summary;
    if (highlightsEl) highlightsEl.textContent = info.highlights;
  };

  btns.forEach((btn) => {
    btn.addEventListener('click', () => selectAgent(btn.dataset.noesisAgent));
  });
}

/* --------------------------------------------------------------------------
   Interactive HTTP / HEX / cURL + Replay Response + Kill-Chain Stepper
   -------------------------------------------------------------------------- */
function escapeHtml(str) {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function highlightVectorInEscaped(escapedText, vector) {
  if (!vector) return escapedText;
  const escapedVec = escapeHtml(vector);
  if (!escapedText.includes(escapedVec)) return escapedText;
  return escapedText.replace(escapedVec, `<mark class="wire__vector">${escapedVec}</mark>`);
}

function renderHttpView(trace) {
  return trace.lines
    .map((line) => {
      let content = escapeHtml(line.text);
      if (line.type === 'req') {
        content = content.replace(/^(GET|POST|PUT|DELETE|PATCH)/, '<span class="tok-method">$1</span>');
      } else if (line.type === 'hdr') {
        content = content.replace(/^([^:]+:)/, '<span class="tok-hkey">$1</span>');
      } else if (line.type === 'body') {
        content = highlightVectorInEscaped(content, trace.vector);
      }
      return `<div class="wire__row"><span class="wire__off">${line.off}</span><span class="wire__line">${content || ' '}</span></div>`;
    })
    .join('');
}

function renderHexView(trace) {
  return toHexDump(trace.raw)
    .map(
      (r) =>
        `<div class="wire__row"><span class="wire__off">${r.off}</span><span class="wire__line"><span class="tok-hex">${escapeHtml(r.hex)}</span>  <span class="tok-ascii">|${escapeHtml(r.ascii)}|</span></span></div>`
    )
    .join('');
}

function renderCurlView(trace) {
  return trace.curl
    .split('\n')
    .map((line, i) => {
      const num = String(i + 1).padStart(2, '0');
      const content = highlightVectorInEscaped(escapeHtml(line), trace.vector);
      return `<div class="wire__row"><span class="wire__off">${num}</span><span class="wire__line">${content}</span></div>`;
    })
    .join('');
}

export function triggerTraceReplay(traceId) {
  const wireEl = $(`[data-trace="${traceId}"]`);
  const trace = WRITEUP_TRACES[traceId];
  if (!wireEl || !trace) return false;

  const resEl = $('.wire__response', wireEl);
  const statusEl = $('.wire__res-status', wireEl);
  const latEl = $('.wire__res-lat', wireEl);
  const codeEl = $('.wire__res-code', wireEl);
  const barFill = $('.timing-bar__fill', wireEl);
  if (!resEl) return false;

  resEl.classList.add('is-open');
  if (statusEl) statusEl.textContent = 'DISPATCHING...';
  if (latEl) latEl.textContent = 'simulated wire replay';
  if (codeEl) codeEl.textContent = 'Awaiting response...';
  if (barFill) {
    barFill.style.transition = 'none';
    barFill.style.width = '0%';
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const delay = reduced ? 0 : 280;

  setTimeout(() => {
    if (statusEl) statusEl.textContent = trace.replay.status;
    if (latEl) latEl.textContent = trace.replay.latency;
    if (codeEl) codeEl.textContent = trace.replay.body;
    if (barFill) {
      barFill.style.transition = reduced ? 'none' : 'width 850ms cubic-bezier(0.22, 1, 0.36, 1)';
      requestAnimationFrame(() => {
        barFill.style.width = `${trace.replay.timingPct}%`;
      });
    }
  }, delay);

  return true;
}

function initWriteupInspectors() {
  $$('[data-trace]').forEach((wireEl) => {
    const id = wireEl.dataset.trace;
    const trace = WRITEUP_TRACES[id];
    if (!trace) return;

    const bodyEl = $('.wire__body', wireEl);
    const tabs = $$('.wire__tab', wireEl);
    const vectorBtn = $('[data-action="toggle-vector"]', wireEl);
    const replayBtn = $('[data-action="replay-trace"]', wireEl);
    const copyBtn = $('[data-action="copy-trace"]', wireEl);

    let mode = 'http';

    const render = () => {
      if (!bodyEl) return;
      if (mode === 'http') bodyEl.innerHTML = renderHttpView(trace);
      else if (mode === 'hex') bodyEl.innerHTML = renderHexView(trace);
      else bodyEl.innerHTML = renderCurlView(trace);
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        mode = tab.dataset.view;
        tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
        render();
      });
    });

    vectorBtn?.addEventListener('click', () => {
      const next = !wireEl.classList.contains('is-annotated');
      wireEl.classList.toggle('is-annotated', next);
      vectorBtn.setAttribute('aria-pressed', String(next));
    });

    replayBtn?.addEventListener('click', () => {
      triggerTraceReplay(id);
    });

    copyBtn?.addEventListener('click', async () => {
      let textToCopy = trace.raw;
      if (mode === 'curl') {
        textToCopy = trace.curl;
      } else if (mode === 'hex') {
        textToCopy = toHexDump(trace.raw)
          .map((r) => `${r.off}  ${r.hex}  |${r.ascii}|`)
          .join('\n');
      }
      const ok = await copyText(textToCopy, `Copied ${trace.event} ${mode.toUpperCase()} payload`);
      if (ok) {
        const prev = copyBtn.textContent;
        copyBtn.textContent = 'Copied ✓';
        setTimeout(() => {
          copyBtn.textContent = prev;
        }, 1600);
      }
    });

    render();

    // Kill-chain stepper inside parent trace-card
    const card = wireEl.closest('.trace-card');
    if (card) {
      const kcSteps = $$('.kc-step', card);
      const kcDetail = $('.killchain__detail', card);
      kcSteps.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          kcSteps.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
          if (kcDetail && trace.steps[idx]) {
            kcDetail.textContent = trace.steps[idx].detail;
          }
        });
      });
    }
  });
}

/* --------------------------------------------------------------------------
   Copy Triggers & Contact Composer
   -------------------------------------------------------------------------- */
function initCopyButtons() {
  $$('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      const label = btn.dataset.copyLabel || 'Copied';
      const ok = await copyText(value, label);
      if (ok) {
        const original = btn.textContent;
        btn.textContent = 'Copied ✓';
        setTimeout(() => {
          btn.textContent = original;
        }, 1600);
      }
    });
  });
}

function initContactForm() {
  const form = $('#mail-form');
  if (!form) return;

  const nameInput = $('#contact-name');
  const msgInput = $('#contact-message');
  const nameField = nameInput?.closest('.field');
  const msgField = msgInput?.closest('.field');
  const nameErr = $('#contact-name-err');
  const msgErr = $('#contact-message-err');
  const feedback = $('#form-feedback');
  const copyMsgBtn = $('#copy-message-btn');
  const topicChips = $$('[data-topic]');

  let selectedTopic = 'Scope / Audit';

  topicChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      selectedTopic = chip.dataset.topic;
      topicChips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    });
  });

  const clearError = (field, errEl) => {
    field?.classList.remove('has-error');
    if (errEl) errEl.textContent = '';
  };

  nameInput?.addEventListener('input', () => clearError(nameField, nameErr));
  msgInput?.addEventListener('input', () => clearError(msgField, msgErr));

  const validate = () => {
    let valid = true;
    const name = nameInput.value.trim();
    const message = msgInput.value.trim();

    if (!name) {
      nameField?.classList.add('has-error');
      if (nameErr) nameErr.textContent = 'Enter your name or handle.';
      valid = false;
    } else {
      clearError(nameField, nameErr);
    }

    if (message.length < 8) {
      msgField?.classList.add('has-error');
      if (msgErr) msgErr.textContent = 'Include a brief message (at least 8 characters).';
      valid = false;
    } else {
      clearError(msgField, msgErr);
    }

    return { valid, name, message };
  };

  const formatPayload = (name, message) => ({
    subject: `achux.xyz — ${selectedTopic} (${name})`,
    body: `From: ${name}\nTopic: ${selectedTopic}\n\n${message}`,
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { valid, name, message } = validate();
    if (!valid) {
      if (feedback) feedback.textContent = '';
      if (!name) nameInput.focus();
      else msgInput.focus();
      return;
    }
    const { subject, body } = formatPayload(name, message);
    if (feedback) {
      feedback.textContent = 'Opening default mail client — or use "Copy formatted message" if none is configured.';
    }
    window.location.href = `mailto:21@achux.xyz?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  copyMsgBtn?.addEventListener('click', async () => {
    const { valid, name, message } = validate();
    if (!valid) {
      if (!name) nameInput.focus();
      else msgInput.focus();
      return;
    }
    const { subject, body } = formatPayload(name, message);
    const ok = await copyText(
      `To: 21@achux.xyz\nSubject: ${subject}\n\n${body}`,
      'Message copied — ready to paste into any mail app'
    );
    if (ok && feedback) {
      feedback.textContent = 'Copied formatted message to clipboard for 21@achux.xyz.';
    }
  });
}

/* --------------------------------------------------------------------------
   Progressive Reveal Animations
   -------------------------------------------------------------------------- */
function initReveals() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = $$('.reveal');
  if (!targets.length || reduced || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('js-ready');
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );

  targets.forEach((el) => io.observe(el));
}

/* --------------------------------------------------------------------------
   Bootstrap
   -------------------------------------------------------------------------- */
function boot() {
  initThemeAndCrt();
  initClocks();
  initWiredCanvas($('#wired-canvas'));
  initRoleDecode();
  initSpecularSurfaces();
  initScrollspyAndHeaders();
  initRecordAndWorkFilters();
  initNoesisExplorer();
  initPackguardLab();
  initWriteupInspectors();
  initCopyButtons();
  initContactForm();
  initReveals();

  let closeDrawerFn = () => {};
  const cli = initCli({
    onBeforeOpen: () => closeDrawerFn(),
    setTheme,
    setCrtMode,
    copyText,
    showToast,
    runPackguardDemo,
    triggerTraceReplay,
  });

  const drawerApi = initDrawer(() => cli.close());
  closeDrawerFn = drawerApi.closeDrawer;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
