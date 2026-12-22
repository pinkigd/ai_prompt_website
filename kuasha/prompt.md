# Kuasha prompt

```
Build a responsive landing page for "Kuasha", a fictional AI workspace that
turns scattered notes into clear answers. It has a pinned hero where
mist rolls in on scroll, then reveals a second section.

ASSETS
Background (16:9, misty tea gardens at dawn, tea stall on the right):
https://cdn.jsdelivr.net/gh/pinkigd/ai_prompt_website@95e8fada44b4543b92eec2c215f351cec179c6a4/kuasha/background.webp
Cable car (transparent webp, side view):
https://cdn.jsdelivr.net/gh/pinkigd/ai_prompt_website@95e8fada44b4543b92eec2c215f351cec179c6a4/kuasha/cablecar.webp

STYLE
Fonts: Bricolage Grotesque (headline), Inter (body).
Text #10201E, primary button #E8A317 with #10201E label, secondary button
white, corner radius 6px, 8px grid.

SECTION 1: HERO (desktop 1440px, 100vh, min 800px)
- Slim transparent nav: "Kuasha" wordmark left; Product, Use cases,
  Pricing, Journal centred; "Try free" button right
- Centred content in the top half:
  eyebrow "YOUR SECOND MEMORY"
  headline "Clear answers from foggy notes." (two lines, 88px,
  line-height 1.0, letter-spacing -0.02em)
  subtext "Drop in notes, links and voice memos. Ask a question and get
  an answer that points to its source."
  buttons "Start writing" (primary) and "See how it works" (secondary)
- Background: full width, object-fit cover, anchored bottom
- Feature tags near the bottom left: Private, Searchable, Works offline

CABLE CAR
- Draw a thin dark SVG cable with a slight sag across the full width, about
  60% from the top, behind the text and in front of the background
- Cable car width 140px. The cable passes through its wheels, about 6% from
  the top of the image, so the car hangs below the line
- It travels right to left in a 24s loop, following the sag, swaying
  1.5 degrees from the wheel point
- Keep it clear of the headline and buttons

LOAD AND IDLE MOTION
- On load: nav, eyebrow, headline lines, subtext and buttons appear one by
  one (opacity 0 to 1, y 16 to 0, blur 8px to 0, 120ms stagger, 1.8s total)
- About 30 small monospace characters (Bangla and English letters) float
  over the tea terraces in soft white; 3 or 4 swap every 400ms
- A light shine sweeps across the primary button every 4s

SCROLL: THE MIST ROLLS IN
The hero stays pinned while the user scrolls through 300vh. Fog starts
small and far away in the valley (about 48% from the left, 65% from the
top) and grows toward the viewer until it covers the whole site.

Fog
- Draw it on a full-screen canvas above the hero, pointer-events none
- Generate soft puff sprites in code with layered noise (irregular, wispy
  edges, no visible circles), then reuse them
- Three depth layers: far (small, faint), middle, near (large, fastest)
- Colour #E9ECEA with a slight peach tint at the start

Timeline (scroll progress 0 to 1, smoothed, fully reversible)
- 0.00 to 0.15: a few small wisps appear deep in the valley
- 0.15 to 0.45: they grow and spread; tea hills and stall start fading
- 0.45 to 0.65: fog reaches the headline and buttons, which blur
  (0 to 10px) and fade out; the cable car disappears into it
- 0.65 to 0.75: the screen is completely covered, nav included
- 0.75 to 1.00: "Now ask. The fog lifts." fades in at the centre, then
  the fog parts left and right to reveal section 2

SECTION 2
Calm off-white section, headline "Every note, one clear answer." with a
simple product mockup: a search box and an answer card with two source
links.

RULES
- HTML, CSS and JavaScript only; no video, no other images
- Use requestAnimationFrame; animate only canvas, transform and opacity
- Mobile (390px): move nav links into a menu, stack buttons, headline 48px,
  background object-position 75% so the tea stall stays visible, cable car
  90px, half the characters, two fog layers with half the puffs
- Respect prefers-reduced-motion: no pinning or moving elements, simple
  cross-fade to section 2
- Use no real company names, logos or customer claims
```
