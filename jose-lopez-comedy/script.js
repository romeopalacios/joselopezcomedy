// Add confirmed events here. Example:
// { date: 'DEC 12', city: 'Los Angeles, CA', venue: 'Comedy Club • 8:00 PM', tickets: 'https://your-ticket-link.com' }
const shows = [];

const header = document.getElementById('site-header');
const toggle = document.getElementById('menu-toggle');
const mobileNav = document.getElementById('mobile-nav');
let lastScroll = 0;
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  header.classList.toggle('is-solid', y > 40);
  if (!mobileNav.classList.contains('open')) {
    if (y > 180 && y > lastScroll + 3) header.classList.add('is-hidden');
    if (y < lastScroll - 2 || y < 80) header.classList.remove('is-hidden');
  }
  lastScroll = y;
}, { passive: true });
toggle.addEventListener('click', () => {
  const open = mobileNav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  header.classList.remove('is-hidden');
});
mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  mobileNav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open menu');
}));
document.getElementById('year').textContent = new Date().getFullYear();
if (shows.length) {
  const emptyState = document.querySelector('.live-card');
  if (emptyState) emptyState.hidden = true;
  const list = document.getElementById('show-list');
  list.hidden = false;
  for (const show of shows) {
    const row = document.createElement('div'); row.className = 'show-row';
    const date = document.createElement('span'); date.className = 'show-date'; date.textContent = show.date;
    const city = document.createElement('span'); city.className = 'show-city'; city.textContent = show.city;
    const venue = document.createElement('span'); venue.className = 'show-venue'; venue.textContent = show.venue;
    const link = document.createElement('a'); link.className = 'button button-dark'; link.textContent = 'GET TICKETS'; link.href = show.tickets;
    link.target = '_blank'; link.rel = 'noopener noreferrer';
    row.append(date, city, venue, link); list.append(row);
  }
}
