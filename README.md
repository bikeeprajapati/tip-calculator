# SplitEasy — Tip Calculator & Bill Splitter

A single-screen, live-updating tip calculator and bill splitter.
Built with vanilla HTML, CSS, and JavaScript — no framework, no build step.

**Live Demo:** https://bikeeprajapati.github.io/tip-calculator/

---

## How to Run

### Option 1 — Live (no setup)

Open directly in your browser:
https://bikeeprajapati.github.io/tip-calculator/

### Option 2 — Run locally (simplest)

```bash
open index.html          # macOS
start index.html         # Windows
xdg-open index.html      # Linux
```

No server needed. Just open the file in any modern browser.

### Option 3 — Local dev server

```bash
# Python (comes pre-installed on macOS / Linux):
python3 -m http.server 3000
# Then open: http://localhost:3000

# Or with Node.js:
npx serve .
```

### Requirements

- A modern browser — Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- No Node.js, npm, or build tools required

---

## Project Structure

```
tip-calculator/
├── index.html    ← page structure and markup only
├── style.css     ← all visual styles and responsive rules
├── app.js        ← all logic: state, validation, rendering
├── README.md     ← this file
└── ANSWERS.md    ← assessment Q&A
```

---

## Features

- Live updates on every keystroke — no calculate button
- Tip presets (10 / 15 / 20 / 25%) with active highlight
- Custom tip % input (deactivates preset when changed)
- Stepper +/− buttons for number of people
- Inline validation with smooth error appear/disappear
- Paste sanitization (strips `Rs`, `$`, commas, letters)
- Enter key moves focus: bill → tip → people
- Full keyboard navigation + screen reader ARIA labels
- Responsive from 360px mobile to 1440px desktop
- Reset returns app to clean state, refocuses bill input
