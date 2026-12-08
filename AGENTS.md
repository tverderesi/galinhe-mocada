# Galinhe Moçada agent guide

- This is a static GitHub Pages player. `index.html`, `styles.css`, `app.js` and `citations.json` run directly without a package install or build. Use `node --check app.js` and serve the folder with `python3 -m http.server 8000` for manual verification.
- Preserve UTF-8 Base64 message round-tripping and render authors' content as text, not HTML. Base64 is encoding, not privacy. Never publish private text inadvertently and do not silently translate or replace authored messages.
- Check single-message mode, multi-message Previous/Next, play/pause, focus, hidden tabs, and reduced-motion behavior with local fixtures. Reduced motion does not start autoplay and skips fades.
- If changing the script structure, preserve direct static deploys and existing controls; use en, pt-BR and es for new localized control labels, not for the quotations.
