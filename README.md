# QRNova

A responsive React QR code generator starter project.

## Run locally
1. Install Node.js 18+.
2. Extract this folder.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL printed by Vite.

## Before publishing
- Replace `qrnova-website.netlify.app` in `index.html` and `public/robots.txt` / `public/sitemap.xml`.
- Add your real contact and legal pages (About, Contact, Privacy Policy, Terms).
- Replace `qrnova-website.netlify.app` with your production domain in `index.html`, `public/robots.txt`, and `public/sitemap.xml`, and in each `public/<slug>/index.html` canonical/OG URL.
- SEO landing pages are prebuilt static HTML under `public/` for reliable crawlable page content. They link to the React generator at `/#generator`.
- Submit the sitemap in Google Search Console after deployment and inspect important URLs. Search indexing and rankings are not guaranteed.
- Verify all QR types and scan tests on multiple devices before printing.
- Add Google Search Console and analytics if desired.

## Notes
- QR codes are static. The destination is encoded into the QR itself and cannot be edited after distribution.
- QR generation runs in the browser. No user account or backend is required for the core generator.
- Logo overlays can reduce scan reliability. Test before publishing; a small logo and high error correction are recommended.
- The PDF and image QR types encode public URLs, not uploaded files. Upload files to a public host first.
- This is a frontend starter, not a guarantee of Google rankings. SEO depends on content quality, indexing, performance, competition, and backlinks.

## SEO landing pages

Static, individually titled landing pages are included for the main QR generator and URL, Wi-Fi, WhatsApp, vCard, email, SMS, phone, Google Maps, Instagram, YouTube, PDF, image, event, and social-media QR codes. The homepage also links to these guides.
