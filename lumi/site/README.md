# lumi

A nine-section, static Vitamin C Serum concept. Open `index.html` in a browser or run `python -m http.server 8000 --bind 127.0.0.1` here and visit [localhost](http://127.0.0.1:8000/). No build step is required.

## GitHub Pages

1. Put `index.html`, `styles.css` and `main.js` together at the root of your GitHub repository on the `main` branch.
2. In **Settings → Pages**, select **Deploy from a branch**, then **main** and **/ (root)**. Save.
3. Open the published URL shown in Pages after deployment. Check **See it glow** and **Shop the serum**.

## Assets and demo limits

The page needs internet access for Google Fonts, jsDelivr scripts and the supplied WebP files. The original local PNGs are unnecessary for deployment. Add `lumi-lifestyle-16x9.webp` to the existing `lumi/` folder in `pinkigd/ai_prompt_website` to replace the final glow and bottle automatically once the CDN has updated.

The demo cart uses local browser storage. Size, quantity and subscription pricing are interactive. No checkout, recurring billing or mailing service is connected. The newsletter preview validates the address locally and discards it.

Enable reduced motion in the operating system to view static scenes without pinning, travel or scrolling type.
