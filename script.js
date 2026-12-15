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
    if (nextLabel) nextLabel.textContent = last ? 'run it back' : 'go on';
    if (nextBtn) nextBtn.setAttribute('aria-label', last ? 'run it back from the top, sweetheart' : 'next slide, sweetheart');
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
        ? 'click anywhere to run it back, or use the arrow keys, kiddo.'
        : 'click anywhere or use the arrow keys, sweetheart.';
    }
  }

  function announce() {
    if (!announcer) return;
    announcer.textContent = `okay, scene ${index + 1} of ${total}: ${sceneTitle(scenes[index])}`;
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
   Background music: "Earned It (Fifty Shades of Grey)" by The Weeknd
   Plays Apple's official 30-second preview, resolved through the public
   iTunes Search API, so no copyrighted audio file is stored in the repo.
   To use your own licensed copy instead, point audio.src at a local file
   under assets/music/ (for example assets/music/earned-it.mp3).
   -------------------------------------------------------------------------- */

function initMusic() {
  const button = document.getElementById('music-toggle');
  const label = document.getElementById('music-label');
  const audio = document.getElementById('story-music');
  if (!button || !audio) return;

  const SEARCH_URL =
    'https://itunes.apple.com/search?term=earned+it+fifty+shades+of+grey+the+weeknd&entity=song&limit=10&country=US';
  const TRACK_FALLBACK_URL =
    'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/04/13/7a/04137aba-99fa-6331-81d5-d69097ab97be/mzaf_3869073502048666760.plus.aac.p.m4a';
  const TARGET_VOLUME = 0.55;
  const FADE_MS = 900;

  let sourcePromise = null;
  let fadeFrame = 0;
  let labelResetTimer = 0;
  let playing = false;

  audio.loop = true;
  audio.preload = 'auto';

  function pickPreview(results) {
    if (!Array.isArray(results) || results.length === 0) return null;
    const weekndTracks = results.filter(
      (track) =>
        typeof track.previewUrl === 'string' &&
        /the weeknd/i.test(track.artistName || '') &&
        /earned it/i.test(track.trackName || ''),
    );
    if (weekndTracks.length === 0) return null;
    const soundtrack = weekndTracks.find((track) =>
      /fifty shades of grey \(original motion picture soundtrack\)/i.test(track.collectionName || ''),
    );
    const fiftyShades = weekndTracks.find((track) =>
      /fifty shades/i.test(`${track.trackName} ${track.collectionName}`),
    );
    return (soundtrack || fiftyShades || weekndTracks[0]).previewUrl;
  }

  function resolveTrackUrl() {
    if (!sourcePromise) {
      sourcePromise = fetch(SEARCH_URL)
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => pickPreview(data?.results) || TRACK_FALLBACK_URL)
        .catch(() => TRACK_FALLBACK_URL);
    }
    return sourcePromise;
  }

  function applyVolume(value) {
    audio.volume = Math.max(0, Math.min(1, value));
  }

  function fadeTo(target, duration, onDone) {
    window.cancelAnimationFrame(fadeFrame);
    if (prefersReducedMotion() || duration <= 0) {
      applyVolume(target);
      if (onDone) onDone();
      return;
    }
    const start = audio.volume;
    const started = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - started) / duration);
      applyVolume(start + (target - start) * progress);
      if (progress < 1) {
        fadeFrame = window.requestAnimationFrame(step);
      } else if (onDone) {
        onDone();
      }
    };
    fadeFrame = window.requestAnimationFrame(step);
  }

  function setButtonState(isPlaying) {
    button.setAttribute('aria-pressed', String(isPlaying));
    if (label) label.textContent = isPlaying ? 'pause the song' : 'play the song';
  }

  function showUnavailable() {
    if (label) label.textContent = 'music is stuck';
    window.clearTimeout(labelResetTimer);
    labelResetTimer = window.setTimeout(() => {
      if (!playing) setButtonState(false);
    }, 2200);
  }

  async function startPlayback() {
    const url = await resolveTrackUrl();
    if (audio.src !== url) audio.src = url;
    applyVolume(0);
    try {
      await audio.play();
    } catch {
      return false;
    }
    playing = true;
    setButtonState(true);
    fadeTo(TARGET_VOLUME, FADE_MS);
    return true;
  }

  function stopPlayback() {
    playing = false;
    setButtonState(false);
    fadeTo(0, 500, () => {
      if (!playing) audio.pause();
    });
  }

  audio.addEventListener('error', () => {
    if (!playing) return;
    playing = false;
    setButtonState(false);
    showUnavailable();
  });

  // Warm the preview URL lookup so the first tap starts quickly.
  resolveTrackUrl();

  button.addEventListener('click', async () => {
    window.clearTimeout(labelResetTimer);
    if (playing) {
      stopPlayback();
      return;
    }
    if (button.dataset.busy === 'true') return;
    button.dataset.busy = 'true';
    const started = await startPlayback();
    button.dataset.busy = 'false';
    if (!started) showUnavailable();
  });
}

initMusic();
