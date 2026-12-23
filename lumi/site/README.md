# lumi

A single-page skincare concept with nine chapters, a scroll-driven serum drop, an interactive formula, a three-step morning routine and a product gallery. [Open the live site](https://pinkigd.github.io/ai_prompt_website/lumi/site/).

## Local preview

Serve this folder with `python -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). No build step is needed.

## Publish

Keep `index.html`, `styles.css`, `main.js` and the `images/` folder together under `lumi/site/` on the GitHub Pages branch. The eight campaign images in `images/` were generated for this concept and encoded as WebP. The original bottle, splash and ingredient assets still load from the parent lumi folder through jsDelivr. GSAP, ScrollTrigger, Lenis and Google Fonts also require internet access.

## Controls

Choose an ingredient to change the circular close-up. On desktop the morning routine advances with the scroll position. All three steps work by click, tap and keyboard. Choose a product thumbnail or swipe the photo, then press the image to magnify it. Selecting 50 ml replaces the bottle and hides the in-hand 30 ml shot.

Reduced motion disables the intro, pinned sequence, travel and automatic step changes. The cart uses browser storage. Prices are in INR. The checkout, subscription service and newsletter are demonstrations only. No payment or email is collected.
