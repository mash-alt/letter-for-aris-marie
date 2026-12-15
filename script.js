const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const prefersReducedMotion = () => reduceMotionQuery.matches;

/* --------------------------------------------------------------------------
   Slideshow
   Click anywhere in the stage, the Next / Back buttons, progress segments,
   and keyboard arrows all move between scenes.
   -------------------------------------------------------------------------- */

function initSlideshow() {
  const slideshow = document.getElementById('slideshow');
  const scenes = Array.from(document.querySelectorAll('.scene'));
  const steps = Array.from(document.querySelectorAll('.progress__step'));
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const nextLabel = document.getElementById('next-label');
  const currentCounter = document.getElementById('scene-current');
  const totalCounter = document.getElementById('scene-total');
  const announcer = document.getElementById('scene-announcer');
  const controlsHint = document.getElementById('controls-hint');
  const brandHome = document.getElementById('brand-home');

  if (!slideshow || scenes.length === 0) return;

  const total = scenes.length;
  let index = 0;

  if (totalCounter) totalCounter.textContent = String(total);

  function sceneTitle(scene) {
    const heading = scene.querySelector('h1, h2');
    return heading ? heading.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  function updateUI() {
    const last = index === total - 1;
    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextLabel) nextLabel.textContent = last ? 'Read again' : 'Next';
    if (nextBtn) nextBtn.setAttribute('aria-label', last ? 'Read again from the first scene' : 'Next scene');
    if (currentCounter) currentCounter.textContent = String(index + 1);

    steps.forEach((step, i) => {
      const active = i === index;
      step.classList.toggle('is-active', active);
      step.classList.toggle('is-complete', i < index);
      if (active) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });

    if (controlsHint) {
      controlsHint.textContent = last
        ? 'Click anywhere to read it again, or use the arrow keys.'
        : 'Click anywhere or use the arrow keys to move through the letter.';
    }
  }

  function announce() {
    if (!announcer) return;
    announcer.textContent = `Scene ${index + 1} of ${total}: ${sceneTitle(scenes[index])}`;
  }

  function applySceneState(focusHeading) {
    scenes.forEach((scene, i) => {
      const active = i === index;
      scene.classList.toggle('is-active', active);
      if (active) {
        scene.removeAttribute('inert');
        scene.removeAttribute('aria-hidden');
        scene.scrollTop = 0;
      } else {
        scene.setAttribute('inert', '');
        scene.setAttribute('aria-hidden', 'true');
      }
    });

    updateUI();
    announce();

    if (focusHeading) {
      const targetScene = scenes[index];
      const heading = targetScene.querySelector('h1, h2');
      if (heading) {
        heading.focus({ preventScroll: true });
        window.requestAnimationFrame(() => {
          if (scenes[index] === targetScene) heading.focus({ preventScroll: true });
        });
        window.setTimeout(() => {
          if (scenes[index] === targetScene && document.activeElement !== heading) {
            heading.focus({ preventScroll: true });
          }
        }, 80);
      }
    }
  }

  function goTo(target, options = {}) {
    if (target === index) return;
    const bounded = ((target % total) + total) % total;
    if (bounded === index) return;
    const direction = options.direction ?? (bounded > index ? 'next' : 'prev');
    slideshow.dataset.direction = direction;
    index = bounded;
    applySceneState(options.focus !== false);
  }

  function next() {
    goTo(index + 1, { direction: 'next' });
  }

  function previous() {
    if (index === 0) return;
    goTo(index - 1, { direction: 'prev' });
  }

  applySceneState(false);

  // Click or tap anywhere in the stage to advance. Interactive children and
  // active text selections are left alone.
  slideshow.addEventListener('click', (event) => {
    const target = event.target;
    if (target instanceof Element && target.closest('a, button, input, select, textarea, [role="button"]')) return;
    const selection = window.getSelection();
    if (selection && selection.toString().trim()) return;
    next();
  });

  if (prevBtn) prevBtn.addEventListener('click', previous);
  if (nextBtn) nextBtn.addEventListener('click', next);
  if (brandHome) {
    brandHome.addEventListener('click', () => {
      goTo(0, { direction: 'prev' });
    });
  }

  steps.forEach((step, i) => {
    step.addEventListener('click', () => {
      const target = Number(step.dataset.goto ?? i);
      if (Number.isFinite(target)) goTo(target);
    });
  });

  window.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;

    const target = event.target;
    const interactive =
      target instanceof Element &&
      Boolean(target.closest('a, button, input, select, textarea, [role="button"], [contenteditable="true"]'));
    const key = event.key;

    // Let native buttons and links handle Enter and Space themselves.
    if (interactive && (key === ' ' || key === 'Enter')) return;

    if (key === 'ArrowRight' || key === 'ArrowDown' || key === 'PageDown' || key === ' ' || key === 'Enter') {
      event.preventDefault();
      next();
    } else if (key === 'ArrowLeft' || key === 'ArrowUp' || key === 'PageUp') {
      event.preventDefault();
      previous();
    } else if (key === 'Home') {
      event.preventDefault();
      goTo(0, { direction: 'prev' });
    } else if (key === 'End') {
      event.preventDefault();
      goTo(total - 1, { direction: 'next' });
    }
  });
}

initSlideshow();

/* --------------------------------------------------------------------------
   Floating particles
   Soft bokeh specks drifting upward; disabled for reduced motion and while
   the tab is hidden.
   -------------------------------------------------------------------------- */

function initParticles() {
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  function tokenToRgb(tokenName) {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(tokenName).trim();
    const hex = raw.replace('#', '');
    if (!/^[0-9a-f]{6}$/i.test(hex)) return null;
    return `${parseInt(hex.slice(0, 2), 16)}, ${parseInt(hex.slice(2, 4), 16)}, ${parseInt(hex.slice(4, 6), 16)}`;
  }

  const palette = ['--rose', '--gold', '--blush', '--surface'].map(tokenToRgb).filter(Boolean);
  if (palette.length === 0) return;

  const spriteSize = 64;
  const sprites = palette.map((rgb) => {
    const sprite = document.createElement('canvas');
    sprite.width = spriteSize;
    sprite.height = spriteSize;
    const spriteCtx = sprite.getContext('2d');
    if (!spriteCtx) return sprite;
    const gradient = spriteCtx.createRadialGradient(
      spriteSize / 2,
      spriteSize / 2,
      0,
      spriteSize / 2,
      spriteSize / 2,
      spriteSize / 2,
    );
    gradient.addColorStop(0, `rgba(${rgb}, 0.9)`);
    gradient.addColorStop(0.35, `rgba(${rgb}, 0.32)`);
    gradient.addColorStop(1, `rgba(${rgb}, 0)`);
    spriteCtx.fillStyle = gradient;
    spriteCtx.fillRect(0, 0, spriteSize, spriteSize);
    return sprite;
  });

  let width = 0;
  let height = 0;
  let particles = [];
  let rafId = 0;
  let lastTime = 0;
  let running = false;

  function makeParticle(initial) {
    const radius = 5 + Math.random() * 11;
    return {
      x: Math.random() * width,
      y: initial ? Math.random() * height : height + radius * 2,
      radius,
      vy: -(4 + Math.random() * 10),
      vx: (Math.random() - 0.5) * 5,
      wobble: 0.4 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.18 + Math.random() * 0.32,
      sprite: sprites[Math.floor(Math.random() * sprites.length)],
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const targetCount = Math.max(14, Math.min(34, Math.round((width * height) / 42000)));
    if (particles.length !== targetCount) {
      particles = Array.from({ length: targetCount }, () => makeParticle(true));
    }
  }

  function render(now) {
    if (!running) return;
    if (!lastTime) lastTime = now;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const time = now / 1000;

    ctx.clearRect(0, 0, width, height);
    for (const particle of particles) {
      particle.y += particle.vy * dt;
      particle.x += (particle.vx + Math.sin(time * particle.wobble + particle.phase) * 6) * dt;

      if (particle.y < -particle.radius * 2.5) {
        particle.y = height + particle.radius * 2;
        particle.x = Math.random() * width;
      }
      if (particle.x < -particle.radius * 2) particle.x = width + particle.radius * 2;
      if (particle.x > width + particle.radius * 2) particle.x = -particle.radius * 2;

      const shimmer = 0.75 + 0.25 * Math.sin(time * 0.6 + particle.phase);
      ctx.globalAlpha = particle.alpha * shimmer;
      ctx.drawImage(
        particle.sprite,
        particle.x - particle.radius,
        particle.y - particle.radius,
        particle.radius * 2,
        particle.radius * 2,
      );
    }
    ctx.globalAlpha = 1;
    rafId = window.requestAnimationFrame(render);
  }

  function start() {
    if (running || prefersReducedMotion()) return;
    running = true;
    lastTime = 0;
    rafId = window.requestAnimationFrame(render);
  }

  function stop() {
    running = false;
    window.cancelAnimationFrame(rafId);
    ctx.clearRect(0, 0, width, height);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });
  reduceMotionQuery.addEventListener('change', () => {
    if (prefersReducedMotion()) stop();
    else start();
  });
  start();
}

initParticles();

/* --------------------------------------------------------------------------
   Ambient background music
   A small generative piece built from Web Audio, so the page needs no audio
   file. Swap this for an <audio> element if you prefer a recorded track.
   -------------------------------------------------------------------------- */

function initMusic() {
  const button = document.getElementById('music-toggle');
  const label = document.getElementById('music-label');
  if (!button) return;

  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

  let ctx = null;
  let master = null;
  let delay = null;
  let padNodes = [];
  let padCleanupTimer = 0;
  let noteTimer = 0;
  let labelResetTimer = 0;
  let playing = false;
  let noteIndex = 2;

  function buildGraph() {
    if (!AudioCtor) return;
    ctx = new AudioCtor();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.36;
    const delayTone = ctx.createBiquadFilter();
    delayTone.type = 'lowpass';
    delayTone.frequency.value = 1600;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.24;
    delay.connect(delayTone);
    delayTone.connect(master);
    delayTone.connect(feedback);
    feedback.connect(delay);
  }

  function startPad() {
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    filter.Q.value = 0.4;
    const padGain = ctx.createGain();
    padGain.gain.value = 0.16;
    filter.connect(padGain);
    padGain.connect(master);

    const chord = [
      { freq: 130.81, type: 'sine', gain: 0.34, detune: -4, lfo: 0.05, depth: 0.1 },
      { freq: 196.0, type: 'triangle', gain: 0.18, detune: 5, lfo: 0.063, depth: 0.06 },
      { freq: 329.63, type: 'triangle', gain: 0.14, detune: -6, lfo: 0.078, depth: 0.05 },
    ];
    const nodes = [];
    for (const voice of chord) {
      const osc = ctx.createOscillator();
      osc.type = voice.type;
      osc.frequency.value = voice.freq;
      osc.detune.value = voice.detune;
      const gain = ctx.createGain();
      gain.gain.value = voice.gain;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = voice.lfo;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = voice.depth;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      lfo.start(now);
      nodes.push(osc, lfo);
    }
    padNodes = nodes;
  }

  function stopPad() {
    const nodes = padNodes;
    padNodes = [];
    window.clearTimeout(padCleanupTimer);
    padCleanupTimer = window.setTimeout(() => {
      for (const node of nodes) {
        try {
          node.stop();
        } catch {
          // already stopped
        }
      }
    }, 1500);
  }

  function playNote() {
    if (!ctx || !playing) return;
    const now = ctx.currentTime;
    const direction = Math.random() < 0.5 ? -1 : 1;
    const step = Math.random() < 0.62 ? 1 : 2;
    noteIndex = Math.min(SCALE.length - 1, Math.max(0, noteIndex + direction * step));
    const freq = SCALE[noteIndex];

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const shimmer = ctx.createOscillator();
    shimmer.type = 'triangle';
    shimmer.frequency.value = freq * 2;
    const shimmerGain = ctx.createGain();
    shimmerGain.gain.value = 0.1;
    const gain = ctx.createGain();
    const peak = 0.08 + Math.random() * 0.06;
    const ring = 2.4 + Math.random() * 0.9;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + ring);

    osc.connect(gain);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(gain);
    gain.connect(master);
    gain.connect(delay);

    const end = now + ring + 0.2;
    osc.start(now);
    shimmer.start(now);
    osc.stop(end);
    shimmer.stop(end);
  }

  function scheduleNotes(wait = 300) {
    window.clearTimeout(noteTimer);
    noteTimer = window.setTimeout(() => {
      if (!playing) return;
      playNote();
      const rest = Math.random() < 0.2 ? 1400 : 0;
      scheduleNotes(1000 + Math.random() * 1500 + rest);
    }, wait);
  }

  async function start() {
    if (!AudioCtor) return false;
    if (!ctx) buildGraph();
    if (!ctx || !master) return false;
    try {
      await ctx.resume();
    } catch {
      return false;
    }
    playing = true;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
    master.gain.exponentialRampToValueAtTime(0.5, now + 2.4);
    startPad();
    scheduleNotes(400);
    return true;
  }

  function stop() {
    playing = false;
    window.clearTimeout(noteTimer);
    noteTimer = 0;
    stopPad();
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
  }

  function setButtonState(isPlaying) {
    button.setAttribute('aria-pressed', String(isPlaying));
    if (label) label.textContent = isPlaying ? 'Pause music' : 'Play music';
  }

  button.addEventListener('click', async () => {
    window.clearTimeout(labelResetTimer);
    if (playing) {
      stop();
      setButtonState(false);
      return;
    }
    if (button.dataset.busy === 'true') return;
    button.dataset.busy = 'true';
    const started = await start();
    button.dataset.busy = 'false';
    if (started) {
      setButtonState(true);
    } else {
      if (label) label.textContent = 'Music unavailable';
      labelResetTimer = window.setTimeout(() => {
        if (!playing) setButtonState(false);
      }, 2200);
    }
  });
}

initMusic();
