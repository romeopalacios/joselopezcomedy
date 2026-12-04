import { connectShows, formatShowDate, getShows, ticketUrl } from './shows-data.js';

const login = document.getElementById('login');
const manager = document.getElementById('manager');
const addShow = document.getElementById('add-show');
const savedShows = document.getElementById('saved-shows');
const status = document.getElementById('admin-status');
const signOut = document.getElementById('sign-out');
const requestReset = document.getElementById('request-reset');
const resetPassword = document.getElementById('reset-password');

function signInErrorMessage(error) {
  switch (error.code) {
    case 'email_not_confirmed':
      return 'This account’s email is unconfirmed. Confirm it in Supabase before signing in.';
    case 'invalid_credentials':
      return 'The email or password is incorrect. Use the credentials for this specific Supabase user.';
    case 'user_banned':
      return 'This account is disabled. Check the user in Supabase.';
    default:
      if (error.status === 429) return 'Too many sign-in attempts. Wait a few minutes and try again.';
      return 'Could not reach the sign-in service. Try again in a moment.';
  }
}

async function startAdmin() {
  const client = await connectShows();
  if (!client) {
    status.textContent = 'Connect a Supabase project to enable show management.';
    return;
  }

  async function refreshShows() {
    const { data, error } = await getShows(client);
    if (error) throw error;

    const rows = data.map(show => {
      const row = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = `${formatShowDate(show.show_date)} · ${show.venue}, ${show.city}`;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'button';
      remove.textContent = 'Delete';
      remove.setAttribute('aria-label', `Delete ${label.textContent}`);
      remove.addEventListener('click', async () => {
        if (!window.confirm(`Delete this show?\n${label.textContent}`)) return;

        remove.disabled = true;
        try {
          const { data, error } = await client.from('shows').delete().eq('id', show.id).select('id');
          if (error || !data.length) {
            status.textContent = 'Could not delete the show. It may already have been removed.';
            return;
          }
          row.remove();
          status.textContent = 'Show deleted.';
          if (!savedShows.children.length) showEmptyList();
        } catch {
          status.textContent = 'Could not confirm deletion. Reload to check the saved shows.';
        } finally {
          remove.disabled = false;
        }
      });
      row.append(label, remove);
      return row;
    });

    savedShows.replaceChildren(...rows);
    if (!rows.length) showEmptyList();
  }

  function showEmptyList() {
    const empty = document.createElement('li');
    empty.textContent = 'No saved shows.';
    savedShows.replaceChildren(empty);
  }

  function showLogin(message = '') {
    manager.hidden = true;
    resetPassword.hidden = true;
    login.hidden = false;
    addShow.reset();
    savedShows.replaceChildren();
    status.textContent = message;
  }

  requestReset.addEventListener('click', async () => {
    const email = login.elements.email;
    if (!email.reportValidity()) return;

    requestReset.disabled = true;
    try {
      const redirectTo = new URL(window.location.pathname, window.location.origin).href;
      const { error } = await client.auth.resetPasswordForEmail(email.value.trim(), { redirectTo });
      status.textContent = error
        ? 'Could not send the reset email. Check Supabase Auth email settings or try again later.'
        : 'If this email can receive a reset link, check its inbox.';
    } catch {
      status.textContent = 'Could not reach the password reset service.';
    } finally {
      requestReset.disabled = false;
    }
  });

  resetPassword.addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.submitter;
    button.disabled = true;
    try {
      const { error } = await client.auth.updateUser({ password: resetPassword.elements.password.value });
      if (error) {
        status.textContent = error.code === 'weak_password'
          ? 'Choose a stronger password and try again.'
          : 'Could not change the password. Request a fresh reset link and try again.';
        return;
      }
      resetPassword.reset();
      const { error: signOutError } = await client.auth.signOut({ scope: 'local' });
      showLogin(signOutError ? 'Password changed.' : 'Password changed. Sign in with your new password.');
    } catch {
      status.textContent = 'Could not confirm the password change.';
    } finally {
      button.disabled = false;
    }
  });

  async function openManager(user) {
    const { data, error } = await client.from('show_admins').select('user_id')
      .eq('user_id', user.id).maybeSingle();
    if (error) throw error;
    if (!data) {
      await client.auth.signOut({ scope: 'local' });
      showLogin('This account cannot manage shows.');
      return;
    }

    login.hidden = true;
    manager.hidden = false;
    status.textContent = '';
    try {
      await refreshShows();
    } catch {
      status.textContent = 'Could not load saved shows. Reload to try again.';
    }
  }

  login.addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.submitter;
    button.disabled = true;
    status.textContent = 'Signing in…';
    try {
      const { email, password } = Object.fromEntries(new FormData(login));
      const { data, error } = await client.auth.signInWithPassword({ email: email.trim(), password });
      if (error) {
        status.textContent = signInErrorMessage(error);
        return;
      }
      await openManager(data.user);
    } catch {
      status.textContent = 'Could not verify admin access. Try again.';
    } finally {
      login.elements.password.value = '';
      button.disabled = false;
    }
  });

  addShow.addEventListener('submit', async event => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(addShow));
    const tickets = ticketUrl(fields.tickets);
    if (!tickets || !fields.city.trim() || !fields.venue.trim()) {
      status.textContent = 'Enter a city, venue, and valid HTTP or HTTPS ticket link.';
      return;
    }

    const button = event.submitter;
    button.disabled = true;
    try {
      const { error } = await client.from('shows').insert({
        show_date: fields.show_date, city: fields.city.trim(), venue: fields.venue.trim(), tickets,
      });
      if (error) {
        status.textContent = 'Could not save the show. Check the fields and your admin access.';
        return;
      }
      addShow.reset();
      status.textContent = 'Show added.';
      try {
        await refreshShows();
      } catch {
        status.textContent = 'Show added. Reload to refresh the list.';
      }
    } catch {
      status.textContent = 'Could not confirm the save. Reload to check the list before trying again.';
    } finally {
      button.disabled = false;
    }
  });

  signOut.addEventListener('click', async () => {
    signOut.disabled = true;
    try {
      const { error } = await client.auth.signOut({ scope: 'local' });
      if (error) throw error;
      showLogin('Signed out.');
    } catch {
      status.textContent = 'Could not sign out. Try again.';
    } finally {
      signOut.disabled = false;
    }
  });

  let recoveringPassword = false;
  client.auth.onAuthStateChange(event => {
    if (event === 'SIGNED_OUT') showLogin('Signed out.');
    if (event === 'PASSWORD_RECOVERY') {
      recoveringPassword = true;
      login.hidden = true;
      manager.hidden = true;
      resetPassword.hidden = false;
      status.textContent = 'Enter your new password.';
      resetPassword.elements.password.focus();
    }
  });

  const { data, error } = await client.auth.getSession();
  if (recoveringPassword) return;
  if (error) showLogin('Your session expired. Sign in again.');
  else if (data.session) await openManager(data.session.user);
  else showLogin();
}

startAdmin().catch(() => {
  status.textContent = 'Could not load show admin. Reload to try again.';
});
