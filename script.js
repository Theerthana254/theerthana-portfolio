document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- reduced motion check ---------- */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- THEME TOGGLE & PERSISTENCE ---------- */
const themeToggle = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
if(savedTheme === 'light') document.body.classList.add('light-theme');

function updateThemeBtn(){
  const isLight = document.body.classList.contains('light-theme');
  if(themeToggle){
    themeToggle.textContent = isLight ? '☀️' : '🌙';
    themeToggle.setAttribute('title', isLight ? 'Switch to dark theme' : 'Switch to light theme');
    themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
  }
}
updateThemeBtn();

function toggleTheme(){
  document.body.classList.toggle('light-theme');
  const isLight = document.body.classList.contains('light-theme');
  localStorage.setItem('theme', isLight ? 'light' : 'dark');
  updateThemeBtn();
  updateCanvasColors();
}

if(themeToggle){
  themeToggle.addEventListener('click', toggleTheme);
}

/* ---------- SCROLL PROGRESS ---------- */
const scrollBar = document.getElementById('scrollBar');
function updateScrollBar(){
  if(!scrollBar) return;
  const h = document.documentElement;
  const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
  scrollBar.style.width = Math.min(100, Math.max(0, scrolled)) + '%';
}
document.addEventListener('scroll', updateScrollBar, {passive:true});
updateScrollBar();

/* ---------- ACTIVE NAV TAB ON SCROLL ---------- */
const tabs = document.querySelectorAll('.nav-tabs a[data-tab]');
const navSections = [...tabs].map(t => document.querySelector(t.getAttribute('href'))).filter(Boolean);
function updateActiveTab(){
  let idx = -1;
  const y = window.scrollY + window.innerHeight * 0.35;
  navSections.forEach((sec, i) => { if(sec && sec.offsetTop <= y) idx = i; });
  tabs.forEach((t, i) => t.classList.toggle('active', i === idx));
}
document.addEventListener('scroll', updateActiveTab, {passive:true});
updateActiveTab();

/* ---------- REVEAL ON SCROLL ---------- */
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if(e.isIntersecting){
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, {threshold:0.12});
revealEls.forEach(el => io.observe(el));

/* ---------- INTERACTIVE SKILLS PILLS & FILTERING ---------- */
const pills = document.querySelectorAll('.pill');
const projectCards = document.querySelectorAll('.project-card');
const skillsFilterStatus = document.getElementById('skillsFilterStatus');
const activeSkillNameEl = document.getElementById('activeSkillName');
const clearSkillFilterBtn = document.getElementById('clearSkillFilter');
let activeSkill = null;

function applySkillFilter(skillName){
  if(activeSkill === skillName || !skillName){
    // Reset / Clear filter
    activeSkill = null;
    pills.forEach(p => p.classList.remove('active'));
    if(skillsFilterStatus) skillsFilterStatus.style.display = 'none';
    
    projectCards.forEach(card => {
      card.classList.remove('skill-highlighted', 'skill-filtered');
      card.querySelectorAll('.tag, .arch-node').forEach(t => t.classList.remove('matched'));
    });
    return;
  }

  activeSkill = skillName;
  pills.forEach(p => {
    p.classList.toggle('active', p.textContent.trim().toLowerCase() === skillName.toLowerCase());
  });

  if(skillsFilterStatus && activeSkillNameEl){
    activeSkillNameEl.textContent = skillName;
    skillsFilterStatus.style.display = 'flex';
  }

  const query = skillName.toLowerCase().replace(/[^a-z0-9]/g, '');

  projectCards.forEach(card => {
    const cardSkills = (card.dataset.skills || '').toLowerCase();
    const normalizedCardSkills = cardSkills.replace(/[^a-z0-9]/g, '');
    const isMatch = normalizedCardSkills.includes(query) || cardSkills.includes(skillName.toLowerCase());

    if(isMatch){
      card.classList.remove('skill-filtered');
      card.classList.add('skill-highlighted');

      // Highlight matching tags inside card
      card.querySelectorAll('.tag, .arch-node').forEach(tag => {
        const tagText = tag.textContent.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
        if(tagText.includes(query) || query.includes(tagText)){
          tag.classList.add('matched');
        } else {
          tag.classList.remove('matched');
        }
      });
    } else {
      card.classList.remove('skill-highlighted');
      card.classList.add('skill-filtered');
      card.querySelectorAll('.tag, .arch-node').forEach(t => t.classList.remove('matched'));
    }
  });
}

pills.forEach(pill => {
  pill.addEventListener('click', () => {
    const skillName = pill.textContent.trim();
    applySkillFilter(skillName);
  });
});

if(clearSkillFilterBtn){
  clearSkillFilterBtn.addEventListener('click', () => {
    applySkillFilter(null);
  });
}

/* ---------- COMMAND PALETTE WITH KEYBOARD NAVIGATION ---------- */
const cmdPalette = document.getElementById('cmdPalette');
const cmdPaletteInput = document.getElementById('cmdPaletteInput');
const cmdPaletteBtn = document.getElementById('cmdPaletteBtn');
const cmdPaletteResults = document.getElementById('cmdPaletteResults');

const paletteActions = [
  {type: 'section', label: 'Hero / Intro', icon: '🚀', href: '#hero', badge: 'Section'},
  {type: 'section', label: 'About & Bio', icon: '👤', href: '#about', badge: 'Section'},
  {type: 'section', label: 'Skills & Tech Stack', icon: '🛠️', href: '#skills', badge: 'Section'},
  {type: 'section', label: 'Featured Projects', icon: '📁', href: '#projects', badge: 'Section'},
  {type: 'section', label: 'Experience & Internships', icon: '💼', href: '#experience', badge: 'Section'},
  {type: 'section', label: 'Certifications', icon: '🏆', href: '#certifications', badge: 'Section'},
  {type: 'section', label: 'Contact Information', icon: '✉️', href: '#contact', badge: 'Section'},
  {type: 'action', label: 'Toggle Light / Dark Theme', icon: '🌓', action: 'toggle-theme', badge: 'Action'},
  {type: 'action', label: 'Focus Interactive Terminal', icon: '💻', action: 'focus-terminal', badge: 'Action'},
  {type: 'action', label: 'Copy Email Address', icon: '📋', action: 'copy-email', badge: 'Action'},
  {type: 'link', label: 'Open GitHub Profile', icon: '⌘', url: 'https://github.com/Theerthana254', badge: 'External'},
  {type: 'link', label: 'Open LinkedIn Profile', icon: 'in', url: 'https://www.linkedin.com/in/theerthana-venkatachalam-a44a82385', badge: 'External'}
];

let selectedPaletteIndex = 0;
let currentFilteredList = [];

function openCmdPalette(){
  if(!cmdPalette) return;
  cmdPalette.style.display = 'flex';
  if(cmdPaletteInput){
    cmdPaletteInput.value = '';
    cmdPaletteInput.focus();
  }
  renderPaletteResults(paletteActions);
}

function closeCmdPalette(){
  if(cmdPalette) cmdPalette.style.display = 'none';
}

function renderPaletteResults(items){
  currentFilteredList = items;
  selectedPaletteIndex = 0;
  if(!cmdPaletteResults) return;

  if(items.length === 0){
    cmdPaletteResults.innerHTML = '<li style="color:var(--text-faint); cursor:default; pointer-events:none;">No matching commands found</li>';
    return;
  }

  cmdPaletteResults.innerHTML = items.map((item, i) => `
    <li class="${i === 0 ? 'selected' : ''}" data-index="${i}">
      <span style="display:flex; align-items:center; gap:10px;">
        <span style="font-size:15px;">${item.icon}</span>
        <span>${item.label}</span>
      </span>
      <span class="cmd-tag-badge">${item.badge}</span>
    </li>
  `).join('');
}

function updatePaletteSelection(index){
  const items = cmdPaletteResults.querySelectorAll('li');
  if(!items.length) return;
  selectedPaletteIndex = (index + items.length) % items.length;
  items.forEach((item, i) => {
    item.classList.toggle('selected', i === selectedPaletteIndex);
    if(i === selectedPaletteIndex) item.scrollIntoView({block:'nearest'});
  });
}

function executePaletteItem(item){
  if(!item) return;
  closeCmdPalette();
  if(item.type === 'section' && item.href){
    setTimeout(() => {
      document.querySelector(item.href)?.scrollIntoView({behavior:'smooth'});
    }, 120);
  } else if(item.type === 'action'){
    if(item.action === 'toggle-theme'){
      toggleTheme();
    } else if(item.action === 'focus-terminal'){
      document.querySelector('#hero')?.scrollIntoView({behavior:'smooth'});
      setTimeout(() => {
        const input = document.getElementById('termInput');
        if(input){
          input.focus();
          input.scrollIntoView({behavior:'smooth', block:'center'});
        }
      }, 400);
    } else if(item.action === 'copy-email'){
      navigator.clipboard?.writeText('theerthanavenkatachalam8125@gmail.com');
      alert('Email copied to clipboard: theerthanavenkatachalam8125@gmail.com');
    }
  } else if(item.type === 'link' && item.url){
    window.open(item.url, '_blank', 'noopener,noreferrer');
  }
}

if(cmdPaletteBtn){
  cmdPaletteBtn.addEventListener('click', openCmdPalette);
}

if(cmdPaletteInput){
  cmdPaletteInput.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    if(!q){
      renderPaletteResults(paletteActions);
      return;
    }
    const filtered = paletteActions.filter(item =>
      item.label.toLowerCase().includes(q) || item.badge.toLowerCase().includes(q)
    );
    renderPaletteResults(filtered);
  });

  cmdPaletteInput.addEventListener('keydown', (e) => {
    if(e.key === 'ArrowDown'){
      e.preventDefault();
      updatePaletteSelection(selectedPaletteIndex + 1);
    } else if(e.key === 'ArrowUp'){
      e.preventDefault();
      updatePaletteSelection(selectedPaletteIndex - 1);
    } else if(e.key === 'Enter'){
      e.preventDefault();
      if(currentFilteredList[selectedPaletteIndex]){
        executePaletteItem(currentFilteredList[selectedPaletteIndex]);
      }
    }
  });
}

if(cmdPaletteResults){
  cmdPaletteResults.addEventListener('click', (e) => {
    const li = e.target.closest('li');
    if(li && li.dataset.index !== undefined){
      const idx = parseInt(li.dataset.index, 10);
      if(currentFilteredList[idx]){
        executePaletteItem(currentFilteredList[idx]);
      }
    }
  });

  cmdPaletteResults.addEventListener('mousemove', (e) => {
    const li = e.target.closest('li');
    if(li && li.dataset.index !== undefined){
      const idx = parseInt(li.dataset.index, 10);
      if(idx !== selectedPaletteIndex){
        selectedPaletteIndex = idx;
        cmdPaletteResults.querySelectorAll('li').forEach((item, i) => {
          item.classList.toggle('selected', i === idx);
        });
      }
    }
  });
}

if(cmdPalette){
  cmdPalette.addEventListener('click', (e) => {
    if(e.target === cmdPalette) closeCmdPalette();
  });
}

document.addEventListener('keydown', (e) => {
  if((e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) && (!cmdPalette || cmdPalette.style.display === 'none')){
    const target = e.target;
    if(target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
    e.preventDefault();
    openCmdPalette();
  }
  if(e.key === 'Escape' && cmdPalette && cmdPalette.style.display !== 'none'){
    closeCmdPalette();
  }
});

/* ---------- HERO TERMINAL AUTO-TYPING & INTERACTIVE CLI ---------- */
const typedEl = document.getElementById('typedCmd');
const outputEl = document.getElementById('termOutput');
const hintEl = document.getElementById('terminalHint');
const termInteractive = document.getElementById('termInteractive');
const termInput = document.getElementById('termInput');
const termCliHistory = document.getElementById('termCliHistory');
const cmdText = 'whoami --profile';

function activateInteractiveTerminal(){
  if(termInteractive){
    termInteractive.style.display = 'block';
  }
  if(hintEl) hintEl.classList.add('show');
}

if(reduceMotion){
  if(typedEl) typedEl.textContent = cmdText;
  if(outputEl) outputEl.classList.add('show');
  activateInteractiveTerminal();
} else {
  let charIdx = 0;
  function typeChar(){
    if(!typedEl) return;
    if(charIdx <= cmdText.length){
      typedEl.textContent = cmdText.slice(0, charIdx);
      charIdx++;
      setTimeout(typeChar, 50);
    } else {
      setTimeout(() => {
        if(outputEl) outputEl.classList.add('show');
        activateInteractiveTerminal();
      }, 250);
    }
  }
  setTimeout(typeChar, 400);
}

// Interactive CLI command execution
const cliHistory = [];
let historyIndex = -1;

function appendCliOutput(cmd, outputHtml, type = 'info'){
  if(!termCliHistory) return;
  const entry = document.createElement('div');
  entry.className = 'term-history-entry';
  entry.innerHTML = `
    <div class="term-cli-line">
      <span class="prompt">theerthana@dev</span> <span class="out-key">~</span> % <span class="in">${escapeHtml(cmd)}</span>
    </div>
    <div class="term-out-msg term-${type}">${outputHtml}</div>
  `;
  termCliHistory.appendChild(entry);
}

function escapeHtml(str){
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const quotes = [
  '"Simplicity is prerequisite for reliability." — Edsger W. Dijkstra',
  '"First, solve the problem. Then, write the code." — John Johnson',
  '"Code is like humor. When you have to explain it, it’s bad." — Cory House',
  '"Make it work, make it right, make it fast." — Kent Beck'
];

function handleCliCommand(rawCmd){
  const cmd = rawCmd.trim();
  if(!cmd) return;
  cliHistory.push(cmd);
  historyIndex = cliHistory.length;

  const parts = cmd.toLowerCase().split(' ');
  const mainCmd = parts[0];
  const arg = parts.slice(1).join(' ');

  switch(mainCmd){
    case 'help':
      appendCliOutput(cmd, `
        <div><b>Available commands:</b></div>
        <div>• <code>about</code>, <code>skills</code>, <code>projects</code>, <code>exp</code>, <code>certs</code>, <code>contact</code> - Navigate to sections</div>
        <div>• <code>theme</code> - Toggle dark/light theme</div>
        <div>• <code>matrix</code> - Trigger 5s digital rain matrix effect</div>
        <div>• <code>quote</code> - Get developer wisdom</div>
        <div>• <code>sudo</code> - Run privileged command</div>
        <div>• <code>cat [file]</code> - Read file (e.g. <code>cat resume</code>)</div>
        <div>• <code>date</code> - Display system timestamp</div>
        <div>• <code>clear</code> - Reset terminal screen</div>
      `, 'info');
      break;

    case 'clear':
    case 'cls':
      if(termCliHistory) termCliHistory.innerHTML = '';
      break;

    case 'about':
    case 'skills':
    case 'projects':
    case 'experience':
    case 'exp':
    case 'certifications':
    case 'certs':
    case 'contact':
    case 'hero':
      const targetId = (mainCmd === 'exp' ? 'experience' : (mainCmd === 'certs' ? 'certifications' : mainCmd));
      appendCliOutput(cmd, `Navigating to <b>#${targetId}</b>...`, 'success');
      document.querySelector(`#${targetId}`)?.scrollIntoView({behavior:'smooth'});
      break;

    case 'theme':
    case 'mode':
      toggleTheme();
      const currentTheme = document.body.classList.contains('light-theme') ? 'Light Mode ☀️' : 'Dark Mode 🌙';
      appendCliOutput(cmd, `Theme switched to <b>${currentTheme}</b>`, 'success');
      break;

    case 'matrix':
      triggerMatrixEffect();
      appendCliOutput(cmd, `Initiating Matrix Digital Rain on background canvas... 🟢`, 'success');
      break;

    case 'sudo':
      appendCliOutput(cmd, `Permission denied: user <b>theerthana</b> is not in the sudoers file. Nice try though! 😄`, 'err');
      break;

    case 'quote':
      const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
      appendCliOutput(cmd, randomQuote, 'info');
      break;

    case 'date':
      appendCliOutput(cmd, new Date().toString(), 'info');
      break;

    case 'hire':
    case 'email':
      appendCliOutput(cmd, `Let's connect! Email: <a href="mailto:theerthanavenkatachalam8125@gmail.com" style="color:var(--cyan); text-decoration:underline;">theerthanavenkatachalam8125@gmail.com</a>`, 'success');
      break;

    case 'ls':
    case 'dir':
      appendCliOutput(cmd, `about/  skills/  projects/  experience/  certifications/  contact/  resume.pdf`, 'info');
      break;

    case 'cat':
      if(arg.includes('resume') || arg.includes('profile') || arg.includes('bio')){
        appendCliOutput(cmd, `
          <div><b>Theerthana Venkatachalam</b></div>
          <div>B.E. ECE | Java Full Stack Dev | Spring Boot · React.js · PostgreSQL</div>
          <div>Status: Open to Software Engineer Roles & Internships</div>
        `, 'success');
      } else {
        appendCliOutput(cmd, `cat: ${arg || 'file'}: No such file or directory. Try <code>cat resume</code>`, 'warn');
      }
      break;

    default:
      appendCliOutput(cmd, `command not found: <code>${escapeHtml(cmd)}</code>. Type <code>help</code> for available commands.`, 'err');
      break;
  }
}

if(termInput){
  termInput.addEventListener('keydown', (e) => {
    if(e.key === 'Enter'){
      const val = termInput.value;
      termInput.value = '';
      handleCliCommand(val);
    } else if(e.key === 'ArrowUp'){
      if(cliHistory.length > 0 && historyIndex > 0){
        historyIndex--;
        termInput.value = cliHistory[historyIndex];
      }
    } else if(e.key === 'ArrowDown'){
      if(historyIndex < cliHistory.length - 1){
        historyIndex++;
        termInput.value = cliHistory[historyIndex];
      } else {
        historyIndex = cliHistory.length;
        termInput.value = '';
      }
    }
  });
}

/* ---------- COUNT-UP STATS ANIMATION ---------- */
const countUpElements = document.querySelectorAll('.hero-stat .num');
let statsAnimated = false;

function animateCountUp(){
  if(statsAnimated || reduceMotion) return;
  statsAnimated = true;

  countUpElements.forEach(el => {
    const raw = el.textContent.trim();
    const isDecimal = raw.includes('.');
    const isPadded = raw.startsWith('0') && raw.length === 2;
    const targetVal = parseFloat(raw);
    if(isNaN(targetVal)) return;

    const duration = 1400;
    const startTime = performance.now();

    function updateCounter(now){
      const progress = Math.min((now - startTime) / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = targetVal * ease;

      if(isDecimal){
        el.textContent = current.toFixed(1);
      } else if(isPadded){
        const rounded = Math.floor(current);
        el.textContent = rounded < 10 ? '0' + rounded : rounded;
      } else {
        el.textContent = Math.floor(current);
      }

      if(progress < 1){
        requestAnimationFrame(updateCounter);
      } else {
        el.textContent = raw;
      }
    }
    requestAnimationFrame(updateCounter);
  });
}

const statsSection = document.querySelector('.hero-stats');
if(statsSection){
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if(e.isIntersecting && !statsAnimated){
        animateCountUp();
        statsObserver.unobserve(e.target);
      }
    });
  }, {threshold:0.3});
  statsObserver.observe(statsSection);
}

/* ---------- CURSOR GLOW & TRAIL ---------- */
const glow = document.getElementById('cursorGlow');
if(glow){
  window.addEventListener('mousemove', (e) => {
    glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
  });
}

if(!reduceMotion){
  const trailColors = ['#5b8cff', '#48e0e0', '#a273ff'];
  let lastTrailTime = 0;
  window.addEventListener('mousemove', (e) => {
    const now = performance.now();
    if(now - lastTrailTime > 28){
      const dot = document.createElement('div');
      dot.className = 'cursor-trail';
      dot.textContent = '✦';
      dot.style.left = e.clientX + 'px';
      dot.style.top = e.clientY + 'px';
      dot.style.color = trailColors[Math.floor(Math.random() * trailColors.length)];
      document.body.appendChild(dot);
      setTimeout(() => dot.remove(), 550);
      lastTrailTime = now;
    }
  });
}

/* ---------- MAGNETIC BUTTONS ---------- */
document.querySelectorAll('.magnetic').forEach(btn => {
  if(reduceMotion) return;
  btn.addEventListener('mousemove', (e) => {
    const r = btn.getBoundingClientRect();
    const x = e.clientX - r.left - r.width/2;
    const y = e.clientY - r.top - r.height/2;
    btn.style.transform = `translate(${x*0.16}px, ${y*0.24}px)`;
  });
  btn.addEventListener('mouseleave', () => { btn.style.transform = 'translate(0,0)'; });
});

/* ---------- PROJECT CARD 3D TILT ---------- */
document.querySelectorAll('.tilt').forEach(card => {
  if(reduceMotion) return;
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${px*3.5}deg) rotateX(${-py*3.5}deg) translateY(-3px)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = 'perspective(900px) rotateY(0) rotateX(0)'; });
});

/* ---------- INTERACTIVE PROJECT GRAPHICS (LOGISTICS HUD & VOICE STUDIO) ---------- */
// 1. Shipment Tracking Interactive Route Dashboard
const projImg1 = document.getElementById('projImg1');
const hudTooltip1 = document.getElementById('hudTooltip1');
const shipRadarGroup = document.getElementById('shipRadarGroup');
const shipRadarCursor = document.getElementById('shipRadarCursor');
const shipRadarDot = document.getElementById('shipRadarDot');
const shipRadarH = document.getElementById('shipRadarH');
const shipRadarV = document.getElementById('shipRadarV');
const shipTelemetryMsg = document.getElementById('shipTelemetryMsg');
const shipProgressFill = document.getElementById('shipProgressFill');
const btnSimulateShipment = document.getElementById('btnSimulateShipment');

if(projImg1){
  const svg1 = projImg1.querySelector('svg');

  projImg1.addEventListener('mousemove', (e) => {
    if(!svg1) return;
    const rect = svg1.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 460;
    const y = ((e.clientY - rect.top) / rect.height) * 210;

    if(shipRadarGroup){
      shipRadarGroup.setAttribute('opacity', '1');
      if(shipRadarCursor){
        shipRadarCursor.setAttribute('cx', x.toFixed(1));
        shipRadarCursor.setAttribute('cy', y.toFixed(1));
      }
      if(shipRadarDot){
        shipRadarDot.setAttribute('cx', x.toFixed(1));
        shipRadarDot.setAttribute('cy', y.toFixed(1));
      }
      if(shipRadarH){
        shipRadarH.setAttribute('y1', y.toFixed(1));
        shipRadarH.setAttribute('y2', y.toFixed(1));
      }
      if(shipRadarV){
        shipRadarV.setAttribute('x1', x.toFixed(1));
        shipRadarV.setAttribute('x2', x.toFixed(1));
      }
    }
  });

  projImg1.addEventListener('mouseleave', () => {
    if(shipRadarGroup) shipRadarGroup.setAttribute('opacity', '0');
    if(hudTooltip1) hudTooltip1.style.display = 'none';
  });

  projImg1.querySelectorAll('.interactive-station').forEach(station => {
    station.addEventListener('mouseenter', () => {
      const title = station.dataset.title || '';
      const info = station.dataset.info || '';
      if(hudTooltip1 && (title || info)){
        hudTooltip1.innerHTML = `<b>${title}</b> <span style="opacity:0.85; margin-left:6px;">${info}</span>`;
        hudTooltip1.style.display = 'block';
      }
      if(shipTelemetryMsg && info){
        shipTelemetryMsg.textContent = `${title}: ${info}`;
      }
    });
    station.addEventListener('mouseleave', () => {
      if(hudTooltip1) hudTooltip1.style.display = 'none';
      if(shipTelemetryMsg){
        shipTelemetryMsg.textContent = 'Route: Salem ➔ BLR Hub ➔ CHN Gate · Speed: 68 km/h · PostgreSQL Synced';
      }
    });
  });

  if(btnSimulateShipment){
    btnSimulateShipment.addEventListener('click', (e) => {
      e.stopPropagation();
      if(shipTelemetryMsg){
        shipTelemetryMsg.innerHTML = '⚡ Pinging Telemetry Nodes... [ACK 16ms] · 4/4 Checkpoints Verified · Speed: 74 km/h';
      }
      if(shipProgressFill){
        shipProgressFill.style.transition = 'width 0.4s ease';
        shipProgressFill.setAttribute('width', '260');
        setTimeout(() => {
          shipProgressFill.setAttribute('width', '218');
        }, 1600);
      }
    });
  }
}

// 2. Audio Translator Interactive Equalizer, Language Switcher & Synthesis Engine
const projImg2 = document.getElementById('projImg2');
const hudTooltip2 = document.getElementById('hudTooltip2');
const btnSwitchLang = document.getElementById('btnSwitchLang');
const lblLangMode = document.getElementById('lblLangMode');
const lblAudioIn = document.getElementById('lblAudioIn');
const lblAudioOut = document.getElementById('lblAudioOut');
const txtInputSpeech = document.getElementById('txtInputSpeech');
const txtTranslatedOutput = document.getElementById('txtTranslatedOutput');
const btnTriggerTranslate = document.getElementById('btnTriggerTranslate');
const translatorTelemetryMsg = document.getElementById('translatorTelemetryMsg');

const translationPresets = [
  {
    mode: 'EN ⇄ TA ✦',
    inLabel: '🎙️ AUDIO IN · EN',
    outLabel: '🔊 TTS OUT · TA',
    inText: '"Hello, how can I help?"',
    outText: '"வணக்கம், உதவலாமா?"',
    telemetry: 'Model: Whisper-Tiny (80 Mel) ➔ MarianMT (Tamil) ➔ VITS Vocoder | 114ms'
  },
  {
    mode: 'EN ⇄ HI ✦',
    inLabel: '🎙️ AUDIO IN · EN',
    outLabel: '🔊 TTS OUT · HI',
    inText: '"Where is my package?"',
    outText: '"मेरा पैकेज कहाँ है?"',
    telemetry: 'Model: Whisper-Tiny (80 Mel) ➔ MarianMT (Hindi) ➔ VITS Vocoder | 108ms'
  },
  {
    mode: 'EN ⇄ FR ✦',
    inLabel: '🎙️ AUDIO IN · EN',
    outLabel: '🔊 TTS OUT · FR',
    inText: '"Tracking shipment live"',
    outText: '"Suivi du colis en direct"',
    telemetry: 'Model: Whisper-Tiny (80 Mel) ➔ MarianMT (French) ➔ VITS Vocoder | 122ms'
  }
];

let currentPresetIdx = 0;

function animateVoiceTranslation(){
  if(!projImg2) return;
  const inBars = projImg2.querySelectorAll('#eqInputBars .eq-bar');
  const outBars = projImg2.querySelectorAll('#eqOutputBars .eq-bar');

  // Wave modulation on input
  inBars.forEach((bar, idx) => {
    setTimeout(() => {
      bar.setAttribute('height', (Math.random() * 55 + 35).toFixed(1));
      setTimeout(() => {
        bar.setAttribute('height', bar.dataset.origH);
      }, 350);
    }, idx * 35);
  });

  // Wave modulation on output after neural delay
  setTimeout(() => {
    outBars.forEach((bar, idx) => {
      setTimeout(() => {
        bar.setAttribute('height', (Math.random() * 60 + 35).toFixed(1));
        setTimeout(() => {
          bar.setAttribute('height', bar.dataset.origH);
        }, 400);
      }, idx * 35);
    });
  }, 200);
}

if(projImg2){
  const svg2 = projImg2.querySelector('svg');
  const eqBars = projImg2.querySelectorAll('.eq-bar');

  projImg2.addEventListener('mousemove', (e) => {
    if(reduceMotion || !svg2) return;
    const rect = svg2.getBoundingClientRect();
    const cursorSvgX = ((e.clientX - rect.left) / rect.width) * 460;

    eqBars.forEach(bar => {
      const barX = parseFloat(bar.getAttribute('x')) || 0;
      const origH = parseFloat(bar.dataset.origH) || 30;
      const origY = parseFloat(bar.dataset.origY) || 70;
      const dist = Math.abs(cursorSvgX - barX);

      if(dist < 65){
        const boost = (1 - dist / 65) * 36;
        const newH = Math.min(105, origH + boost);
        const newY = origY - boost / 2;
        bar.setAttribute('height', newH.toFixed(1));
        bar.setAttribute('y', newY.toFixed(1));
      } else {
        bar.setAttribute('height', origH);
        bar.setAttribute('y', origY);
      }
    });
  });

  projImg2.addEventListener('mouseleave', () => {
    eqBars.forEach(bar => {
      const origH = bar.dataset.origH;
      const origY = bar.dataset.origY;
      if(origH && origY){
        bar.setAttribute('height', origH);
        bar.setAttribute('y', origY);
      }
    });
    if(hudTooltip2) hudTooltip2.style.display = 'none';
  });

  projImg2.querySelectorAll('.interactive-node').forEach(node => {
    node.addEventListener('mouseenter', () => {
      const title = node.dataset.title || '';
      const info = node.dataset.info || '';
      if(hudTooltip2 && (title || info)){
        hudTooltip2.innerHTML = `<b>${title}</b> <span style="opacity:0.85; margin-left:6px;">${info}</span>`;
        hudTooltip2.style.display = 'block';
      }
      if(translatorTelemetryMsg && info){
        translatorTelemetryMsg.textContent = `${title}: ${info}`;
      }
    });
    node.addEventListener('mouseleave', () => {
      if(hudTooltip2) hudTooltip2.style.display = 'none';
      if(translatorTelemetryMsg){
        const current = translationPresets[currentPresetIdx];
        translatorTelemetryMsg.textContent = current ? current.telemetry : 'Pipeline: Whisper AI (80 Mel) ➔ HuggingFace Transformer ➔ Offline TTS · 0ms API Call';
      }
    });
  });

  if(btnSwitchLang){
    btnSwitchLang.addEventListener('click', (e) => {
      e.stopPropagation();
      currentPresetIdx = (currentPresetIdx + 1) % translationPresets.length;
      const p = translationPresets[currentPresetIdx];
      if(lblLangMode) lblLangMode.textContent = p.mode;
      if(lblAudioIn) lblAudioIn.textContent = p.inLabel;
      if(lblAudioOut) lblAudioOut.textContent = p.outLabel;
      if(txtInputSpeech) txtInputSpeech.textContent = p.inText;
      if(txtTranslatedOutput) txtTranslatedOutput.textContent = p.outText;
      if(translatorTelemetryMsg) translatorTelemetryMsg.textContent = p.telemetry;
      animateVoiceTranslation();
    });
  }

  if(btnTriggerTranslate){
    btnTriggerTranslate.addEventListener('click', (e) => {
      e.stopPropagation();
      animateVoiceTranslation();
    });
  }
}

/* ---------- CONTACT FORM HANDLER ---------- */
const contactForm = document.getElementById('contactForm');
if(contactForm){
  contactForm.addEventListener('submit', () => {
    const name = document.getElementById('fname')?.value || 'there';
    const email = document.getElementById('femail')?.value || '';
    const msg = document.getElementById('fmsg')?.value || '';
    const btn = document.getElementById('sendBtn');
    const body = encodeURIComponent(`${msg}\n\n— ${name} (${email})`);
    window.location.href = `mailto:theerthanavenkatachalam8125@gmail.com?subject=Portfolio contact from ${encodeURIComponent(name)}&body=${body}`;
    if(btn){
      btn.textContent = 'opening mail client…';
      setTimeout(() => { btn.textContent = 'send message →'; }, 2200);
    }
  });
}

/* ---------- BACKGROUND PARTICLE & MATRIX CANVAS ---------- */
const canvas = document.getElementById('bg-canvas');
const ctx = canvas ? canvas.getContext('2d') : null;
let particles = [];
let matrixMode = false;
let matrixTimer = null;
let matrixDrops = [];

function resizeCanvas(){
  if(!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  initMatrixDrops();
}

function updateCanvasColors(){
  // colors dynamically adapt to light or dark mode
}

function initParticles(){
  if(!canvas) return;
  const count = window.innerWidth < 768 ? 32 : 60;
  particles = Array.from({length:count}, () => ({
    x: Math.random()*canvas.width,
    y: Math.random()*canvas.height,
    vx: (Math.random()-0.5)*0.22,
    vy: (Math.random()-0.5)*0.22,
    r: Math.random()*1.6 + 0.6
  }));
}

function initMatrixDrops(){
  if(!canvas) return;
  const columns = Math.floor(canvas.width / 18);
  matrixDrops = Array.from({length:columns}, () => Math.random() * -50);
}

function triggerMatrixEffect(){
  matrixMode = true;
  initMatrixDrops();
  clearTimeout(matrixTimer);
  matrixTimer = setTimeout(() => {
    matrixMode = false;
  }, 5000);
}

const matrixChars = '0123456789ABCDEFJAVA_SPRING_REACT_POSTGRES_THEERTHANA';

function drawParticles(){
  if(!ctx || !canvas) return;

  const isLight = document.body.classList.contains('light-theme');

  if(matrixMode){
    ctx.fillStyle = isLight ? 'rgba(245, 247, 251, 0.22)' : 'rgba(5, 7, 12, 0.22)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#3ddc97';
    ctx.font = '13px monospace';

    for(let i = 0; i < matrixDrops.length; i++){
      const text = matrixChars[Math.floor(Math.random() * matrixChars.length)];
      ctx.fillText(text, i * 18, matrixDrops[i] * 18);
      if(matrixDrops[i] * 18 > canvas.height && Math.random() > 0.975){
        matrixDrops[i] = 0;
      }
      matrixDrops[i]++;
    }
  } else {
    ctx.clearRect(0,0,canvas.width,canvas.height);

    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if(p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if(p.y < 0 || p.y > canvas.height) p.vy *= -1;
    });

    const maxDist = 130;
    for(let i = 0; i < particles.length; i++){
      for(let j = i + 1; j < particles.length; j++){
        const a = particles[i], b = particles[j];
        const d = Math.hypot(a.x-b.x, a.y-b.y);
        if(d < maxDist){
          const lineAlpha = (isLight ? 0.10 : 0.14) * (1 - d/maxDist);
          ctx.strokeStyle = isLight ? `rgba(50,103,227,${lineAlpha})` : `rgba(91,140,255,${lineAlpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
        }
      }
    }

    const darkColors = ['91,140,255','72,224,224','162,115,255'];
    const lightColors = ['50,103,227','7,145,153','120,71,235'];
    const activePalette = isLight ? lightColors : darkColors;

    particles.forEach((p, idx) => {
      ctx.fillStyle = `rgba(${activePalette[idx % activePalette.length]}, ${isLight ? 0.6 : 0.55})`;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
    });
  }

  if(!reduceMotion) requestAnimationFrame(drawParticles);
}

if(canvas){
  resizeCanvas(); initParticles();
  window.addEventListener('resize', () => { resizeCanvas(); initParticles(); });
  if(!reduceMotion){
    drawParticles();
  } else {
    drawParticles();
  }
}

