# 📄 BeamJobCVDownloader

> Because copy-pasting your resume into a Word doc at 2 AM is a crime against humanity.

A Chrome extension that extracts resumes from [beam.jobs](https://beam.jobs) and turns them into beautifully formatted, print-ready PDFs — complete with smart page splitting that *doesn't* guillotine your work experience in half.

---

## ✨ Features

- **One-Click Extract** — Hit the button, get your resume. No PhD required.
- **Pixel-Perfect A4 Layout** — Two-column design that actually looks like you paid a designer (you didn't).
- **Smart Page Splitting** — Our algorithm measures every DOM element so page breaks never land in the middle of your "Senior Principal Staff Engineer" title.
- **Column Reflow** — When the sidebar runs out of content, remaining sections go full-width instead of leaving an awkward empty column like an introvert at a party.
- **Consistent Page Padding** — Every continuation page gets a proper top margin. We're civilized here.
- **Download PDF & Print** — Both buttons work. Yes, *both*. Revolutionary, we know.
- **CSP Compliant** — No inline scripts, no blob URLs, no angry browser console errors. Just vibes.

## 🚀 Installation

1. Download `ext.zip` from the [latest release](../../releases/latest)
2. Unzip it somewhere you won't accidentally delete
3. Open `chrome://extensions/` in Chrome
4. Enable **Developer mode** (top right toggle)
5. Click **Load unpacked** and select the unzipped folder
6. Navigate to a resume on [beam.jobs](https://beam.jobs)
7. Click the extension icon → **Extract & Preview**
8. Marvel at your beautiful resume. You're welcome.

## 🏗️ How It Works

```
beam.jobs page
      │
      ▼
  content.js          ← detects resume on page
      │
      ▼
   popup.js           ← scrapes DOM, extracts structured data
      │
      ▼
chrome.storage.local  ← temporary data shuttle (cleaned up after use)
      │
      ▼
  preview.html/js     ← renders resume, splits pages, handles print
      │
      ▼
   Your PDF 🎉
```

### The Page Splitting Algorithm (for the nerds)

1. Render all resume content into a hidden measurement container at A4 width
2. Convert 297mm to actual CSS pixels using a ruler element (because browsers are weird)
3. Query every `.entry`, `.sec-ttl`, and `.resume-header` element for real DOM positions
4. Walk through elements — if anything straddles a page boundary, add padding to push it to the next page
5. Orphan protection: section titles near the bottom of a page get bumped to the next page
6. Slice the padded content into individual A4-height page divs with `overflow: hidden`
7. Print uses the same pre-split pages — no more CSS Grid fragmentation nightmares

## 📁 Project Structure

```
├── manifest.json    # Extension config (Manifest V3)
├── popup.html       # Extension popup UI
├── popup.js         # Popup logic + DOM scraping
├── content.js       # Content script (resume detection)
├── preview.html     # Resume preview page + all CSS
├── preview.js       # Rendering engine + page splitting
├── icons/           # Extension icons (16/32/48/128)
└── ext.zip          # Ready-to-install extension package
```

## 🤝 Contributing

Found a bug? Resume coming out sideways? Open an issue.

Want to add support for more resume sites? PRs welcome. Bonus points if your commit messages are funny.

## ⚠️ Disclaimer

This extension is not affiliated with beam.jobs. We just think their resumes deserve better than a screenshot.

No resumes were harmed in the making of this extension. Several developers were, however, mildly frustrated by Chrome's Content Security Policy.

## 📝 License

MIT — Do whatever you want. Just don't blame us if your resume prints on 47 pages.

---

*Built with frustration, caffeine, and an unreasonable number of `getBoundingClientRect()` calls.*
