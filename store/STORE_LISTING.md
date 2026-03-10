# Chrome Web Store Listing — BeamJobCVDownloader

## Extension Name
BeamJobs Resume Downloader

## Short Description (132 chars max)
Download your beam.jobs resume as a pixel-perfect A4 PDF. Smart page splitting, two-column layout, one-click export.

## Detailed Description

🚀 BeamJobs Resume Downloader — Export Your Resume as a Perfect PDF

Tired of screenshots and broken formatting? This extension extracts your resume directly from beam.jobs and renders it as a beautifully formatted, print-ready A4 PDF.

━━━━━━━━━━━━━━━━━━━━━━━━━━━
✨ KEY FEATURES
━━━━━━━━━━━━━━━━━━━━━━━━━━━

▸ ONE-CLICK EXTRACTION
Hit the button on any beam.jobs resume page and get an instant preview. No copy-pasting, no reformatting, no existential dread.

▸ PIXEL-PERFECT A4 LAYOUT
Professional two-column design with your work experience on the left and education, skills, and certifications on the right. Looks like you hired a designer.

▸ SMART PAGE SPLITTING
Our algorithm measures every element on the page so breaks never land in the middle of a section or entry. Section titles are never orphaned at the bottom of a page.

▸ INTELLIGENT COLUMN REFLOW
When your sidebar content (education, skills) ends but your work experience keeps going, the remaining sections automatically reflow to full-width — no wasted space.

▸ DOWNLOAD OR PRINT
Save as PDF through your browser's print dialog, or send it straight to your printer. Both buttons actually work.

━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 HOW TO USE
━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Navigate to your resume on beam.jobs
2. Click the BeamJobs Downloader extension icon
3. Click "Extract & Preview"
4. Review your formatted resume
5. Click "Download PDF" or "Print"
6. Done! Your resume is ready.

━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔒 PRIVACY
━━━━━━━━━━━━━━━━━━━━━━━━━━━

• All processing happens locally in your browser
• No data is sent to any external server
• No analytics, no tracking, no ads
• Resume data is stored temporarily in chrome.storage.local and deleted immediately after preview loads
• Open source: https://github.com/syrex1013/BeamJobCVDownloader

━━━━━━━━━━━━━━━━━━━━━━━━━━━

This extension only works on beam.jobs resume pages. It requires access to beam.jobs to read your resume content for extraction.

If you find this useful, leave a review! If you find a bug, open an issue on GitHub. If you find inner peace, let us know how you did it.

## Category
Productivity

## Language
English

## Website
https://github.com/syrex1013/BeamJobCVDownloader

## Single Purpose Description (for Chrome Web Store review)
This extension extracts resume data from beam.jobs pages and renders it as a formatted, downloadable A4 PDF document with smart page splitting.

## Permission Justifications

### activeTab
Required to access the current beam.jobs tab to extract resume content when the user clicks the extension button.

### scripting
Required to inject the content script that reads resume data from the beam.jobs DOM.

### downloads
Used to facilitate PDF download through the browser's print-to-PDF functionality.

### storage
Temporarily stores extracted resume data in chrome.storage.local to pass it from the popup to the preview page. Data is deleted immediately after the preview loads.

### Host permissions (beam.jobs)
Required to run the content script on beam.jobs pages to detect and extract resume content.
