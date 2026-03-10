# Privacy Policy — BeamJobs Resume Downloader

**Last updated:** March 10, 2026

## Overview

BeamJobs Resume Downloader ("the Extension") is a Chrome browser extension that extracts resume data from beam.jobs and renders it as a downloadable PDF document. This privacy policy describes how the Extension handles user data.

## Data Collection

**The Extension does not collect, transmit, or store any personal data externally.**

All data processing occurs entirely within your browser. No information is sent to any external server, third-party service, or analytics platform.

## Data Handling

### What data is accessed

When you click "Extract & Preview" on a beam.jobs resume page, the Extension reads the following from the page DOM:
- Name and job title
- Contact information (email, phone, location, LinkedIn, GitHub)
- Work experience entries
- Education entries
- Skills and certifications
- Projects
- Career objective

### How data is processed

1. Resume data is extracted from the beam.jobs page DOM via a content script
2. The extracted data is temporarily stored in `chrome.storage.local` (local browser storage only)
3. A preview page renders the data as a formatted A4 document
4. The temporary data is **immediately deleted** from `chrome.storage.local` after the preview page loads

### Data retention

**None.** The Extension does not retain any resume data after the preview page is opened. No data persists between sessions.

## Permissions

| Permission | Purpose |
|---|---|
| `activeTab` | Access the current beam.jobs tab to extract resume content |
| `scripting` | Inject content script to read resume data from the page |
| `downloads` | Facilitate PDF download via browser print dialog |
| `storage` | Temporarily pass data from popup to preview page (deleted immediately) |
| `beam.jobs` host | Required to detect and extract resumes on beam.jobs |

## Third-Party Services

The Extension does not use any third-party services, APIs, analytics tools, or tracking mechanisms.

## Open Source

The Extension is open source. You can review the complete source code at:
https://github.com/syrex1013/BeamJobCVDownloader

## Changes to This Policy

Any changes to this privacy policy will be reflected in the GitHub repository and updated in the Chrome Web Store listing.

## Contact

For questions about this privacy policy or the Extension, please open an issue on GitHub:
https://github.com/syrex1013/BeamJobCVDownloader/issues
