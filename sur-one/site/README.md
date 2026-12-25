# sur-one

SUR One, a concept landing page for a small portable speaker, in the style of animejs.com. One static page, no build step.

Open `index.html` in a browser, or run `python -m http.server 8000 --bind 127.0.0.1` in this folder and visit [localhost](http://127.0.0.1:8000/).

## What it does

1. **Hero:** the speaker seen from above, with a coloured ring around the grille and a ripple running through the grille holes.
2. **Inside:** on scroll the speaker turns side-on and comes apart into 11 parts inside a music-editor style window, with a timeline and playhead.
3. **Blueprint:** the view turns into a line drawing on paper, with labelled parts.

Scroll back up and everything plays in reverse.

## Notes

- The speaker is built in code with Three.js (0.169.0); the intro motion uses anime.js (4.5.0). Both load from jsDelivr, and the fonts from Google Fonts, so the page needs internet access.
- The 3D model is made of simple shapes. A Blender model (GLB) can replace it later without changing the scroll.
- Sound, battery, controls, finishes and pre-order sections are not built yet.
- On screens narrower than 900px the side panels and part labels are hidden.
