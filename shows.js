import { connectShows, formatShowDate, getShows, ticketUrl } from './shows-data.js';

const list = document.getElementById('show-list');
const note = document.getElementById('shows-note');

async function displayShows() {
  const client = await connectShows();
  if (!client) return;

  const { data, error } = await getShows(client);
  if (error) throw error;

  const today = new Intl.DateTimeFormat('sv-SE', {
    year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'America/Los_Angeles',
  }).format(new Date());

  for (const show of data) {
    if (show.show_date < today) continue;
    const url = ticketUrl(show.tickets);
    if (!url) continue;

    const row = document.createElement('li');
    const date = document.createElement('time');
    date.dateTime = show.show_date;
    date.textContent = formatShowDate(show.show_date);

    const location = document.createElement('span');
    location.textContent = `${show.venue} · ${show.city}`;

    const link = document.createElement('a');
    link.className = 'plain-link';
    link.textContent = 'Get tickets';
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', `Get tickets for ${show.venue} on ${date.textContent}`);

    row.append(date, location, link);
    list.append(row);
  }

  list.hidden = !list.children.length;
  note.hidden = !list.hidden;
}

displayShows().catch(() => {
  note.textContent = 'Show dates are temporarily unavailable.';
});
