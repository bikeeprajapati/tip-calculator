# ANSWERS.md

---

## 1. How to Run

No installation needed. Open `index.html` directly in any modern browser:

```bash
open index.html        # macOS
start index.html       # Windows
xdg-open index.html    # Linux
```

Or serve it locally:

```bash
python3 -m http.server 3000
# visit http://localhost:3000
```

The app is three plain files — `index.html`, `style.css`, `app.js` — with no
build step and no dependencies beyond Google Fonts (loaded from CDN; falls back
to system sans-serif if offline).

Deployed URL: https://bikeeprajapati.github.io/tip-calculator/

---

## 2. Stack & Design Choices

**Stack:** Vanilla HTML + CSS + JavaScript, separated into three files.

The task is a self-contained single-screen calculator. Pulling in React or Vue
would add bundler config and virtual DOM overhead with zero user-facing benefit
for an app this size. Vanilla JS gives full control, instant load, and files a
reviewer can open and read straight through. Separating HTML / CSS / JS also
makes each concern easy to navigate independently.

**Visual decision 1 — Two-column split (inputs left, results right)**

I put inputs and live results side-by-side rather than stacking them. Stacking
forces the user to scroll past the inputs to see results — they lose the
feedback loop that makes "live updating" feel real. With a side-by-side layout
both panels are simultaneously visible at all times, so typing a bill amount
and watching the per-person card update happens in a single glance. The results
panel uses a slightly darker background tone (`#111318` vs `#161920`) to signal
it's read-only output, not another input area. This affects the entire
`.card-inner` grid in `index.html`.

**Visual decision 2 — Per-person share as a high-contrast hero card**

The core job of a bill splitter is answering one question: *what do I owe?*
I pulled the per-person share out of the breakdown list and gave it its own
full-bleed card in acid green (`#c8f564`) on near-black. Your eye lands on the
answer before reading anything else. The secondary breakdown (bill, tip, grand
total) lives below in lower-contrast monospace type — readable but not
competing for attention. This is implemented as `.per-person-card` in
`style.css` and rendered first inside `renderResults()` in `app.js`.

---

## 3. Responsive & Accessibility

**Responsive behavior:**

On screens ≤ 600px (e.g. a 360px phone), the two-column grid collapses to a
single column via a `@media (max-width: 600px)` rule in `style.css`. Inputs
stack above results. The four tip preset buttons stay in a single row because
the labels (`10%` etc.) are short enough to fit at 360px without wrapping. The
per-person amount uses `clamp(2rem, 5vw, 2.6rem)` so it scales down on narrow
screens without overflowing. `inputmode="decimal"` and `inputmode="numeric"`
are set on each field so iOS and Android surface the right keyboard type.

On 1440px laptops the card is capped at `760px max-width` and centered. The
two columns have generous padding and nothing feels stretched.

**Accessibility — what I handled:**

- Every `<input>` has an explicit `aria-label`. The stepper and preset button
  groups use `role="group"` + `aria-label`.
- Preset buttons use `aria-pressed="true/false"` (the toggle button ARIA
  pattern) so screen readers announce active state without needing visual color
  as the only cue.
- Error messages sit in `<span role="alert" aria-live="polite">` elements
  directly below their field. They announce themselves to screen readers
  without the user needing to navigate to them.
- Tab order follows visual reading order: bill → presets → custom tip → people
  stepper → reset. All interactive elements are keyboard-operable.
- `Enter` in the bill field moves focus to the tip input; `Enter` in tip moves
  focus to the people input — removing the need to reach for Tab between the
  most-used fields.
- Color is never the *only* indicator of state: error fields change border
  color *and* gain a visible text message below them.

**Accessibility — what I knowingly skipped:**

I didn't debounce the `aria-live` region. Currently it announces on every
keystroke while the user is typing a bill amount, which would be noisy for
screen reader users. The correct fix is a 300–400 ms debounce before the live
region updates, balancing responsiveness with verbosity. I skipped it because
implementing a debounce that doesn't delay the *visual* update (which should be
instant) while delaying only the *spoken* announcement requires a small extra
layer I didn't have time to polish fully.

---

## 4. AI Usage

I used Claude (claude.ai) for the initial scaffolding of this project.

**What I asked:** Build a tip calculator matching the assessment brief —
live updates, tip presets, stepper for people, inline validation, reset button,
two-column layout with a results panel.

**What it gave me:** A working single-file `index.html` with HTML, CSS, and JS
all in one place.

**What I changed and why:**

The AI delivered everything in one file. I split it into `index.html`,
`style.css`, and `app.js` because a single-file dump is harder to read, harder
to diff in Git, and signals to a reviewer that no thought went into project
structure. Separating concerns is standard practice and I wanted the commit
history to reflect that — each file has a clear responsibility.

When I reviewed the AI output, I noticed it used a `<form>` with a submit
button as the interaction container. A form with a submit button is exactly
wrong for a live-updating calculator with no "calculate" button. I removed the
`<form>` wrapper entirely and rewired all interaction to `input` event listeners
on each field. This is a fundamental change to the interaction model, not a
style tweak — the brief explicitly requires updates to happen as the user types,
with no submit step.

---

## 5. Honest Gap

The weakest part of my submission is the mobile experience when the on-screen
keyboard is open.

On some Android devices the soft keyboard pushes the viewport up and can cover
the results panel, which sits below the inputs in the single-column mobile
layout. The user is typing a bill amount but can't see the live per-person
output — defeating the purpose of live updates.

My current mitigation is DOM order (results appear after inputs, so they're
below the fold and visible when the keyboard closes), but that's not good
enough. The brief calls this out explicitly: "mobile keyboard not covering the
result."

With another day I'd implement the `visualViewport` API fix:

```js
window.visualViewport.addEventListener('resize', () => {
  const keyboardOpen = window.visualViewport.height < window.innerHeight * 0.75;
  if (keyboardOpen) {
    document.getElementById('results-content')
      .scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
});
```

This detects when the visible height shrinks (keyboard appeared) and smoothly
scrolls the per-person result into view. It's a tested, reliable pattern on
both iOS and Android and would make the mobile experience as tight as the
desktop one.