// Configuration
const TOTAL_FRAMES = 300;
const FRAME_PATH = (index) => `frames/ezgif-frame-${String(index).padStart(3, '0')}.jpg`;

// Canvas & Context
const canvas = document.getElementById('animation-canvas');
const ctx = canvas.getContext('2d', { alpha: false });

// Preloader elements
const loader = document.getElementById('loader');
const loaderBar = document.getElementById('loader-bar');
const loaderText = document.getElementById('loader-text');

// State variables
const images = [];
let loadedCount = 0;
let isLoaded = false;
let currentProgress = 0;
let targetProgress = 0;
let lastDrawnIndex = -1;

// Initialize Lenis for smooth momentum scrolling
let lenis = null;
if (typeof Lenis !== 'undefined') {
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    smoothTouch: true,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
}

// Adjust canvas resolution and DPI
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  // Force re-render of current frame
  if (isLoaded) {
    drawFrame(lastDrawnIndex >= 0 ? lastDrawnIndex : 0);
  }
}

// Draw a specific frame onto the canvas (aspect-ratio contain & centered)
function drawFrame(index) {
  const img = images[index];
  if (!img || !img.complete || img.naturalWidth === 0) return;

  const cw = canvas.width;
  const ch = canvas.height;
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;

  // Fit image to canvas preserving aspect ratio (contain with slight upscale for immersive feel)
  const scale = Math.max(cw / iw, ch / ih);
  const nw = iw * scale;
  const nh = ih * scale;
  const nx = (cw - nw) / 2;
  const ny = (ch - nh) / 2;

  // Clear background with dark studio tone
  ctx.fillStyle = '#0e0f12';
  ctx.fillRect(0, 0, cw, ch);

  // Draw scaled image
  ctx.drawImage(img, 0, 0, iw, ih, nx, ny, nw, nh);
  lastDrawnIndex = index;
}

// Preload all 300 frame images
function preloadImages() {
  return new Promise((resolve) => {
    let completed = 0;
    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = FRAME_PATH(i);

      img.onload = img.onerror = () => {
        completed++;
        const percent = Math.floor((completed / TOTAL_FRAMES) * 100);
        if (loaderBar) loaderBar.style.width = `${percent}%`;
        if (loaderText) loaderText.textContent = `Loading Nirvanaa ${percent}%`;

        if (completed === TOTAL_FRAMES) {
          isLoaded = true;
          setTimeout(() => {
            if (loader) loader.classList.add('loaded');
            resolve();
          }, 250);
        }
      };

      images.push(img);
    }
  });
}

// Calculate target progress from scroll position
function updateScroll() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  if (scrollableHeight > 0) {
    targetProgress = Math.min(1, Math.max(0, window.scrollY / scrollableHeight));
  } else {
    targetProgress = 0;
  }
}

// Animation loop with smooth linear interpolation (lerp)
function animate() {
  updateScroll();

  // Smooth lerp towards target scroll position
  currentProgress += (targetProgress - currentProgress) * 0.12;

  if (isLoaded && images.length === TOTAL_FRAMES) {
    const frameIndex = Math.min(
      TOTAL_FRAMES - 1,
      Math.max(0, Math.round(currentProgress * (TOTAL_FRAMES - 1)))
    );

    if (frameIndex !== lastDrawnIndex) {
      drawFrame(frameIndex);
    }
  }

  requestAnimationFrame(animate);
}

// Smooth anchor scrolling
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      if (lenis) {
        lenis.scrollTo(target, { offset: -80 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });
});

// Language switch interaction
document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.lang-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// Event Listeners
window.addEventListener('resize', resizeCanvas);
window.addEventListener('scroll', updateScroll, { passive: true });

// Initialization
async function init() {
  resizeCanvas();
  await preloadImages();
  drawFrame(0);
  requestAnimationFrame(animate);
}

// Start
init();

