/* content.js — BeamJobsDownloader
   This content script runs on Beam.jobs pages.
   Currently acts as a passive observer — all heavy lifting is done
   via chrome.scripting.executeScript from popup.js.
   Reserved for future features like auto-detection badges, etc.
*/

(function () {
  'use strict';

  // Signal to popup that content script is alive on this page
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === 'PING') {
      sendResponse({ alive: true });
    }
    if (msg.type === 'CHECK_RESUME') {
      const el = document.querySelector('app-shared-standout-resume-template');
      sendResponse({ found: !!el });
    }
  });
})();
