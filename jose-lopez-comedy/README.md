# José Lopez — Comedy Website

A responsive, static HTML/CSS/JavaScript website, ready for GitHub Pages. No build step, backend, framework, or paid service required.

## Preview locally
Open `index.html` in your browser, or use VS Code Live Server.

## Publish on GitHub Pages
1. Create a public GitHub repository (e.g. `jose-lopez-comedy`).
2. Upload **all** files and the `assets` folder to the repository root.
3. Go to **Settings → Pages → Build and deployment**.
4. Select **Deploy from a branch**, branch **main**, folder **/(root)**, then Save.
5. GitHub will provide a published URL after deployment.

## Customize
- **Shows:** In `script.js`, add confirmed shows to the `shows` array using the example format. An empty array displays a truthful “coming soon” state.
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
