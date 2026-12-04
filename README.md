# José López — Comedy Website

A responsive, static HTML/CSS/JavaScript website, ready for GitHub Pages. No frontend build step or framework. Show management uses Supabase.

## Preview locally
Open `index.html` in your browser, or use VS Code Live Server.

## Publish on GitHub Pages
1. Create a public GitHub repository (e.g. `jose-lopez-comedy`).
2. Upload **all** files and the `assets` folder to the repository root.
3. Go to **Settings → Pages → Build and deployment**.
4. Select **Deploy from a branch**, branch **main**, folder **/(root)**, then Save.
5. GitHub will provide a published URL after deployment.

## Customize
- **Photos:** Replace `assets/jose-portrait.png` and `assets/jose-stage.png` with images of the same names.
- **Video:** Replace both `https://youtu.be/MykAU6b_e98` links in `index.html` to feature a different video.
- **Social:** Check the social URLs in `index.html` before publishing; they are constructed from the supplied handle, not verified accounts.
- **Contact/bookings:** Add a verified email address or booking link if José wants inquiries.
- **Merch:** Replace the coming-soon section with a real store link once available.
- **Colors:** Edit CSS variables in `styles.css`.

## Design notes
Inspired by the user's reference sites: flowing content sections, hide-on-scroll/reveal-on-up navigation, a clean footer, and a merch placeholder. Original design and code; not a clone.

## Important
No ticket dates, merch products, booking email, or newsletter backend were supplied, so none are fabricated. Social profile destinations should be checked before going live.

## Set up show management

1. Open a Supabase project and run `supabase/shows.sql` once in its SQL Editor.
2. Disable public sign-ups in Supabase Auth and create a confirmed email/password user under Authentication → Users.
3. Copy that user's UUID and authorize the account in the SQL Editor:

   ```sql
   insert into public.show_admins (user_id)
   values ('PASTE_THE_ADMIN_USER_UUID_HERE');
   ```

4. Set the project URL and **publishable key** in `shows-data.js`. Keep secret keys and account passwords out of the repository.
5. Publish the website and open `admin.html` on the same site to sign in. Add a date, city, venue, and ticket link, or delete an existing show. The homepage shows upcoming dates in chronological order and uses Pacific time to decide when a date has passed.

For local preview, serve the folder over HTTP so the JavaScript modules can load.
