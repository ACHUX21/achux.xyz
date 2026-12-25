/**
 * Expanded interactive Wire CLI for achux.xyz (Wired Twilight Violet Edition).
 * Supports every original command plus expandable console mode,
 * replay <trace>, scan <pkg>, crt on|off, cert, ping dalian, glitch, theme dusk|paper.
 */

import { CLI_DATA, LAYERS } from './data.js';

const ROUTES = LAYERS.map((l) => (l.id === 'top' ? '/' : `/${l.id}`));

const COMMAND_LIST = [
  'help',
  'whoami',
  'ls',
  'cat record',
  'cat bugs',
  'cat work',
  'cat writeups',
  'noesis',
  'cert',
  'contact',
  'wired',
  'glitch',
  'status',
  'ping dalian',
  'scan express',
  'scan typosquat',
  'scan hook',
  'replay pearlctf',
  'replay uoftctf',
  'replay uscctf',
  'crt on',
  'crt off',
  'copy email',
  'theme dusk',
  'theme paper',
  'cd whoami',
  'cd record',
  'cd bugs',
  'cd work',
  'cd writeups',
  'cd contact',
  'clear',
  'exit',
];

export function initCli({
  onBeforeOpen,
  setTheme,
  setCrtMode,
  copyText,
  showToast,
  runPackguardDemo,
  triggerTraceReplay,
}) {
  const cli = document.getElementById('cli');
  const out = document.getElementById('cli-out');
  const form = document.getElementById('cli-form');
  const input = document.getElementById('cli-input');
  const closeBtn = document.getElementById('cli-close');
  const expandBtn = document.getElementById('cli-expand');
  const openers = Array.from(document.querySelectorAll('[data-open-cli]'));
  const quickChips = Array.from(document.querySelectorAll('[data-cli-cmd]'));

  if (!cli || !out || !form || !input) {
    return { open: () => {}, close: () => {} };
  }

  const history = [];
  let histIdx = -1;
  let lastTrigger = null;

  const appendLine = (text, variant = '') => {
    const div = document.createElement('div');
    div.className = variant ? `cli__line cli__line--${variant}` : 'cli__line';
    div.textContent = text;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
  };

  const appendBlock = (lines, variant = '') => appendLine(lines.join('\n'), variant);

  const printWelcome = () => {
    if (out.childElementCount > 0) return;
    appendBlock(
      [
        'achux.xyz wire shell — LAYER:00..06 (Tab completes · ↑/↓ history · Esc closes)',
        'Type "help", "scan typosquat", "replay pearlctf", or click a quick chip above.',
      ],
      'muted'
    );
  };

  const jumpTo = (targetId) => {
    const el = document.getElementById(targetId);
    if (!el) return false;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const meta = LAYERS.find((l) => l.id === targetId);
    appendLine(`→ GET /${targetId === 'top' ? '' : targetId} HTTP/1.1  (${meta ? meta.layer : ''} · 200 OK)`, 'ok');
    return true;
  };

  const execute = (rawCmd) => {
    const cmd = rawCmd.trim();
    if (!cmd) return;

    history.push(cmd);
    histIdx = history.length;
    appendLine(`achux21@dalian:~$ ${cmd}`, 'cmd');

    const lower = cmd.toLowerCase();

    if (lower === 'help' || lower === '?') {
      appendBlock([
        'Commands:',
        '  whoami                  bio, education, eJPTv2, F1ux',
        '  ls                      list site routes',
        '  cat record|bugs|work|writeups',
        '  noesis                  NoeSIS 4-agent CTF coaching companion',
        '  cert                    eJPTv2 credential details',
        '  contact                 email & external links',
        '  scan express|typosquat|hook   run packguard local lab',
        '  replay pearlctf|uoftctf|uscctf  replay writeup response',
        '  curl /<section>         inspect HTTP response headers',
        '  cd <section> | /<sec>   jump to section',
        '  ping dalian             dual-timezone Dalian/Casablanca link',
        '  theme dusk|paper        switch Dusk Violet / Archival Paper',
        '  crt on|off              toggle subtle wired scanlines',
        '  wired | glitch          plate 01 signal readout & pulse',
        '  copy email              copy 21@achux.xyz',
        '  clear | exit            clear output or close shell',
      ]);
      return;
    }

    if (lower === 'clear') {
      out.innerHTML = '';
      return;
    }

    if (lower === 'exit' || lower === 'quit' || lower === 'q') {
      close();
      return;
    }

    if (lower === 'whoami') return appendBlock(CLI_DATA.whoami);
    if (lower === 'ls') return appendLine(ROUTES.join('   '));
    if (lower === 'cat record' || lower === 'record') return appendBlock(CLI_DATA.record);
    if (lower === 'cat bugs' || lower === 'bugs') return appendBlock(CLI_DATA.bugs);
    if (lower === 'cat work' || lower === 'work') return appendBlock(CLI_DATA.work);
    if (lower === 'cat writeups' || lower === 'writeups') return appendBlock(CLI_DATA.writeups);
    if (lower === 'noesis' || lower === 'cat noesis') return appendBlock(CLI_DATA.noesis);
    if (lower === 'cert' || lower === 'ejpt' || lower === 'ejptv2') return appendBlock(CLI_DATA.cert);
    if (lower === 'contact') return appendBlock(CLI_DATA.contact);

    if (lower === 'copy email') {
      copyText('21@achux.xyz', 'Copied 21@achux.xyz');
      return appendLine('Copied 21@achux.xyz to clipboard.', 'ok');
    }

    if (lower === 'theme dusk' || lower === 'theme dark' || lower === 'theme violet') {
      setTheme('dusk');
      showToast('Theme: Dusk Violet');
      return appendLine('Switched theme to Dusk Violet.', 'ok');
    }

    if (lower === 'theme paper' || lower === 'theme light') {
      setTheme('paper');
      showToast('Theme: Archival Paper');
      return appendLine('Switched theme to Archival Paper.', 'ok');
    }

    if (lower === 'crt on' || lower === 'crt') {
      setCrtMode(true);
      showToast('Wired CRT scanlines: ON');
      return appendLine('CRT scanlines enabled.', 'ok');
    }

    if (lower === 'crt off') {
      setCrtMode(false);
      showToast('Wired CRT scanlines: OFF');
      return appendLine('CRT scanlines disabled.', 'ok');
    }

    if (lower === 'glitch') {
      document.documentElement.classList.add('is-wired-pulse');
      setTimeout(() => document.documentElement.classList.remove('is-wired-pulse'), 450);
      return appendLine('LAYER SYNC PULSE — present day, present time.', 'ok');
    }

    if (lower === 'ping dalian' || lower === 'ping') {
      const dTime = document.getElementById('dalian-clock')?.textContent || '--:--:--';
      const cTime = document.getElementById('tz-casa-time')?.textContent || '--:--:--';
      return appendBlock([
        'PING achux.xyz (Dalian, CN · UTC+8 <-> Casablanca, MA · UTC+1)',
        `  Dalian     ${dTime} UTC+8`,
        `  Casablanca ${cTime} UTC+1`,
        '  status     connected to the wired (0% loss)',
      ], 'ok');
    }

    if (lower.startsWith('scan ')) {
      const arg = lower.slice(5).trim();
      const map = { express: 'express', typosquat: 'typosquat', 'expres-js': 'typosquat', hook: 'hook' };
      const key = map[arg];
      if (!key) {
        return appendLine('Usage: scan express | scan typosquat | scan hook', 'muted');
      }
      jumpTo('work');
      runPackguardDemo?.(key);
      return appendLine(`Dispatched packguard local pipeline simulation: ${key}`, 'ok');
    }

    if (lower.startsWith('replay ')) {
      const arg = lower.slice(7).trim();
      if (!['pearlctf', 'uoftctf', 'uscctf'].includes(arg)) {
        return appendLine('Usage: replay pearlctf | replay uoftctf | replay uscctf', 'muted');
      }
      jumpTo('writeups');
      triggerTraceReplay?.(arg);
      return appendLine(`Replaying ${arg} simulated HTTP response in #writeups...`, 'ok');
    }

    if (lower === 'status') {
      const clock = document.getElementById('dalian-clock')?.textContent || '--:--:--';
      const layer = document.getElementById('topbar-layer')?.textContent || 'LAYER:00';
      const slug = document.getElementById('topbar-slug')?.textContent || 'hero';
      return appendBlock([
        'host    achux.xyz',
        `clock   ${clock} UTC+8 (大连 · Dalian)`,
        `layer   ${layer} ${slug}`,
        `theme   ${document.documentElement.getAttribute('data-theme') === 'paper' ? 'paper' : 'dusk-violet'}`,
        `crt     ${document.documentElement.getAttribute('data-crt') === 'on' ? 'on' : 'off'}`,
      ]);
    }

    if (lower === 'wired' || lower === 'neofetch') {
      return appendBlock([
        '   ____   plate 01 · 大连 Dalian · 18:40',
        '  | A  |  host    achux.xyz (ACHUX21 / ACH21)',
        '  |____|  team    F1ux · eJPTv2 (ID 89951440)',
        '  /----\\  record  3× 1st (2025) · $2,300 bounties',
        '          signal  "meow~ lost in the wired"',
      ]);
    }

    if (lower === '/' || lower === 'cd /' || lower === 'cd top' || lower === 'cd hero') {
      jumpTo('top');
      return;
    }

    if (lower.startsWith('/')) {
      if (jumpTo(lower.slice(1))) return;
    }

    if (lower.startsWith('cd ')) {
      const target = lower.slice(3).replace(/^\/+/, '');
      if (!target || target === '~' || target === 'top' || target === 'hero') {
        jumpTo('top');
        return;
      }
      if (jumpTo(target)) return;
    }

    if (lower.startsWith('curl ')) {
      const rawArg = lower.slice(5).replace(/^-i\s+/i, '').trim();
      const path = rawArg.replace(/^https?:\/\/achux\.xyz/, '');
      const clean = path === '/' || path === '' ? 'top' : path.replace(/^\/+/, '');
      const layer = LAYERS.find((l) => l.id === clean);
      if (layer) {
        return appendBlock([
          `HTTP/1.1 ${layer.status}`,
          `X-Layer: ${layer.layer}`,
          'X-Origin: Dalian/UTC+8',
          'X-Operator: ACHUX21',
          'X-Team: F1ux',
          'Content-Type: text/html; charset=utf-8',
        ], 'ok');
      }
      return appendBlock([
        'HTTP/1.1 404 Not Found',
        `X-Route: ${path || '/'}`,
        'This page is not here.',
      ], 'danger');
    }

    appendLine(`unknown: ${cmd}. type "help"`, 'muted');
  };

  const open = (triggerEl = null) => {
    if (typeof onBeforeOpen === 'function') onBeforeOpen();
    lastTrigger = triggerEl || document.activeElement;
    cli.classList.add('is-open');
    cli.setAttribute('aria-hidden', 'false');
    printWelcome();
    setTimeout(() => input.focus(), 20);
  };

  const close = () => {
    if (!cli.classList.contains('is-open')) return;
    cli.classList.remove('is-open');
    cli.setAttribute('aria-hidden', 'true');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  };

  openers.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (cli.classList.contains('is-open')) close();
      else open(btn);
    });
  });

  closeBtn?.addEventListener('click', close);

  expandBtn?.addEventListener('click', () => {
    const next = !cli.classList.contains('is-expanded');
    cli.classList.toggle('is-expanded', next);
    expandBtn.setAttribute('aria-pressed', String(next));
    expandBtn.textContent = next ? 'Dock' : 'Expand';
  });

  quickChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      execute(chip.dataset.cliCmd);
      input.focus();
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value;
    input.value = '';
    execute(val);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') {
      if (history.length && histIdx > 0) {
        e.preventDefault();
        histIdx--;
        input.value = history[histIdx];
      }
    } else if (e.key === 'ArrowDown') {
      if (history.length) {
        e.preventDefault();
        if (histIdx < history.length - 1) {
          histIdx++;
          input.value = history[histIdx];
        } else {
          histIdx = history.length;
          input.value = '';
        }
      }
    } else if (e.key === 'Tab') {
      const val = input.value.trim().toLowerCase();
      if (!val) return;
      const match = [...COMMAND_LIST, ...ROUTES].find((c) => c.startsWith(val));
      if (match) {
        e.preventDefault();
        input.value = match;
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable;

    if (e.key === 'Escape' && cli.classList.contains('is-open')) {
      e.preventDefault();
      close();
      return;
    }

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cli.classList.contains('is-open')) close();
      else open();
      return;
    }

    if (e.key === '/' && !isTyping && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      open();
    }
  });

  return { open, close };
}
