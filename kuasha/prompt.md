# Kuasha: free landing page prompt

A cinematic, scroll-based SaaS landing page. Mist rises over a tea garden and
clears into a working product demo.

**Live example:** https://pinkigd.github.io/ai_prompt_website/kuasha/

**How to use it**

- **Claude or Codex:** open an empty folder and paste the whole prompt. The
  images, fonts and audio need internet access.
- **Figma Make:** if the full page does not come out in one go, paste sections
  1 to 6 first, then ask for sections 7 to 11.

Results differ a little between tools. Kuasha is a fictional product, and the
images and voice memo are AI-generated.

## Prompt

```text
Build a complete, premium SaaS launch landing page for "Kuasha", a fictional
AI workspace that turns scattered notes, links and voice memos into answers
grounded in their original sources. "Kuasha" means mist in Bengali. Audience:
researchers, creative teams and busy professionals. Story: fog to clarity.

Work without asking questions. Use the copy and values below exactly.
- If you write files: create index.html, styles.css and app.js in plain
  HTML, CSS and JavaScript with relative paths. No framework, no build step.
- If your environment is React based (such as Figma Make): build the same
  page as React components with the same structure, values and behaviour.
Do not publish or deploy.

==================================================
1. ASSETS (no other images)
==================================================
Background, 1920x1080, misty tea gardens at dawn, tea stall on the right:
https://cdn.jsdelivr.net/gh/pinkigd/ai_prompt_website@635e3e3de660696bda64aab48bffbbf80f2f968f/kuasha/background-1920.webp

Cable car, 420x455, transparent, side view, wheels at the top:
https://cdn.jsdelivr.net/gh/pinkigd/ai_prompt_website@635e3e3de660696bda64aab48bffbbf80f2f968f/kuasha/cablecar-420.webp

Voice memo, 8 seconds:
https://cdn.jsdelivr.net/gh/pinkigd/ai_prompt_website@635e3e3de660696bda64aab48bffbbf80f2f968f/kuasha/memo-ira.mp3

Fonts:
https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=Inter:wght@400;500;600&display=swap

Logo, a sun rising over two lines of mist. Use in the header, footer, demo
answers and as an SVG favicon:
<svg viewBox="0 0 32 32"><path d="M7.5 15.5a8.5 8.5 0 0 1 17 0z"
fill="#E8A317"/><path d="M4 19.5c4-2.4 8 2.4 12 0s8 2.4 12 0M8 25c2.7-1.8
5.3 1.8 8 0s5.3 1.8 8 0" fill="none" stroke="currentColor"
stroke-width="2.6" stroke-linecap="round"/></svg>

Icons: one inline SVG set, 20px, 1.6px stroke, round caps: folder, document,
microphone, link, user, play, pause, arrow right, arrow down, arrow up.

==================================================
2. VISUAL SYSTEM
==================================================
Paper #F6F4EF, ink #10201E, amber #E8A317 (hover #F2B431), white #FFFFFF,
muted text #4D5A58, border #E2DED4.
- Amber only for primary buttons, active controls and source highlights,
  always with ink on top. Text highlight: amber at 32-50% opacity
- Headings Bricolage Grotesque, letter-spacing -0.02em, line-height 1.1.
  Body Inter 17px, line-height 1.65
- H1 64-88px desktop, 34-44px mobile. H2 36-60px. H3 30-36px
- 12-column grid, 24px gaps, max content width 1280px, gutters 48-64px
  desktop and 20px mobile, sections 112px vertical padding (80px mobile)
- Radius 8-12px, thin borders, very little shadow
- Small uppercase labels: 12px, 600, letter-spacing 0.12em, with an icon
- Buttons 48px high. Primary has a right arrow that moves 3px on hover
- Focus ring: 3px ink outline plus an amber outer ring
- No gradients as decoration, glassmorphism, emoji or stock photos

==================================================
3. HEADER
==================================================
Fixed. Transparent over the hero, solid paper with a border after it.
Logo and "Kuasha"; links Product #product, How it works #how-it-works,
Use cases #use-cases, FAQ #faq; button "Explore the demo" to #product.
Below 860px the links go in a Menu button. It closes on link click, Escape,
outside click and focus leaving; aria-expanded always matches.
Add a skip link to #product.

==================================================
4. HERO
==================================================
100svh high, min-height 640px (540px on short phones). Background fills it,
anchored to the bottom, object-position 60% 100%. Darken the lowest 160px
softly to ink so white controls stay readable.

Centred copy in the upper half:
- Eyebrow: YOUR AI-POWERED SECOND MEMORY
- H1, two lines: Clear answers / from foggy notes.
- Text: Capture notes, links and voice memos. Ask anything and get answers
  grounded in your own sources.
- Primary: Explore the demo -> #product. Secondary: How it works
  -> #how-it-works
- On load these fade up 16px one after another, 100ms apart

Bottom centre: plain white text "Scroll to clear the fog" with a down arrow,
no button background. Bottom right: "Pause motion", white on transparent ink
(50%), with a pause icon. It toggles to "Play motion" with a play icon.

Cable car:
- Thin SVG cable, #2f3b3a, across the full width at 67% of the hero height
  (74% on mobile), sagging 3% in the middle. Always at least 28px below the
  buttons: measure the buttons and lower the cable if needed
- Car 112px wide (80px mobile, 64px at 360px and below), hanging from the
  cable, which crosses the image 6% from its top, through the wheels
- Moves right to left in a 26s loop, follows the sag, sways 1.5 degrees

Letters: 28 small white Bengali letters (14 on mobile) from অআকখগমনরলসতপ
drift slowly over the lowest quarter on a canvas, opacity 0.2-0.5. Three
change every 500ms.

Hero below 600px wide:
- Buttons stacked, max 280px wide
- Show the picture only in the lowest 80% of the hero, object-position
  75% 100%, fading in at its top edge, over a sky gradient
  (#C2BFD6, #CDC2D2 24%, #E8CFCB), so text sits on clear sky, not trees
- Scroll cue left, pause as a 44px icon-only button right (keep its label
  for screen readers). They must never overlap, down to 320px

==================================================
5. SIGNATURE SCROLL: THE FOG LIFTS
==================================================
Native scrolling only, fully reversible. Structure, follow exactly:
- .track is 225svh high, z-index 2. Inside it .stage is sticky, top 0,
  100svh, and holds the hero, the fog canvas and the line of text
- #product follows with margin-top -100svh, z-index 1 and min-height 100svh,
  so it sits underneath and is revealed as .stage fades
- Pinned distance is 125svh. Progress p runs 0 to 1 over it

Timeline:
- 0.02-0.66 fog rises from the tea gardens to the top
- 0.36-0.52 hero text and buttons fade out (fully readable before this)
- 0.42-0.66 a soft fog veil fills the gaps
- 0.54-0.64 "Now ask. The fog lifts." fades in at the centre
- 0.76-0.86 that line fades out
- 0.78-0.98 the whole stage fades to 0, revealing the demo
- From 0.7 the stage ignores pointer events; at the end hide it

Fog: one canvas at one third of screen resolution. Create one soft puff
sprite in code with layered value noise, #F1F0EC, wispy irregular edges, no
visible circles. Draw 48 puffs (26 on mobile) with slow sideways drift.

One requestAnimationFrame loop for car, letters and fog. It stops completely
when the hero is offscreen, the tab is hidden or motion is paused. When
paused, scrolling still updates the fog.

Keyboard focus entering #product before the fog has cleared scrolls to
#product; keyboard focus returning to the hero scrolls to the top. Do this
only for :focus-visible, never for a mouse click or tap, or the page moves
before the tap lands and the button does nothing.

==================================================
6. PRODUCT DEMO (id="product")
==================================================
H2: Ask your notes. Check the source.
Text: Pick a collection, read the answer, then open a citation to see the
sentence behind it.

White workspace in a simple browser frame titled "kuasha — demo workspace",
three columns:
1. Library: three buttons with aria-pressed, icon, name and count. Icons:
   folder, document, microphone. Active one is pale amber #FCF1D8
2. User icon and "You asked", the question as H3, a divider, logo and
   "Kuasha answered", the answer with numbered citation buttons, then small
   text "Sample data only. No AI is running in this demo."
3. Source card: icon and type, title, excerpt, amber bar on the left edge

Choosing a collection swaps question and answer with a short fade and opens
source 1. Clicking a citation slides its source card in, grows the amber bar,
then sweeps the highlight across the sentence over 0.9s.
Below 860px: library becomes three equal-width tabs with icon above text, and
citations open a bottom drawer with <dialog>: Close button, Escape, backdrop
click, focus returns to the citation.

Data ([[ ]] is the highlighted sentence, ** ** is bold):

Launch planning (2 notes)
Q: What did we decide about the launch date?
A1: The team moved the launch to **Tuesday, 16 March**. (1)
A2: The extra week is for finishing the onboarding tests before anyone new
    signs up. (2)
S1: Meeting notes / Launch sync, 12 February / Present: Ira, Sam, Noor.
    [[We are moving the launch from 9 March to Tuesday, 16 March.]] Sam will
    update the announcement draft.
S2: Voice memo transcript / Ira, 14 February / Quick one before I forget.
    [[The extra week is so we can finish the onboarding tests before anyone
    new signs up.]] Noor has the list.

Onboarding research (2 notes)
Q: Where do new users get stuck?
A1: Several people stopped at **the import step** because they did not know
    which files were accepted. (1)
A2: The suggested fix is to show an example file on that screen. (2)
S1: Interview notes / Onboarding round two, 3 February / Sessions went well
    until setup. [[Several people paused at import and asked which file types
    would work.]] Nobody struggled with sign-in.
S2: Design note / Noor, 5 February / Small change to try first. [[Show one
    example file on the import screen.]] Test it again next round.

Team voice memos (2 transcripts)
Q: What do I need to send this week?
A1: Send Sam the **revised announcement** by Thursday. (1)
A2: Noor is also waiting for the list of interview quotes. (2)
S1: Voice memo transcript / After stand-up, 15 February / Note to self.
    [[Sam needs the revised announcement by Thursday.]] Keep it to one page.
S2: Voice memo transcript / Walking out, 16 February / Also, [[Noor is
    waiting for the list of interview quotes.]] Pull them from round two.

==================================================
7. HOW IT WORKS (id="how-it-works", white background)
==================================================
H2: From capture to clarity
Three rows split by thin lines. Left: number in a circle, H3, text. Right:
detailed product UI on a paper-coloured panel.

1 Capture: Drop in a note, paste a link or add a voice memo. It stays in its
own words.
UI: folder "Launch planning", "3 items"; rows with icons: Launch sync /
12 February; First-run checklists / onboarding.example; Ira, on the extra
week / 14 February with a small waveform and 0:08, amber border.

2 Ask: Type the question the way you would ask a colleague who was in the
room.
UI: question field "What did we decide about the launch date?" with an amber
caret, a "Launch planning" chip and an amber send button. The send button
WORKS: three pulsing dots for 0.7s, then the logo with "The team moved the
launch to Tuesday, 16 March. (1)" and "1 · Launch sync, 12 February".

3 Verify: Every claim carries a number. Open it and read the original
sentence yourself.
UI: that answer, joined by a short amber line to a source card with the
launch sentence highlighted.

==================================================
8. BENEFITS (paper background)
==================================================
H2: Built for remembering why

A. One place for what you know: Meeting notes, saved links and spoken
thoughts sit side by side, so one question can reach all three.
Visual, 8 columns wide: three white cards over a rounded crop of the misty
tea garden. One card left, two stacked right, not overlapping:
- Interview notes, 3 Feb: Onboarding round two. Sessions went well until
  setup. Several people paused at import and asked which file types would
  work. Nobody struggled with sign-in.
- Saved link, 10 Feb: First-run checklists that people finish,
  onboarding.example
- Voice memo, 14 Feb: Ira, on the extra week. A WORKING player: 44px
  play/pause button, waveform that fills amber as it plays, elapsed time,
  reset at the end, audio not preloaded. "Transcript" opens: Quick one before
  I forget. The extra week is so we can finish the onboarding tests before
  anyone new signs up. Noor has the list.
  Waveform bar heights: 16 22 19 18 10 10 4 11 19 18 17 14 18 13 19 15 21 11
  13 8 12 20 26 25 19 14 12 5 4 23 20 14 10 8

B. Answers that show their source: An answer is only as useful as your
ability to check it. Each sentence points back to where it came from.
Visual: very large type "People got stuck at import. (1)" with "import"
highlighted, joined by an amber line to a source card: Onboarding round two,
3 Feb, Sessions went well until setup. [[Several people paused at import and
asked which file types would work.]]

C. The decision, without the dig: Ask for the outcome and see the trail that
led to it, in order.
Visual: a full-width sagging cable that draws itself when seen, three
connected icon nodes, and the cable car hanging between nodes two and three:
- 2 February / Planned for 9 March / First plan
- 12 February / Moved to 16 March / Launch sync
- 14 February / Reason: finish the onboarding tests / Voice memo from Ira
  (amber node)
On mobile: a vertical connected timeline without the car.

==================================================
9. USE CASES (id="use-cases")
==================================================
Ink background with the tea garden showing faintly at the bottom.
H2: Three ways to use it
Left, 4 columns: accessible audience tabs with arrow keys, amber top line on
the active one. Right, 8 columns: white preview with a Collect list and an
Ask / Check panel (question, answer with citation, highlighted source, tip).
On mobile: three equal tabs above the preview, no descriptions.

Researchers: Turn a stack of sessions into findings you can defend.
Collect: Interview, participant 4 (note); First-run guidance paper (link);
Thoughts after session two (memo)
Q: Where did people get stuck during setup?
A: At the import step. People were not sure which files would work.
Source, Interview, participant 4: I did not know if it would take my PDF, so
I stopped there.
Tip: Open the quoted interview before it goes in the report.

Creative teams: Keep the brief, the references and the feedback in one
conversation.
Collect: Spring campaign brief (note); Colour references (link); Client
feedback call (memo)
Q: What did the client say about the colour direction?
A: Keep the warmth, and make the green quieter.
Source, Client feedback call: We love how warm it feels. The green is
shouting a little.
Tip: Read the exact feedback before the next round.

Busy professionals: Leave the meeting, record thirty seconds, find it on
Friday.
Collect: After the Monday stand-up (memo); Budget review (note); Supplier
comparison (link)
Q: What did I promise to send this week?
A: The revised budget, to Lena, by Friday.
Source, After the Monday stand-up: I told Lena she would have the revised
budget by Friday.
Tip: Open the memo and confirm who asked and by when.

==================================================
10. FAQ (id="faq")
==================================================
H2 on the left: Questions, answered plainly. Native <details> on the right.
Opening is a soft 0.3s height and fade transition; the open item gets a white
rounded background and its plus icon rotates 45 degrees.
- How would Kuasha work? In the concept, you add notes, links and voice
  memos. When you ask a question, it finds the relevant passages, writes a
  short answer and cites each one.
- Is there a real AI behind this demo? No. The questions, answers and notes
  are written in advance and run in your browser. The voice memo is a
  recording made with an AI voice.
- Can I upload my own notes? No. The demo has no upload, account, checkout or
  sign-up form.
- What if the sources do not answer a question? The intended behaviour is to
  say so rather than guess. This demo only offers questions its sample notes
  can answer.
- Is Kuasha a product I can buy? No. Kuasha is a fictional brand made for a
  design concept.

==================================================
11. FINAL CTA AND FOOTER
==================================================
CTA: H2 "Find clarity in what you already know.", button "Back to the demo"
-> #product, tea garden rising out of the paper colour at the bottom.
Footer, ink background, generous spacing: large logo with "Kuasha is the
Bengali word for mist. The idea is simple: ask, and let it clear."; the four
section links; a thin line; then "Kuasha is a fictional product. This site is
a design demo with sample data and an AI-generated voice memo." and a
"Back to top" link with an up arrow.

==================================================
12. RULES
==================================================
- Anything that looks clickable must work
- No invented customers, logos, testimonials, statistics, pricing, or privacy
  and security claims. No sign-up form, checkout or fake AI call
- Product visuals below the hero fade up 20px once when they enter the screen
- Reduced motion: no pinning, fog, cue, pause button or animation. Order is
  hero, the line "Now ask. The fog lifts.", then the demo
- If you write plain HTML, the page must read correctly without JavaScript
- Grid children that hold cards need minmax(0, 1fr) and min-width 0, so
  nothing widens the page at 320px
- Semantic headings, labelled controls, 44px touch targets, WCAG AA contrast

==================================================
13. CHECK BEFORE YOU FINISH
==================================================
If you can run a browser, test at 1440, 1024, 768, 390, 360 and 320px, with
normal and reduced motion:
- every link and button, six citations, drawer, menu, audience tabs, FAQ,
  send button, voice memo play, pause and end
- fog forwards and backwards with no long blank screen
- tapping a collection tab while the fog is still clearing
- no horizontal overflow, overlapping hero controls or console errors
- the car clears the buttons and the cable passes through its wheels
Look at screenshots of every section and fix what looks wrong.

Finish with a short summary and an honest list of what was and was not
tested. Never claim performance numbers you did not measure.
```
