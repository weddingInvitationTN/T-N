const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const invitationCard = document.querySelector('.invitation-card');
if (invitationCard) {
  let activePointerId = null;

  const tiltCard = (event) => {
    const bounds = invitationCard.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    const rotateY = -18 + x * 26;
    const rotateX = 6 - y * 20;
    const rotateZ = 3 + x * 5;
    invitationCard.style.setProperty('--touch-y', `${rotateY}deg`);
    invitationCard.style.setProperty('--touch-x', `${rotateX}deg`);
    invitationCard.style.setProperty('--touch-z', `${rotateZ}deg`);
    invitationCard.style.setProperty('--shine-x', `${x * 180}%`);
  };

  const releaseCard = (event) => {
    if (activePointerId !== event.pointerId) return;
    activePointerId = null;
    invitationCard.classList.remove('is-touching');
    invitationCard.releasePointerCapture?.(event.pointerId);
    ['--touch-y', '--touch-x', '--touch-z', '--shine-x'].forEach((property) => invitationCard.style.removeProperty(property));
  };

  invitationCard.addEventListener('pointerdown', (event) => {
    activePointerId = event.pointerId;
    invitationCard.classList.add('is-touching');
    invitationCard.setPointerCapture?.(event.pointerId);
    tiltCard(event);
  });
  invitationCard.addEventListener('pointermove', (event) => {
    if (activePointerId === event.pointerId) tiltCard(event);
  });
  invitationCard.addEventListener('pointerup', releaseCard);
  invitationCard.addEventListener('pointercancel', releaseCard);
  invitationCard.addEventListener('lostpointercapture', () => invitationCard.classList.remove('is-touching'));
}

const revealItems = document.querySelectorAll('.reveal');
if (reduceMotion || !('IntersectionObserver' in window)) {
  revealItems.forEach((item) => item.classList.add('visible'));
} else {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.target.classList.contains('replay-reveal')) {
        entry.target.classList.toggle('visible', entry.isIntersecting);
        return;
      }
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -30px' });
  revealItems.forEach((item) => observer.observe(item));
}

const countdownTarget = new Date('2026-08-30T11:30:00+05:30').getTime();
const timerParts = {
  days: document.querySelector('#days'),
  hours: document.querySelector('#hours'),
  minutes: document.querySelector('#minutes'),
  seconds: document.querySelector('#seconds'),
};

function updateCountdown() {
  const distance = Math.max(0, countdownTarget - Date.now());
  const days = Math.floor(distance / 86400000);
  const hours = Math.floor((distance % 86400000) / 3600000);
  const minutes = Math.floor((distance % 3600000) / 60000);
  const seconds = Math.floor((distance % 60000) / 1000);
  timerParts.days.textContent = String(days).padStart(2, '0');
  timerParts.hours.textContent = String(hours).padStart(2, '0');
  timerParts.minutes.textContent = String(minutes).padStart(2, '0');
  timerParts.seconds.textContent = String(seconds).padStart(2, '0');
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

const toast = document.querySelector('.toast');
let toastTimer;
document.querySelectorAll('.map-link').forEach((link) => {
  const venueUrl = link.dataset.locationUrl || link.getAttribute('href');
  if (venueUrl && venueUrl !== '#' && !venueUrl.startsWith('javascript:')) {
    link.href = venueUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.addEventListener('click', (event) => {
      event.preventDefault();
      window.open(venueUrl, '_blank', 'noopener,noreferrer');
    });
  } else {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const eventName = link.dataset.event || 'the celebration';
      toast.textContent = `The location link for ${eventName} will be added here soon.`;
      toast.classList.add('show');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3500);
    });
  }
});
