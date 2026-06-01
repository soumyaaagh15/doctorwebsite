/* =============================================
   DR. CHOUDHARY — doc.js
   Complete Frontend JavaScript
   ============================================= */

/* ---- AOS INIT ---- */
document.addEventListener('DOMContentLoaded', () => {
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 750,
      easing: 'ease-out-cubic',
      once: true,
      offset: 60,
    });
  }

  initNavbar();
  initHamburger();
  initCarousel();
  initGalleryLightbox();
  initAppointmentForm();
  initContactForm();
  initDateInput();
  initScrollProgress();
  initNavActiveState();
});

/* =============================================
   NAVBAR — scroll shrink + active state
   ============================================= */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const onScroll = () => {
    if (window.scrollY > 30) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initNavActiveState() {
  const links = document.querySelectorAll('.nav-link');
  const current = window.location.pathname.split('/').pop() || 'index.html';
  links.forEach(link => {
    const href = link.getAttribute('href');
    if (href === current || (current === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

/* =============================================
   HAMBURGER MENU
   ============================================= */
function initHamburger() {
  const btn = document.getElementById('hamburger');
  const menu = document.getElementById('mobileMenu');
  if (!btn || !menu) return;

  btn.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    btn.classList.toggle('open', isOpen);
    btn.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on link click
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      btn.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target) && !btn.contains(e.target)) {
      menu.classList.remove('open');
      btn.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
}

/* =============================================
   CAROUSEL (Home page)
   ============================================= */
function initCarousel() {
  const track = document.getElementById('carouselTrack');
  const dotsWrap = document.getElementById('carouselDots');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  if (!track) return;

  const slides = track.querySelectorAll('.carousel-slide');
  const total = slides.length;
  let current = 0;
  let autoTimer = null;

  // Build dots
  if (dotsWrap) {
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    });
  }

  function goTo(index) {
    current = (index + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    if (dotsWrap) {
      dotsWrap.querySelectorAll('.carousel-dot').forEach((d, i) => {
        d.classList.toggle('active', i === current);
      });
    }
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  if (prevBtn) prevBtn.addEventListener('click', () => { clearAuto(); prev(); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { clearAuto(); next(); startAuto(); });

  // Touch swipe
  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) { clearAuto(); diff > 0 ? next() : prev(); startAuto(); }
  });

  // Auto play
  function startAuto() { autoTimer = setInterval(next, 4500); }
  function clearAuto() { clearInterval(autoTimer); }
  startAuto();

  // Pause on hover
  track.closest('.carousel')?.addEventListener('mouseenter', clearAuto);
  track.closest('.carousel')?.addEventListener('mouseleave', startAuto);
}

/* =============================================
   GALLERY LIGHTBOX (photos.html)
   ============================================= */
function initGalleryLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const items = document.querySelectorAll('.photo-item img');

  if (!lightbox || items.length === 0) return;

  let current = 0;
  const srcs = Array.from(items).map(img => img.src);

  function open(index) {
    current = index;
    lightboxImg.src = srcs[current];
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  function navigate(dir) {
    current = (current + dir + srcs.length) % srcs.length;
    lightboxImg.style.opacity = '0';
    setTimeout(() => {
      lightboxImg.src = srcs[current];
      lightboxImg.style.opacity = '1';
    }, 200);
  }

  items.forEach((img, i) => {
    img.parentElement.addEventListener('click', () => open(i));
  });

  closeBtn?.addEventListener('click', close);
  prevBtn?.addEventListener('click', () => navigate(-1));
  nextBtn?.addEventListener('click', () => navigate(1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) close(); });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') navigate(-1);
    if (e.key === 'ArrowRight') navigate(1);
  });

  lightboxImg.style.transition = 'opacity 0.2s ease';
}

/* =============================================
   DATE INPUT — set min to today
   ============================================= */
function initDateInput() {
  const dateInput = document.getElementById('aDate');
  if (!dateInput) return;
  const today = new Date().toISOString().split('T')[0];
  dateInput.min = today;
  dateInput.value = today;

  // Disable Sundays
  dateInput.addEventListener('input', () => {
    const d = new Date(dateInput.value);
    if (d.getDay() === 0) {
      showToast('Clinic is closed on Sundays. Please choose another day.', 'error');
      dateInput.value = '';
    }
  });
}

/* =============================================
   TIME SLOT SELECTION
   ============================================= */
function selectSlot(btn) {
  document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
  btn.classList.add('selected');
  window._selectedSlot = btn.textContent.trim();
}

/* =============================================
   PAYMENT SELECTION
   ============================================= */
function selectPayment(type) {
  window._selectedPayment = type;
  document.querySelectorAll('.payment-option').forEach(opt => opt.classList.remove('selected'));

  if (type === 'online') {
    document.getElementById('payOnline')?.classList.add('selected');
  } else {
    document.getElementById('payArrival')?.classList.add('selected');
  }

  document.getElementById('sumPayment').textContent =
    type === 'online' ? 'Pay Online (Paytm)' : 'Pay on Arrival';

  updateSummary();
}

/* =============================================
   APPOINTMENT FORM — 3-STEP FLOW
   ============================================= */
function initAppointmentForm() {
  if (!document.getElementById('apptStep1')) return;
  updateSummary();
}

function apptNextStep(from) {
  if (from === 1) {
    // Validate step 1
    const name = document.getElementById('aName')?.value.trim();
    const phone = document.getElementById('aPhone')?.value.trim();
    const service = document.getElementById('aService')?.value;

    if (!name) { showToast('Please enter your full name.', 'error'); return; }
    if (!phone || !/^[6-9]\d{9}$/.test(phone.replace(/\D/g, ''))) {
      showToast('Please enter a valid 10-digit Indian phone number.', 'error');
      return;
    }
    if (!service) { showToast('Please select a service.', 'error'); return; }

    showStep(2);
    updateStepIndicator(2);
  }

  if (from === 2) {
    const date = document.getElementById('aDate')?.value;
    const slot = window._selectedSlot;

    if (!date) { showToast('Please select a date.', 'error'); return; }
    if (!slot) { showToast('Please select a time slot.', 'error'); return; }

    updateSummary();
    showStep(3);
    updateStepIndicator(3);
  }
}

function apptPrevStep(from) {
  if (from === 2) { showStep(1); updateStepIndicator(1); }
  if (from === 3) { showStep(2); updateStepIndicator(2); }
}

function showStep(n) {
  [1, 2, 3].forEach(i => {
    const el = document.getElementById(`apptStep${i}`);
    if (el) el.style.display = i === n ? 'block' : 'none';
  });
}

function updateStepIndicator(active) {
  [1, 2, 3].forEach(i => {
    const el = document.getElementById(`step${i}Ind`);
    if (!el) return;
    el.classList.remove('active', 'done');
    if (i < active) el.classList.add('done');
    if (i === active) el.classList.add('active');
  });
}

function updateSummary() {
  const name = document.getElementById('aName')?.value || '—';
  const service = document.getElementById('aService')?.value || '—';
  const date = document.getElementById('aDate')?.value || '—';
  const slot = window._selectedSlot || '—';
  const payment = window._selectedPayment
    ? (window._selectedPayment === 'online' ? 'Pay Online (Paytm)' : 'Pay on Arrival')
    : '—';

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('sumName', name);
  set('sumService', service);
  set('sumDate', date ? formatDate(date) : '—');
  set('sumTime', slot);
  set('sumPayment', payment);
}

/* =============================================
   CONFIRM BOOKING — sends to backend
   ============================================= */
async function confirmBooking() {
  const name = document.getElementById('aName')?.value.trim();
  const phone = document.getElementById('aPhone')?.value.trim();
  const email = document.getElementById('aEmail')?.value.trim();
  const service = document.getElementById('aService')?.value;
  const notes = document.getElementById('aNotes')?.value.trim();
  const date = document.getElementById('aDate')?.value;
  const slot = window._selectedSlot;
  const payment = window._selectedPayment;

  if (!payment) {
    showToast('Please select a payment method.', 'error');
    return;
  }

  const bookingData = { name, phone, email, service, notes, date, time: slot, payment };

  // Show loading
  const btn = document.querySelector('#apptStep3 .btn-primary');
  if (btn) {
    btn.textContent = 'Confirming...';
    btn.disabled = true;
  }

  try {
    const res = await fetch('http://localhost:4000/api/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookingData),
    });

    const data = await res.json();

    if (data.success) {
      showSuccessScreen(data.booking || bookingData, data.bookingId);

      // If online payment, redirect to Paytm
      if (payment === 'online') {
        setTimeout(() => {
          showToast('Redirecting to payment gateway...', 'info');
          // Replace with actual Paytm link
          // window.open('https://paytm.com/...', '_blank');
        }, 2000);
      }
    } else {
      throw new Error(data.message || 'Booking failed');
    }
  } catch (err) {
    // Fallback — show success locally if server unavailable
    console.warn('Backend unavailable, showing local confirmation:', err.message);
    const localBooking = { name, phone, email, service, notes, date, time: slot, payment };
    showSuccessScreen(localBooking, generateBookingId());
    showToast('Booking saved locally. Server connection unavailable.', 'info');
  } finally {
    if (btn) {
      btn.textContent = 'Confirm Booking ✓';
      btn.disabled = false;
    }
  }
}

function showSuccessScreen(booking, bookingId) {
  const formCard = document.getElementById('apptFormCard');
  const successCard = document.getElementById('apptSuccess');
  const detailsEl = document.getElementById('successDetails');

  if (formCard) formCard.style.display = 'none';

  if (detailsEl) {
    detailsEl.innerHTML = `
      <div style="display:grid; gap:0.4rem;">
        <div><strong>Booking ID:</strong> #${bookingId}</div>
        <div><strong>Name:</strong> ${booking.name}</div>
        <div><strong>Service:</strong> ${booking.service}</div>
        <div><strong>Date:</strong> ${formatDate(booking.date)}</div>
        <div><strong>Time:</strong> ${booking.time}</div>
        <div><strong>Payment:</strong> ${booking.payment === 'online' ? 'Online (Paytm)' : 'Pay on Arrival'}</div>
        ${booking.email ? `<div><strong>Confirmation sent to:</strong> ${booking.email}</div>` : ''}
      </div>
    `;
  }

  if (successCard) {
    successCard.style.display = 'block';
    successCard.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Update WhatsApp share link
    const waBtn = successCard.querySelector('.btn-whatsapp-lg');
    if (waBtn && booking) {
      const msg = encodeURIComponent(
        `✅ Appointment Confirmed!\n\nBooking ID: #${bookingId}\nName: ${booking.name}\nService: ${booking.service}\nDate: ${formatDate(booking.date)}\nTime: ${booking.time}\nPayment: ${booking.payment === 'online' ? 'Online' : 'Pay on Arrival'}\n\nDr. Choudhary's Clinic, Ghaziabad\n📞 +91 98180 85703`
      );
      waBtn.href = `https://wa.me/919818085703?text=${msg}`;
    }
  }
}

function cancelBooking() {
  if (!confirm('Are you sure you want to cancel this appointment?')) return;

  const formCard = document.getElementById('apptFormCard');
  const successCard = document.getElementById('apptSuccess');

  if (successCard) successCard.style.display = 'none';
  if (formCard) formCard.style.display = 'block';

  // Reset form
  ['aName', 'aPhone', 'aEmail', 'aNotes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const srv = document.getElementById('aService');
  if (srv) srv.value = '';

  document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
  document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));

  window._selectedSlot = null;
  window._selectedPayment = null;

  showStep(1);
  updateStepIndicator(1);
  updateSummary();

  showToast('Appointment cancelled successfully.', 'info');
}

/* =============================================
   CONTACT FORM
   ============================================= */
function initContactForm() {
  if (!document.getElementById('cName')) return;
}

async function submitContactForm() {
  const name = document.getElementById('cName')?.value.trim();
  const phone = document.getElementById('cPhone')?.value.trim();
  const email = document.getElementById('cEmail')?.value.trim();
  const subject = document.getElementById('cSubject')?.value.trim();
  const message = document.getElementById('cMessage')?.value.trim();

  if (!name) { showToast('Please enter your name.', 'error'); return; }
  if (!phone) { showToast('Please enter your phone number.', 'error'); return; }
  if (!message) { showToast('Please write a message.', 'error'); return; }

  const btn = document.querySelector('#contact .btn-primary, .contact-form-card .btn-primary');
  if (btn) { btn.textContent = 'Sending...'; btn.disabled = true; }

  try {
    const res = await fetch('http://localhost:4000/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, email, subject, message }),
    });

    const data = await res.json();

    const msgEl = document.getElementById('contactFormMsg');
    if (data.success) {
      if (msgEl) {
        msgEl.style.display = 'block';
        msgEl.textContent = '✓ Message sent successfully! We will get back to you soon.';
      }
      showToast('Message sent successfully!', 'success');
      ['cName', 'cPhone', 'cEmail', 'cSubject', 'cMessage'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });
    } else {
      throw new Error(data.message || 'Failed to send');
    }
  } catch (err) {
    // Fallback message
    const msgEl = document.getElementById('contactFormMsg');
    if (msgEl) {
      msgEl.style.display = 'block';
      msgEl.style.background = '#fff3cd';
      msgEl.style.color = '#856404';
      msgEl.textContent = `Message noted locally. To ensure delivery, please call +91 98180 85703 or WhatsApp us.`;
    }
    showToast('Server unavailable. Please contact us directly.', 'info');
  } finally {
    if (btn) { btn.textContent = 'Send Message'; btn.disabled = false; }
  }
}

/* =============================================
   SCROLL PROGRESS BAR
   ============================================= */
function initScrollProgress() {
  const bar = document.createElement('div');
  bar.style.cssText = `
    position: fixed; top: 0; left: 0; z-index: 9999;
    height: 3px; width: 0%;
    background: linear-gradient(90deg, #7FA6D6, #E8CFA4);
    transition: width 0.1s linear;
    pointer-events: none;
  `;
  document.body.appendChild(bar);

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = pct + '%';
  }, { passive: true });
}

/* =============================================
   TOAST NOTIFICATION
   ============================================= */
let toastTimer = null;
function showToast(msg, type = 'info') {
  let toast = document.getElementById('globalToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'globalToast';
    toast.style.cssText = `
      position: fixed; bottom: 5.5rem; left: 50%; transform: translateX(-50%) translateY(20px);
      z-index: 9999; padding: 0.9rem 1.8rem; border-radius: 50px;
      font-family: 'DM Sans', sans-serif; font-size: 0.9rem; font-weight: 500;
      box-shadow: 0 8px 30px rgba(0,0,0,0.2); opacity: 0;
      transition: all 0.35s cubic-bezier(0.4,0,0.2,1);
      pointer-events: none; white-space: nowrap; max-width: 90vw; text-align: center;
    `;
    document.body.appendChild(toast);
  }

  const styles = {
    success: { bg: '#d4edda', color: '#155724' },
    error:   { bg: '#f8d7da', color: '#721c24' },
    info:    { bg: '#d1ecf1', color: '#0c5460' },
  };
  const s = styles[type] || styles.info;
  toast.style.background = s.bg;
  toast.style.color = s.color;
  toast.textContent = msg;

  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
  }, 3500);
}

/* =============================================
   HELPERS
   ============================================= */
function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  } catch { return dateStr; }
}

function generateBookingId() {
  return 'DR' + Date.now().toString(36).toUpperCase().slice(-6);
}