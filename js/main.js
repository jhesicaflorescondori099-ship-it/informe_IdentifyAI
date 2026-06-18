/* ════════════════════════════════════════════
   IDENTIFY AI — main.js
   Universidad Privada "Franz Tamayo" · 2026
════════════════════════════════════════════ */

/* ══════════════════════════════════════════
   DEMO CARD ANIMATION
   Cicla entre 3 mensajes de ejemplo mostrando
   el análisis en tiempo real del semáforo.
══════════════════════════════════════════ */
const demos = [
  {
    msg: '"Hola hijo, es tu tío Carlos. Cambié de número. Necesito que me transfieras 500 Bs urgente, te lo devuelvo mañana sin falta 🙏"',
    risk: 'high',
    label: 'RIESGO ALTO',
    pct: 92,
    tags: ['⚠ Urgencia', '⚠ Cambio de número', '⚠ Solicitud económica', '⚠ Confianza familiar'],
    conf: '94.7%'
  },
  {
    msg: '"Ganaste un premio de ENTEL! Haz click aquí para reclamar: bit.ly/xA9k2 - Solo tienes 10 minutos ⏰"',
    risk: 'high',
    label: 'RIESGO ALTO',
    pct: 97,
    tags: ['⚠ Premio falso', '⚠ URL sospechosa', '⚠ Urgencia extrema'],
    conf: '97.1%'
  },
  {
    msg: '"Hola amor, ¿cómo estás? Ya llegué bien al trabajo. ¿Paso a buscarte a las 6? 😊"',
    risk: 'low',
    label: 'RIESGO BAJO',
    pct: 6,
    tags: [],
    conf: '99.2%'
  }
];

let demoIdx = 0;

/**
 * Ejecuta la animación de análisis en la demo card.
 * 1. Resetea todos los elementos visuales.
 * 2. Muestra el mensaje después de un breve delay (simula scan).
 * 3. Anima la barra de riesgo, el semáforo y los tags de detección.
 */
function runDemo() {
  const d = demos[demoIdx % demos.length];
  demoIdx++;

  // 1. RESET
  const msgEl    = document.getElementById('demoMsg');
  const labelEl  = document.getElementById('riskLabel');
  const barEl    = document.getElementById('riskBar');
  const confEl   = document.getElementById('demoConf');
  const tagEls   = document.querySelectorAll('.tag');

  msgEl.textContent          = 'Analizando...';
  labelEl.textContent        = 'ANALIZANDO...';
  labelEl.className          = 'risk-label';
  barEl.style.width          = '0';
  barEl.style.background     = '';

  document.getElementById('semRed').classList.remove('active');
  document.getElementById('semYellow').classList.remove('active');
  document.getElementById('semGreen').classList.remove('active');
  tagEls.forEach(t => t.classList.remove('visible'));

  // 2. MOSTRAR MENSAJE (simula tiempo de captura NLP)
  setTimeout(() => {
    msgEl.textContent = d.msg;
  }, 600);

  // 3. MOSTRAR RESULTADO DEL MODELO
  setTimeout(() => {
    // Barra de riesgo con color según nivel
    barEl.style.width = d.pct + '%';
    if (d.risk === 'high') {
      barEl.style.background = 'linear-gradient(90deg, #ff3b5c, #ff6b8a)';
      document.getElementById('semRed').classList.add('active');
    } else if (d.risk === 'medium') {
      barEl.style.background = 'linear-gradient(90deg, #ffcc00, #ffe066)';
      document.getElementById('semYellow').classList.add('active');
    } else {
      barEl.style.background = 'linear-gradient(90deg, #00ff88, #66ffb3)';
      document.getElementById('semGreen').classList.add('active');
    }

    // Label de riesgo
    labelEl.textContent = d.label;
    labelEl.className   = 'risk-label ' + (d.risk === 'high' ? 'high' : d.risk === 'medium' ? 'medium' : 'low');

    // Confianza del modelo
    confEl.innerHTML = 'Confianza del modelo: <span>' + d.conf + '</span> · BERT fine-tuned';

    // Tags de detección (aparecen uno a uno)
    tagEls.forEach((el, i) => {
      el.textContent   = d.tags[i] || '';
      el.style.display = d.tags[i] ? '' : 'none';
    });
    d.tags.forEach((_, i) => {
      setTimeout(() => {
        if (tagEls[i]) tagEls[i].classList.add('visible');
      }, i * 150);
    });
  }, 2200);
}

// Arrancar demo y repetir cada 7s
runDemo();
setInterval(runDemo, 7000);


/* ══════════════════════════════════════════
   COUNTER ANIMATION
   Anima los números en la sección de stats
   usando easing cúbico.
══════════════════════════════════════════ */
function animateCounters() {
  document.querySelectorAll('.stat-num').forEach(el => {
    const target  = parseFloat(el.dataset.target);
    const suffix  = el.dataset.suffix !== undefined ? el.dataset.suffix : '';
    const isFloat = target % 1 !== 0;
    let   start   = null;
    const duration = 1800;

    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      // Ease-out cubic
      const eased  = 1 - Math.pow(1 - progress, 3);
      const current = eased * target;
      el.textContent = (isFloat ? current.toFixed(1) : Math.floor(current)) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

// Disparar contadores solo cuando la sección es visible
const statsObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      animateCounters();
      statsObs.disconnect();
    }
  });
}, { threshold: 0.5 });

const statsEl = document.getElementById('stats');
if (statsEl) statsObs.observe(statsEl);


/* ══════════════════════════════════════════
   MODEL BARS ANIMATION
   Anima las barras de comparación de modelos
   cuando entran en el viewport.
══════════════════════════════════════════ */
const barsObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      document.querySelectorAll('.model-fill').forEach(el => {
        el.style.width = el.dataset.w + '%';
      });
      barsObs.disconnect();
    }
  });
}, { threshold: 0.4 });

const modelBarsEl = document.getElementById('modelBars');
if (modelBarsEl) barsObs.observe(modelBarsEl);


/* ══════════════════════════════════════════
   SCHEDULE / CRONOGRAMA
   Construye las filas del cronograma a partir
   de los datos de actividades y semanas.
══════════════════════════════════════════ */
const schedData = [
  { name: 'Planificación y definición',   weeks: [1, 2] },
  { name: 'Análisis de requerimientos',   weeks: [3, 4] },
  { name: 'Diseño UML y arquitectura',    weeks: [5, 6, 7] },
  { name: 'Diseño de Base de Datos',      weeks: [6, 7] },
  { name: 'Desarrollo Backend',           weeks: [7, 8, 9, 10] },
  { name: 'Desarrollo Frontend',          weeks: [9, 10, 11, 12] },
  { name: 'Integración IA y NLP',         weeks: [11, 12, 13] },
  { name: 'Pruebas del sistema',          weeks: [13, 14] },
  { name: 'Documentación final',          weeks: [14, 15] },
  { name: 'Presentación y defensa',       weeks: [16] },
];

/**
 * Construye el cronograma visual (bloques de semanas) o tabla (modal).
 * @param {string}  containerId - ID del elemento contenedor
 * @param {boolean} isTable     - Si true, genera filas <tr>; si false, divs con bloques visuales
 */
function buildSched(containerId, isTable) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (isTable) {
    schedData.forEach(row => {
      const tr = document.createElement('tr');
      const weekLabels = row.weeks.map(w => 'S' + w).join(', ');
      tr.innerHTML = `
        <td>${row.name}</td>
        <td style="font-family:'Space Mono',monospace; color:var(--cyan); font-size:0.8rem">${weekLabels}</td>
      `;
      container.appendChild(tr);
    });
  } else {
    schedData.forEach(row => {
      const div    = document.createElement('div');
      div.className = 'tl-row';
      const blocks  = Array.from({ length: 16 }, (_, i) => {
        const filled = row.weeks.includes(i + 1) ? 'filled' : '';
        return `<div class="tl-block ${filled}"></div>`;
      }).join('');
      div.innerHTML = `
        <span class="tl-act">${row.name}</span>
        <div class="tl-blocks">${blocks}</div>
      `;
      container.appendChild(div);
    });
  }
}

buildSched('schedGrid',  false); // Sección principal (bloques visuales)
buildSched('schedTable', true);  // Modal (tabla)


/* ══════════════════════════════════════════
   MODAL — INFORME COMPLETO
══════════════════════════════════════════ */

/** Abre el modal y bloquea el scroll del body */
function openModal() {
  document.getElementById('modal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

/** Cierra el modal y restaura el scroll */
function closeModal() {
  document.getElementById('modal').classList.remove('open');
  document.body.style.overflow = '';
}

/**
 * Muestra la sección seleccionada del informe en el modal.
 * @param {string}      id  - ID de la sección (sin prefijo "sec-")
 * @param {HTMLElement} btn - Botón que disparó el evento (para marcar como activo)
 */
function showSection(id, btn) {
  // Ocultar todas las secciones y desactivar todos los botones
  document.querySelectorAll('.modal-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.modal-nav-btn').forEach(b => b.classList.remove('active'));

  // Mostrar la sección objetivo
  const target = document.getElementById('sec-' + id);
  if (target) target.classList.add('active');

  // Marcar el botón como activo
  if (btn) btn.classList.add('active');

  // Scroll al top del modal
  document.getElementById('modal').scrollTop = 0;
}

// Cerrar modal al hacer clic fuera del contenido
document.getElementById('modal').addEventListener('click', (e) => {
  if (e.target === document.getElementById('modal')) closeModal();
});

// Cerrar modal con tecla Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// Exponer funciones al scope global (necesario para los onclick del HTML)
window.openModal    = openModal;
window.closeModal   = closeModal;
window.showSection  = showSection;
