/* preview.js — BeamJobsDownloader
   Renders resume data from chrome.storage.local into paged A4 layout.
   Handles Download PDF and Print buttons.
   Smart page splitting: renders all content first, then uses actual DOM
   positions to push elements that straddle page boundaries to the next page. */

(function () {
  'use strict';

  /* ── SVG icons ──────────────────────────────────────────────────────────── */
  var SVG = {
    email:    '<svg width="10" height="10" viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/></svg>',
    phone:    '<svg width="10" height="10" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z"/></svg>',
    location: '<svg width="8" height="10" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/></svg>',
    linkedin: '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
    github:   '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>',
    cal:      '<svg width="10" height="10" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/></svg>',
    pin:      '<svg width="8" height="10" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"/></svg>',
  };

  /* ── Helpers ────────────────────────────────────────────────────────────── */
  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ── Build full resume HTML (single flow) ──────────────────────────────── */
  function buildResumeHTML(d) {
    var contactRow = '';
    if (d.contact) {
      d.contact.forEach(function (c) {
        var ico = SVG[c.type] || '';
        contactRow += '<span class="ci">' + ico + '<span>' + esc(c.value) + '</span></span>';
      });
    }

    /* ── LEFT COLUMN ── */
    var left = '';

    if (d.workExperience && d.workExperience.length) {
      left += '<div class="sec"><div class="sec-ttl">Work Experience</div>';
      d.workExperience.forEach(function (j) {
        left += '<div class="entry">';
        left += '<div class="erow"><span class="etitle">' + esc(j.title) + '</span>';
        if (j.dates || j.location) {
          left += '<span class="emeta">';
          if (j.dates) left += SVG.cal + ' ' + esc(j.dates);
          if (j.dates && j.location) left += ' &nbsp; ';
          if (j.location) left += SVG.pin + ' ' + esc(j.location);
          left += '</span>';
        }
        left += '</div>';
        if (j.company) left += '<div class="ecomp">' + esc(j.company) + '</div>';
        if (j.bullets && j.bullets.length) {
          left += '<ul>' + j.bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
        }
        left += '</div>';
      });
      left += '</div>';
    }

    if (d.projects && d.projects.length) {
      left += '<div class="sec"><div class="sec-ttl">Projects</div>';
      d.projects.forEach(function (p) {
        left += '<div class="entry"><div class="etitle">' + esc(p.title) + '</div>';
        if (p.bullets && p.bullets.length) {
          left += '<ul>' + p.bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
        }
        left += '</div>';
      });
      left += '</div>';
    }

    /* ── RIGHT COLUMN ── */
    var right = '';

    if (d.objective) {
      right += '<div class="sec"><div class="sec-ttl">Career Objective</div>';
      right += '<div class="obj-txt">' + esc(d.objective) + '</div></div>';
    }

    if (d.education && d.education.length) {
      right += '<div class="sec"><div class="sec-ttl">Education</div>';
      d.education.forEach(function (ed) {
        right += '<div class="entry">';
        if (ed.degree) right += '<div class="etitle">' + esc(ed.degree) + '</div>';
        if (ed.field) right += '<div class="efield">' + esc(ed.field) + '</div>';
        if (ed.school) right += '<div class="ecomp">' + esc(ed.school) + '</div>';
        if (ed.date) right += '<div class="emeta">' + SVG.cal + ' ' + esc(ed.date) + '</div>';
        if (ed.location) right += '<div class="emeta">' + SVG.pin + ' ' + esc(ed.location) + '</div>';
        right += '</div>';
      });
      right += '</div>';
    }

    if (d.skills && d.skills.length) {
      right += '<div class="sec"><div class="sec-ttl">Skills</div>';
      right += '<ul class="sk-list">' + d.skills.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>';
      right += '</div>';
    }

    if (d.certifications && d.certifications.length) {
      right += '<div class="sec"><div class="sec-ttl">Certifications</div>';
      right += '<ul class="sk-list">' + d.certifications.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>';
      right += '</div>';
    }

    return '<div class="resume-header">' +
      '<div id="rname">' + esc(d.name) + '</div>' +
      (d.jobTitle ? '<div id="rjobtitle">' + esc(d.jobTitle) + '</div>' : '') +
      '<div id="rcontact">' + contactRow + '</div>' +
      '</div>' +
      '<div class="resume-body">' +
      '<div class="col-left">' + left + '</div>' +
      '<div class="col-right">' + right + '</div>' +
      '</div>';
  }

  /* ── Smart page splitting using actual DOM measurements ────────────────── */
  function renderWithPageSplit(d) {
    var wrap = document.getElementById('wrap');
    var measure = document.getElementById('measure');

    // Step 1: Render everything in a hidden measurement page at A4 width
    var fullHTML = buildResumeHTML(d);
    var measPage = document.createElement('div');
    measPage.className = 'page';
    measPage.style.height = 'auto';
    measPage.style.overflow = 'visible';
    measPage.innerHTML = fullHTML;
    measure.appendChild(measPage);

    // Force layout
    var totalHeight = measPage.getBoundingClientRect().height;

    // Convert A4 height (297mm) to pixels in the current rendering context
    var ruler = document.createElement('div');
    ruler.style.cssText = 'position:absolute;width:297mm;height:297mm;visibility:hidden;';
    document.body.appendChild(ruler);
    var A4_H = ruler.getBoundingClientRect().height;
    document.body.removeChild(ruler);

    // ~10mm top padding on continuation pages
    var PAGE_PAD = Math.round(A4_H * 10 / 297);

    // Column reflow: if right column content is much shorter than left,
    // move excess left-column sections to a full-width area below the grid.
    if (totalHeight > A4_H + 2) {
      var colLeft = measPage.querySelector('.col-left');
      var colRight = measPage.querySelector('.col-right');

      if (colLeft && colRight) {
        // Measure actual content height of the right column
        var crRect = colRight.getBoundingClientRect();
        var rightSecs = colRight.querySelectorAll('.sec');
        var rightContentBottom = crRect.top;
        for (var rs = 0; rs < rightSecs.length; rs++) {
          var rsBot = rightSecs[rs].getBoundingClientRect().bottom;
          if (rsBot > rightContentBottom) rightContentBottom = rsBot;
        }
        var rightContentH = rightContentBottom - crRect.top;

        // Collect direct-child .sec elements of the left column
        var clRect = colLeft.getBoundingClientRect();
        var leftSecs = [];
        for (var ci = 0; ci < colLeft.children.length; ci++) {
          if (colLeft.children[ci].classList.contains('sec')) leftSecs.push(colLeft.children[ci]);
        }

        // Find left sections that START below right column content
        var overflow = [];
        for (var ls = 0; ls < leftSecs.length; ls++) {
          var lsTop = leftSecs[ls].getBoundingClientRect().top - clRect.top;
          if (lsTop >= rightContentH - 10) {
            overflow.push(leftSecs[ls]);
          }
        }

        // Move overflow sections to full-width (keep at least one section in grid)
        if (overflow.length > 0 && overflow.length < leftSecs.length) {
          var overflowDiv = document.createElement('div');
          overflowDiv.className = 'full-width-overflow';
          for (var oi = 0; oi < overflow.length; oi++) {
            colLeft.removeChild(overflow[oi]);
            overflowDiv.appendChild(overflow[oi]);
          }
          var rb = measPage.querySelector('.resume-body');
          rb.parentNode.insertBefore(overflowDiv, rb.nextSibling);
          fullHTML = measPage.innerHTML;
          totalHeight = measPage.getBoundingClientRect().height;
        }
      }
    }

    // Step 2: If fits in one page, just render directly
    if (totalHeight <= A4_H + 2) {
      measure.removeChild(measPage);
      wrap.innerHTML = '';
      var page = document.createElement('div');
      page.className = 'page';
      page.style.minHeight = A4_H + 'px';
      page.innerHTML = fullHTML;
      wrap.appendChild(page);
      if (d.name) document.title = d.name + ' \u2014 Resume';
      return;
    }

    // Step 3: Content overflows — find all breakable elements and their positions.
    // Only protect individual .entry and .sec-ttl elements (NOT whole .sec sections)
    // so sections can break BETWEEN entries, maximizing page space.
    var pageTop = measPage.getBoundingClientRect().top;

    var breakables = [];
    var entries = measPage.querySelectorAll('.entry, .sec-ttl, .resume-header');
    for (var i = 0; i < entries.length; i++) {
      var el = entries[i];
      var rect = el.getBoundingClientRect();
      var isSectionTitle = el.classList.contains('sec-ttl');
      breakables.push({
        top: rect.top - pageTop,
        bottom: rect.bottom - pageTop,
        height: rect.height,
        isSectionTitle: isSectionTitle
      });
    }

    // Step 4: Walk through breakables and find where page boundaries fall.
    // For each element that straddles a boundary, record the padding needed
    // to push it to the next page. We accumulate padding offsets.
    var paddings = []; // { index, pad } — extra space to add before element[index]
    var accumulated = 0; // total padding added so far

    var pageNum = 1;
    for (var i = 0; i < breakables.length; i++) {
      var b = breakables[i];
      var adjustedTop = b.top + accumulated;
      var adjustedBottom = b.bottom + accumulated;
      var pageBoundary = pageNum * A4_H;

      // Does this element straddle the page boundary?
      if (adjustedTop < pageBoundary && adjustedBottom > pageBoundary + 1) {
        var pad = pageBoundary - adjustedTop + PAGE_PAD;
        paddings.push({ index: i, pad: pad });
        accumulated += pad;
        pageNum++;
      }
      // If this is a section title near the bottom of a page (less than 60px left),
      // push it to the next page to avoid orphaned titles
      else if (b.isSectionTitle) {
        var remaining = pageBoundary - adjustedBottom;
        if (remaining >= 0 && remaining < 60) {
          var pad = pageBoundary - adjustedTop + PAGE_PAD;
          paddings.push({ index: i, pad: pad });
          accumulated += pad;
          pageNum++;
        }
      }

      // Advance pageNum if we've passed the current boundary
      var currentBottom = b.bottom + accumulated;
      while (currentBottom > pageNum * A4_H + 1) {
        pageNum++;
      }
    }

    // Total pages needed
    var finalHeight = totalHeight + accumulated;
    var numPages = Math.ceil(finalHeight / A4_H);

    // Step 5: Clean up measurement, render the real pages
    measure.removeChild(measPage);

    // Render with a single continuous page that uses padding to create breaks
    wrap.innerHTML = '';

    // Re-render into a fresh page to apply paddings
    var realPage = document.createElement('div');
    realPage.className = 'page';
    realPage.style.height = 'auto';
    realPage.style.overflow = 'visible';
    realPage.innerHTML = fullHTML;
    wrap.appendChild(realPage);

    // Apply paddings to the actual DOM elements (selector must match measurement)
    var realEntries = realPage.querySelectorAll('.entry, .sec-ttl, .resume-header');
    for (var p = 0; p < paddings.length; p++) {
      var pi = paddings[p];
      if (pi.index < realEntries.length) {
        var el = realEntries[pi.index];
        var existing = parseFloat(getComputedStyle(el).paddingTop) || 0;
        el.style.paddingTop = (existing + pi.pad) + 'px';
      }
    }

    // Step 6: Now slice the single tall page into individual A4-height page divs
    var realHeight = realPage.getBoundingClientRect().height;
    var totalPages = Math.ceil(realHeight / A4_H);

    if (totalPages <= 1) {
      realPage.style.minHeight = A4_H + 'px';
      if (d.name) document.title = d.name + ' \u2014 Resume';
      return;
    }

    // Grab the padded HTML before removing (this has correct padding for page breaks)
    var paddedHTML = realPage.innerHTML;

    // Remove the single continuous page and create individual page slices for screen
    wrap.removeChild(realPage);

    for (var pg = 0; pg < totalPages; pg++) {
      var pageDiv = document.createElement('div');
      pageDiv.className = 'page screen-page';
      pageDiv.style.height = A4_H + 'px';
      pageDiv.style.overflow = 'hidden';
      pageDiv.style.position = 'relative';

      var innerDiv = document.createElement('div');
      innerDiv.style.position = 'relative';
      innerDiv.style.top = (-pg * A4_H) + 'px';
      innerDiv.innerHTML = paddedHTML;
      pageDiv.appendChild(innerDiv);
      wrap.appendChild(pageDiv);

      // Visual gap between pages
      if (pg < totalPages - 1) {
        var gap = document.createElement('div');
        gap.className = 'page-gap';
        wrap.appendChild(gap);
      }
    }

    if (d.name) document.title = d.name + ' \u2014 Resume';
  }

  /* ── Button handlers ───────────────────────────────────────────────────── */
  document.getElementById('btn-dl').addEventListener('click', function () {
    window.focus();
    window.print();
  });

  document.getElementById('btn-print').addEventListener('click', function () {
    window.focus();
    window.print();
  });

  /* ── Load data and render ──────────────────────────────────────────────── */
  chrome.storage.local.get('resumeData', function (result) {
    if (!result.resumeData) {
      document.getElementById('wrap').innerHTML =
        '<div style="color:#ef4444;text-align:center;padding:80px 20px;font-size:16px;">' +
        'No resume data found. Please use the extension popup to extract a resume first.</div>';
      return;
    }
    renderWithPageSplit(result.resumeData);
    chrome.storage.local.remove('resumeData');
  });

})();
