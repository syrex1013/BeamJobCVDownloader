/* popup.js — BeamJobsDownloader v3.0 — Direct DOM targeting from real HTML analysis */

const statusCard   = document.getElementById('statusCard');
const statusDot    = document.getElementById('statusDot');
const statusMsg    = document.getElementById('statusMsg');
const btnExtract   = document.getElementById('btnDownload');
const btnLabel     = document.getElementById('btnLabel');
const spinner      = document.getElementById('spinner');
const progressWrap = document.getElementById('progressWrap');

function setStatus(type, msg) {
  statusCard.className  = 'status-card ' + type;
  statusDot.className   = 'status-dot '  + type;
  statusMsg.textContent = msg;
}
function setLoading(on) {
  btnExtract.disabled    = on;
  spinner.className      = on ? 'spinner visible' : 'spinner';
  btnLabel.textContent   = on ? 'Extracting…' : '⬇  Extract Resume';
  progressWrap.className = on ? 'progress-bar-wrap visible' : 'progress-bar-wrap';
}
async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

async function checkForResume() {
  const tab = await getActiveTab();
  if (!tab) { setStatus('error', 'No active tab found.'); return; }
  const url = tab.url || '';
  if (!url.includes('beam.jobs') && !url.includes('beamjobs.com')) {
    setStatus('warning', 'Not on Beam.jobs — navigate to a resume page first.');
    btnExtract.disabled = true; return;
  }
  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => !!document.querySelector('app-shared-standout-resume-template')
    });
    if (result) {
      setStatus('found', 'Resume detected — ready to extract.');
      btnExtract.disabled = false;
    } else {
      setStatus('warning', 'On Beam.jobs but no resume found. Open a resume preview page.');
      btnExtract.disabled = true;
    }
  } catch {
    setStatus('error', 'Cannot access this page. Refresh and try again.');
    btnExtract.disabled = true;
  }
}

btnExtract.addEventListener('click', async () => {
  const tab = await getActiveTab();
  if (!tab) return;
  setLoading(true);
  setStatus('loading', 'Parsing resume…');
  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: scrapeResume
    });
    if (!result.ok) { setStatus('error', result.err || 'Parse failed.'); setLoading(false); return; }
    openPreview(result.data);
    setStatus('found', 'Done! Use the buttons in the preview window.');
    setLoading(false);
  } catch (e) {
    setStatus('error', 'Error: ' + e.message);
    setLoading(false);
  }
});

/* ── Open preview page ─────────────────────────────────────────────────────── */
function openPreview(d) {
  chrome.storage.local.set({ resumeData: d }, () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('preview.html') });
  });
}

/* ══════════════════════════════════════════════════════════════════════════════
   DOM SCRAPER — injected into beam.jobs page
   Targets exact selectors from the real HTML structure
══════════════════════════════════════════════════════════════════════════════ */
function scrapeResume() {
  try {
    const root = document.querySelector('app-shared-standout-resume-template');
    if (!root) return { ok: false, err: 'Template not found.' };

    /* text from a .ql-editor container */
    const qt = el => el ? (el.querySelector('.ql-editor') || el).innerText.trim() : '';

    /* bullets from a .ql-editor */
    const qb = el => {
      const ed = el && el.querySelector('.ql-editor');
      if (!ed) return [];
      return [...ed.querySelectorAll('li')].map(li => li.innerText.trim()).filter(Boolean);
    };

    /* ── Name & title ── */
    const name     = qt(root.querySelector('.contact-info-full-name'));
    const jobTitle = qt(root.querySelector('.job-title'));

    /* ── Contact fields ── */
    const contact = [];
    root.querySelectorAll('app-shared-contact-info-renderer app-shared-resume-field').forEach(f => {
      const text = qt(f);
      if (!text) return;
      const icon = f.querySelector('fa-icon svg');
      const ic   = icon ? (icon.getAttribute('data-icon') || '') : '';
      let type = 'other';
      if (ic.includes('envelope'))      type = 'email';
      else if (ic.includes('phone'))    type = 'phone';
      else if (ic.includes('map'))      type = 'location';
      else if (ic.includes('linkedin')) type = 'linkedin';
      else if (ic.includes('github'))   type = 'github';
      contact.push({ type, value: text });
    });

    /* ── Left column ── */
    const leftCol = root.querySelector('app-shared-resume-column.left-column');

    /* Work experience — each hostsection="work-experience" group (not the header) */
    const workExperience = [];
    if (leftCol) {
      leftCol.querySelectorAll('[hostsection="work-experience"]').forEach(grp => {
        /* skip the section header group */
        if (grp.getAttribute('hostid') === 'workExperience--sectionHeader') return;
        const fields = grp.querySelectorAll('app-shared-resume-field');
        let title = '', company = '', dates = '', location = '', bullets = [];
        fields.forEach(f => {
          const fid  = f.getAttribute('fieldid');
          const icon = f.querySelector('fa-icon svg');
          const ic   = icon ? (icon.getAttribute('data-icon') || '') : '';
          if (fid === 'job-title')         title    = qt(f);
          else if (fid === 'company')      company  = qt(f);
          else if (fid === 'responsibilities') bullets = qb(f);
          else if (fid === 'dates' || ic.includes('calendar')) {
            const s = f.querySelector('span.ng-star-inserted');
            dates = s ? s.innerText.trim() : qt(f);
          }
          else if (fid === 'location' || ic.includes('map')) location = qt(f);
        });
        if (title || company) workExperience.push({ title, company, dates, location, bullets });
      });
    }

    /* Projects */
    const projects = [];
    if (leftCol) {
      leftCol.querySelectorAll('[hostsection="projects"]').forEach(grp => {
        if (grp.getAttribute('hostid') === 'projects--sectionHeader') return;
        const fields = [...grp.querySelectorAll('app-shared-resume-field')];
        let title = '';
        let bullets = [];
        fields.forEach(f => {
          const fid = f.getAttribute('fieldid');
          if (fid === 'responsibilities') { bullets = qb(f); return; }
          const t = qt(f);
          if (t && !title) title = t;
        });
        if (title) projects.push({ title, bullets });
      });
    }

    /* ── Right column ── */
    const rightCol = root.querySelector('app-shared-resume-column.right-column');

    /* Career objective */
    let objective = '';
    if (rightCol) {
      const objRenderer = rightCol.querySelector('app-shared-objective-renderer');
      if (objRenderer) {
        objRenderer.querySelectorAll('app-shared-resume-field').forEach(f => {
          const t = qt(f);
          if (t && t.length > 30 && t !== 'Career Objective' && t !== 'Objective') objective = t;
        });
      }
    }

    /* Education */
    const education = [];
    if (rightCol) {
      rightCol.querySelectorAll('[hostsection="education"]').forEach(grp => {
        if (grp.getAttribute('hostid') === 'education--sectionHeader') return;
        const fields = [...grp.querySelectorAll('app-shared-resume-field')];
        const texts  = [];
        let date = '', location = '';
        fields.forEach(f => {
          const icon = f.querySelector('fa-icon svg');
          const ic   = icon ? (icon.getAttribute('data-icon') || '') : '';
          if (ic.includes('calendar')) {
            const s = f.querySelector('span.ng-star-inserted');
            date = s ? s.innerText.trim() : qt(f);
          } else if (ic.includes('map')) {
            location = qt(f);
          } else {
            const t = qt(f);
            if (t) texts.push(t);
          }
        });
        const degree   = texts[0] || '';
        const field    = texts[1] || '';
        const school   = texts[2] || '';
        if (degree || field || school) education.push({ degree, field, school, date, location });
      });
    }

    /* Skills */
    const skills = [];
    if (rightCol) {
      rightCol.querySelectorAll('app-shared-skills-renderer .ql-editor li').forEach(li => {
        const t = li.innerText.trim();
        if (t) skills.push(t);
      });
    }

    /* Certifications */
    const certifications = [];
    if (rightCol) {
      rightCol.querySelectorAll('app-shared-certifications-renderer .ql-editor li').forEach(li => {
        const t = li.innerText.trim();
        if (t) certifications.push(t);
      });
    }

    return { ok: true, data: { name, jobTitle, contact, workExperience, projects, objective, education, skills, certifications } };
  } catch(e) {
    return { ok: false, err: e.message };
  }
}

checkForResume();
