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

// Language / Mode switch interaction
document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.lang-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

/* ==========================================================================
   Interactive Experience & Multi-Step Booking Flow Logic
   ========================================================================== */
const bookingModal = document.getElementById('booking-modal');
const modalCloseBtn = document.getElementById('modal-close-btn');
const modalProductImg = document.getElementById('modal-product-img');
const colorwayNameDisplay = document.getElementById('colorway-name-display');
const modalPriceDisplay = document.getElementById('modal-price-display');
const previewGlowRing = document.getElementById('preview-glow-ring');

// State for order
let selectedEdition = 'Flagship Edition';
let currentPrice = 149;
let currentStep = 1;

// Open / Close Modal
function openBookingModal() {
  if (bookingModal) {
    bookingModal.classList.add('active');
    bookingModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
}

function closeBookingModal() {
  if (bookingModal) {
    bookingModal.classList.remove('active');
    bookingModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
}

// Trigger buttons
document.querySelectorAll('.open-booking-trigger').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    openBookingModal();
  });
});

if (modalCloseBtn) {
  modalCloseBtn.addEventListener('click', closeBookingModal);
}

if (bookingModal) {
  bookingModal.addEventListener('click', (e) => {
    if (e.target === bookingModal) {
      closeBookingModal();
    }
  });
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && bookingModal && bookingModal.classList.contains('active')) {
    closeBookingModal();
  }
});

// Colorway Selector
document.querySelectorAll('.colorway-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.colorway-chip').forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');

    const name = chip.getAttribute('data-name');
    const imgPath = chip.getAttribute('data-img');
    const color = chip.getAttribute('data-color');

    if (colorwayNameDisplay) colorwayNameDisplay.textContent = name;
    if (modalProductImg && imgPath) {
      modalProductImg.style.transform = 'scale(0.95)';
      setTimeout(() => {
        modalProductImg.src = imgPath;
        modalProductImg.style.transform = 'scale(1)';
      }, 150);
    }

    if (previewGlowRing) {
      if (color === 'silver') {
        previewGlowRing.style.boxShadow = 'inset 0 0 50px rgba(180, 184, 194, 0.3)';
      } else if (color === 'amber') {
        previewGlowRing.style.boxShadow = 'inset 0 0 50px rgba(217, 119, 54, 0.4)';
      } else {
        previewGlowRing.style.boxShadow = 'inset 0 0 50px rgba(255, 90, 38, 0.25)';
      }
    }
  });
});

// Audio Mode Simulation Experience
const visStatusText = document.getElementById('vis-status-text');
const audioVisualizer = document.getElementById('audio-visualizer');

document.querySelectorAll('.audio-mode-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.audio-mode-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    const mode = btn.getAttribute('data-mode');
    const visBars = document.querySelectorAll('.vis-bar');

    if (mode === 'spatial') {
      if (visStatusText) visStatusText.textContent = 'Simulating: 3D Spatial Audio Field';
      visBars.forEach((bar) => {
        bar.style.background = 'var(--accent-orange)';
        bar.style.animationDuration = '0.6s';
      });
    } else if (mode === 'anc') {
      if (visStatusText) visStatusText.textContent = 'Simulating: 33dB Active Noise Silence';
      visBars.forEach((bar) => {
        bar.style.background = '#60a5fa';
        bar.style.animationDuration = '1.4s';
      });
    } else if (mode === 'bass') {
      if (visStatusText) visStatusText.textContent = 'Simulating: 40mm Signature Bass Boost';
      visBars.forEach((bar) => {
        bar.style.background = '#f59e0b';
        bar.style.animationDuration = '0.35s';
      });
    }
  });
});

// Stepper Navigation & Price Updates
function goToStep(stepNumber) {
  currentStep = stepNumber;
  
  // Update step tabs
  document.querySelectorAll('.step-nav-item').forEach((item) => {
    const s = parseInt(item.getAttribute('data-step'), 10);
    if (s <= currentStep) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Update content panels
  document.querySelectorAll('.booking-step-content').forEach((panel) => {
    panel.classList.remove('active');
  });

  const targetPanel = document.getElementById(`step-${stepNumber}`);
  if (targetPanel) targetPanel.classList.add('active');
}

// Edition Selection
document.querySelectorAll('.edition-card input[type="radio"]').forEach((radio) => {
  radio.addEventListener('change', function () {
    document.querySelectorAll('.edition-card').forEach((card) => card.classList.remove('selected'));
    const parentCard = this.closest('.edition-card');
    if (parentCard) parentCard.classList.add('selected');

    const price = parseInt(this.getAttribute('data-price'), 10);
    currentPrice = price;

    if (this.value === 'flagship') {
      selectedEdition = 'boAt Nirvanaa Eutopia Flagship';
    } else if (this.value === 'audiophile') {
      selectedEdition = 'boAt Nirvanaa Eutopia Pro Bundle';
    } else {
      selectedEdition = 'VIP Studio Demo Reservation';
    }

    // Update displays
    if (modalPriceDisplay) modalPriceDisplay.textContent = price > 0 ? `$${price}` : '$0 Deposit';
    const summaryEdition = document.getElementById('summary-edition-name');
    const summarySubtotal = document.getElementById('summary-subtotal');
    const summaryTotal = document.getElementById('summary-total-price');
    const receiptTotal = document.getElementById('receipt-total');

    if (summaryEdition) summaryEdition.textContent = selectedEdition;
    if (summarySubtotal) summarySubtotal.textContent = price > 0 ? `$${price}.00` : '$0.00 (Demo)';
    if (summaryTotal) summaryTotal.textContent = price > 0 ? `$${price}.00` : '$0.00 (Demo)';
    if (receiptTotal) receiptTotal.textContent = price > 0 ? `$${price}.00` : '$0.00 (Demo)';
  });
});

// Step Navigation Buttons
const btnToStep2 = document.getElementById('btn-to-step-2');
const btnBackTo1 = document.getElementById('btn-back-to-1');
const btnToStep3 = document.getElementById('btn-to-step-3');
const btnBackTo2 = document.getElementById('btn-back-to-2');
const btnConfirmOrder = document.getElementById('btn-confirm-order');
const btnReturnHome = document.getElementById('btn-return-home');

if (btnToStep2) btnToStep2.addEventListener('click', () => goToStep(2));
if (btnBackTo1) btnBackTo1.addEventListener('click', () => goToStep(1));

if (btnToStep3) {
  btnToStep3.addEventListener('click', () => {
    const name = document.getElementById('buyer-name');
    const email = document.getElementById('buyer-email');
    if (name && !name.value.trim()) {
      name.focus();
      return;
    }
    if (email && !email.value.trim()) {
      email.focus();
      return;
    }
    goToStep(3);
  });
}

if (btnBackTo2) btnBackTo2.addEventListener('click', () => goToStep(2));

// Payment method selection cards
document.querySelectorAll('.payment-card input[type="radio"]').forEach((radio) => {
  radio.addEventListener('change', function () {
    document.querySelectorAll('.payment-card').forEach((c) => c.classList.remove('selected'));
    const parent = this.closest('.payment-card');
    if (parent) parent.classList.add('selected');
  });
});

// Delivery speed selection cards
document.querySelectorAll('.speed-option input[type="radio"]').forEach((radio) => {
  radio.addEventListener('change', function () {
    document.querySelectorAll('.speed-option').forEach((c) => c.classList.remove('selected'));
    const parent = this.closest('.speed-option');
    if (parent) parent.classList.add('selected');
  });
});

// Confirm Order
if (btnConfirmOrder) {
  btnConfirmOrder.addEventListener('click', () => {
    btnConfirmOrder.disabled = true;
    btnConfirmOrder.innerHTML = '<span>Securing Order...</span>';

    setTimeout(() => {
      // Generate realistic order ID
      const randomId = Math.floor(1000 + Math.random() * 9000);
      const receiptId = document.getElementById('receipt-order-id');
      if (receiptId) receiptId.textContent = `#EUTOPIA-${randomId}`;

      goToStep(4);
      btnConfirmOrder.disabled = false;
      btnConfirmOrder.innerHTML = `<span>Lock Pre-Order &amp; Experience</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
    }, 600);
  });
}

if (btnReturnHome) {
  btnReturnHome.addEventListener('click', () => {
    closeBookingModal();
    setTimeout(() => goToStep(1), 500);
  });
}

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
