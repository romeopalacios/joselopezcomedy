// Use the project's public URL and publishable key.
const projectUrl = 'https://rgbvoqrxgkoljihrrfqb.supabase.co';
const publishableKey = 'sb_publishable_YLPDPDV97Uk78GZd27B2ig_wNetTUFY';

export async function connectShows() {
  if (!projectUrl || !publishableKey) return null;

  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  return createClient(projectUrl, publishableKey);
}

export function getShows(client) {
  return client.from('shows').select('id, show_date, city, venue, tickets')
    .order('show_date').order('id');
}

export function formatShowDate(date) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(date + 'T00:00:00Z'));
}

export function ticketUrl(value) {
  try {
    const url = new URL(value);
    if (['https:', 'http:'].includes(url.protocol) && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    return null;
  }
  return null;
}
