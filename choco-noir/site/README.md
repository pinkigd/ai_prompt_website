# Choco Noir

A single-page, fictional 85% cacao chocolate shop by Studio Barefoot. The site runs as plain HTML, CSS and JavaScript with no compilation or dependency installation.

## Run locally

From the repository root, run

```sh
npx serve .
```

Open `/choco-noir/site/` on the address printed by the server. Alternatively, serve the site directory itself with any static HTTP server and open its `index.html`. Internet access is required for the media, fonts and animation libraries.

## Hosting and media

The intended GitHub Pages address is [pinkigd.github.io/ai_prompt_website/choco-noir/site/](https://pinkigd.github.io/ai_prompt_website/choco-noir/site/). Keep the four files together. Styles and scripts use relative paths so the repository prefix works without rewrites.

- [jsDelivr](https://cdn.jsdelivr.net/gh/pinkigd/ai_prompt_website@main/choco-noir/) serves the WebP posters and the hero and wave loops from the repository's `choco-noir/` directory. The same WebP files on GitHub Pages serve as a fallback if the CDN rejects an image.
- [GitHub Pages](https://pinkigd.github.io/ai_prompt_website/choco-noir/frames/desktop/f0000.webp) serves 540 individual WebP frames, numbered `f0000.webp` through `f0539.webp`. The desktop set is 1600 × 900 (about 61 MB). The [mobile set](https://pinkigd.github.io/ai_prompt_website/choco-noir/frames/mobile/f0000.webp) is 960 × 540 (about 27 MB). Screens up to and including 768 CSS pixels and visitors with Save-Data enabled use mobile frames. A resize across the breakpoint switches sets.
- Google Fonts provides Cormorant Garamond and Inter. jsDelivr hosts GSAP, ScrollTrigger and Lenis. The hero poster and loop are preloaded. Below the fold, stills load lazily and the other loops get their sources near their sections. Offscreen and covered loops pause automatically.

## Product stage

The hero loop and canvas share a 16:9 product stage, a warm glow and a feathered mask in `styles.css`. A soft diagonal region keeps the sleeve and foil visible near the corners. The loop and its poster both use the landscape composition, including on phones. The stage is 58vw on desktop, 72vw on tablets and 92vw on phones. Short landscape windows use a more compact layout for the controls.

The desktop pointer moves the highlight and tilts the stage up to 4° vertically and 6° horizontally. The transparent effects canvas covers the sticky viewport so dust, chocolate shards and drips can leave the product area. Its ticker stops when the product goes offscreen, the flood covers it or the page is hidden. Phones skip continuous dust and run the ticker only for bursts and drips.

## How scrolling works

1. Lenis runs on the GSAP ticker and updates ScrollTrigger. CSS sticky containers hold the scenes in place. The stage scales in on load. The hero then crossfades into the first canvas frame without moving. The story takes seven viewport heights on desktop and five on mobile.
2. The renderer loads the first frame immediately, then fills the gaps in passes at intervals of 16, 8, 4, 2 and 1. Up to six images load at a time. Each image uses asynchronous decoding. The thin bar below the navigation disappears at 135 loaded frames. Scrolling always works, even with a partial set.
3. Scroll position maps to frames 0 through 539. The final chapter holds frame 464 while the bar recedes to 85% and the glow dims. The rest of the frames contain the filmed exit and play out as the flood rises. Each animation frame closes 15% of the remaining distance. The whole frame fits inside the stage at up to 2× device pixel ratio, centered without cropping. The renderer blends the lower and upper frames by the fractional position and substitutes the nearest available image when needed. It skips unchanged draws.
4. To avoid decoding large WebPs on the main thread during scroll, compatible browsers retain the compressed bytes of individual images, keep every 16th image for fallback and prepare a small moving window of full-resolution ImageBitmaps. Old bitmaps are closed as they leave the window. Direct image loading works when this optimization is unavailable.
5. Chapter boundaries are the HTML `data-at` values. The snap at 48% triggers a local gold glow, 26 triangular chocolate shards, a two-pixel shake and, only after opting in, a 40 ms burst of filtered noise. The melt releases five glossy drops. Sound starts off on every visit.
6. Two sine waves shape the SVG flood. Scroll velocity controls the dust and marquee. Scroll, drag or use the numbered buttons to move through the craft panels. The collection responds to scroll, tab clicks, keyboard arrows, Home and End. The bar silhouettes are positioned for this particular photograph.
7. Reduced motion skips Lenis, pinning, the sequence download, animated videos, particles, tilt, cursor effects and sound. Seven captioned stills and a gradient fade replace the story and flood. Missing GSAP or ScrollTrigger also selects the static layout.

## Hand-off checks

- Test at 1280 × 720, 1440 × 900, 1920 × 1080 and 390 × 844. Check both scroll directions, touch gestures on a physical phone, keyboard navigation and the reduced-motion setting. For performance checks, compare a cold load on a throttled connection with a fully loaded run in the browser's Performance panel. Very fast scrolling can outrun frame preparation.
- The progress bar across the very top tracks the whole page. The shorter-lived story bar reports loading progress. Pause controls affect the background loops. The sound toggle affects only the snap.
- The bag is in memory and resets on reload. The gift box uses the combined bar prices (₹1,550). No order, payment or email is submitted. Connect a checkout and newsletter service before taking real orders.
- Replace the placeholder contact email and confirm the Studio Barefoot Instagram destination before launch.
- The collection photograph is supplied artwork. Confirm that the printed percentages match the product information before using it in a real store.
