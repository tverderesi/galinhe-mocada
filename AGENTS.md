# Galinhe Moçada agent guide

- This is a static GitHub Pages player. `index.html`, `styles.css`, `app.js` and `citations.json` run directly without a package install or build. Edit the strict TypeScript in `app.ts` and regenerate `app.js` with `pnpm --package=typescript@5.9.3 dlx tsc`. Use `node --check app.js` and `python3 tests/player_browser.py` with Playwright/Chromium for fixture verification.
- Preserve UTF-8 Base64 message round-tripping and render authors' content as text, not HTML. Base64 is encoding, not privacy. Never publish private text inadvertently and do not silently translate or replace authored messages.
- Check single-message mode, multi-message Previous/Next, play/pause, focus, hidden tabs, and reduced-motion behavior with local fixtures. Reduced motion does not start autoplay and skips fades.
- If changing the script structure, preserve direct static deploys and existing controls; use en, pt-BR and es for new localized control labels, not for the quotations.
