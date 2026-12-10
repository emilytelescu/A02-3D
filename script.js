// Fallback data used if opened directly via file:// where fetch() may be blocked by CORS
const FALLBACK_DATA = {
  brand: {
    name: 'VESTIGE',
    tagline: 'The New Way To Antique',
    established: 'Est. 2026 — Digital Archival & Provenance Studio',
    heroDescription:
      'Preserving historical craftsmanship in high-resolution spatial detail. Inspect form, patina, and joinery from any angle.',
    artifactCode: 'ARC-36691-001',
    artifactTitle: 'Archival Study No. 001'
  },
  breakdownPrimary: {
    title: 'Feature Breakdown',
    items: [
      {
        id: 'form',
        label: '01. Silhouette & Proportion',
        detail: 'Balanced classical proportions captured at sub-millimeter photogrammetry precision.',
        orbit: '25deg 75deg 105%'
      },
      {
        id: 'surface',
        label: '02. Patina & Surface',
        detail: 'Authentic aged finish preserving subtle wear, grain, and natural tonal variation.',
        orbit: '-45deg 68deg 95%'
      },
      {
        id: 'craft',
        label: '03. Structural Craft',
        detail: 'Traditional assembly details documented without physical handling or restoration.',
        orbit: '135deg 80deg 105%'
      },
      {
        id: 'provenance',
        label: '04. Archival Provenance',
        detail: 'Cataloged with verified dimensions, origin notes, and conservation history.',
        orbit: '0deg 90deg 115%'
      }
    ]
  },
  breakdownSecondary: {
    title: 'Feature Breakdown',
    items: [
      {
        id: 'lighting',
        label: 'Neutral Museum Lighting',
        detail: 'Calibrated tone mapping reveals true material color without harsh reflections.',
        orbit: '60deg 72deg 98%'
      },
      {
        id: 'geometry',
        label: 'True-Scale Geometry',
        detail: 'Modeled to exact physical dimensions for accurate spatial and AR placement.',
        orbit: '-110deg 75deg 102%'
      },
      {
        id: 'inspection',
        label: 'Non-Invasive Study',
        detail: 'Examine delicate undersides and recessed details safely in digital space.',
        orbit: '180deg 60deg 110%'
      }
    ]
  },
  about: {
    title: 'ABOUT',
    paragraphs: [
      'Vestige bridges traditional antique curation with quiet digital preservation. Each object in our collection is digitized using neutral lighting and museum-grade archival standards.',
      'Designed for collectors, historians, and studios, our viewer lets you study authentic patina and form without glass cases or travel.'
    ],
    cardLabel: 'FEATURES MODEL'
  },
  explore: {
    title: 'Explore Model',
    subtitle: 'Select an archival camera study or search notes to inspect specific details of the artifact.',
    presets: [
      {
        id: 'front',
        name: 'Front Elevation',
        orbit: '0deg 78deg 105%',
        note: 'Primary gallery view showing overall symmetry and stance.'
      },
      {
        id: 'profile',
        name: 'Side Profile',
        orbit: '90deg 75deg 105%',
        note: 'Lateral contour highlighting depth, curvature, and shadow line.'
      },
      {
        id: 'detail',
        name: 'Close Detail',
        orbit: '-35deg 65deg 78%',
        note: 'Tight framing focused on surface texture and fine workmanship.'
      },
      {
        id: 'elevated',
        name: 'Elevated Overview',
        orbit: '40deg 45deg 115%',
        note: 'Three-quarter upper angle revealing top planes and proportions.'
      }
    ]
  },
  features: {
    title: 'Features',
    viewerTitle: 'Welcome To Model Viewer',
    viewerDescription:
      'Interact freely with the artifact in open space. Drag to orbit, scroll to zoom, or use the controls below to inspect the piece at your own pace.'
  }
};

// 1. Progress bar handler for all <model-viewer> elements
function initProgressBars() {
  const viewers = document.querySelectorAll('model-viewer');
  viewers.forEach((viewer) => {
    const onProgress = (event) => {
      const progressBar = viewer.querySelector('.progress-bar');
      const updatingBar = viewer.querySelector('.update-bar');
      if (!progressBar || !updatingBar) return;

      updatingBar.style.width = `${event.detail.totalProgress * 100}%`;
      if (event.detail.totalProgress === 1) {
        progressBar.classList.add('hide');
        viewer.removeEventListener('progress', onProgress);
      } else {
        progressBar.classList.remove('hide');
      }
    };
    viewer.addEventListener('progress', onProgress);
  });
}

// 2. Load local JSON data with graceful fallback
async function loadSiteData() {
  try {
    const response = await fetch('./data.json');
    if (!response.ok) throw new Error('Failed to load data.json');
    return await response.json();
  } catch (error) {
    return FALLBACK_DATA;
  }
}

// 3. Helper for interactive title cards that transition to a target section
function bindCardTransition(cardElement, targetId) {
  const targetSection = document.getElementById(targetId);
  if (!cardElement || !targetSection) return;

  const goToTarget = () => {
    targetSection.scrollIntoView({ behavior: 'smooth' });
  };

  cardElement.addEventListener('click', goToTarget);
  cardElement.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      goToTarget();
    }
  });
}

// 4. Company intro: fade in subtext on click/interaction or automatically after 3 seconds
function initCompanyIntro() {
  const companyCard = document.getElementById('page-company');
  const subtext = document.getElementById('company-subtext');
  if (!companyCard || !subtext) return;

  const revealSubtext = () => {
    subtext.classList.add('is-revealed');
    subtext.setAttribute('aria-hidden', 'false');
  };

  const timer = setTimeout(revealSubtext, 3000);

  companyCard.addEventListener('click', (event) => {
    // Allow normal link navigation once revealed
    if (event.target.closest('a')) return;
    clearTimeout(timer);
    revealSubtext();
  });

  companyCard.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      clearTimeout(timer);
      revealSubtext();
    }
  });
}

// 5. Render interactive Feature Breakdown list bound to a <model-viewer>
function renderBreakdown(listElement, items, targetViewer) {
  listElement.innerHTML = '';

  items.forEach((item, index) => {
    const li = document.createElement('li');
    li.className = 'breakdown-item';

    const button = document.createElement('button');
    button.type = 'button';
    button.className = index === 0 ? 'breakdown-trigger is-active' : 'breakdown-trigger';
    button.innerHTML = `
      <span class="breakdown-label">${item.label}</span>
      <span class="breakdown-detail">${item.detail}</span>
    `;

    button.addEventListener('click', () => {
      listElement.querySelectorAll('.breakdown-trigger').forEach((btn) => {
        btn.classList.remove('is-active');
      });
      button.classList.add('is-active');

      if (targetViewer) {
        targetViewer.cameraOrbit = item.orbit;
      }
    });

    li.appendChild(button);
    listElement.appendChild(li);
  });
}

// 6. Populate page content and wire up all interactions
async function initSite() {
  initProgressBars();
  initCompanyIntro();

  // Wire title card transitions
  bindCardTransition(document.getElementById('page-features-title'), 'page-breakdown-1');
  bindCardTransition(document.getElementById('page-explore-title'), 'page-viewer');

  const data = await loadSiteData();

  // 1. Company Intro
  document.getElementById('nav-brand').textContent = data.brand.name;
  document.getElementById('hero-code').textContent = data.brand.artifactCode;
  document.getElementById('hero-brand').textContent = data.brand.name;
  document.getElementById('tagline-text').textContent = data.brand.tagline;
  document.getElementById('established-text').textContent = data.brand.established;
  document.getElementById('hero-description').textContent = data.brand.heroDescription;

  // 2. About
  document.getElementById('about-title').textContent = data.about.title;
  document.getElementById('about-card-label').textContent = data.about.cardLabel;
  document.getElementById('about-paragraphs').innerHTML = data.about.paragraphs
    .map((text) => `<p>${text}</p>`)
    .join('');

  // 3. Features Title & 4. Feature Breakdowns
  document.getElementById('features-title').textContent = data.features.title;

  document.getElementById('breakdown-1-title').textContent = data.breakdownPrimary.title;
  renderBreakdown(
    document.getElementById('breakdown-1-list'),
    data.breakdownPrimary.items,
    document.getElementById('model-primary')
  );

  document.getElementById('breakdown-2-title').textContent = data.breakdownSecondary.title;
  renderBreakdown(
    document.getElementById('breakdown-2-list'),
    data.breakdownSecondary.items,
    document.getElementById('model-secondary')
  );

  // 5. Explore Model Title & 6. Welcome To Model Viewer
  document.getElementById('explore-title').textContent = data.explore.title;
  document.getElementById('viewer-title').textContent = data.features.viewerTitle;
  document.getElementById('viewer-description').textContent = data.features.viewerDescription;
}

document.addEventListener('DOMContentLoaded', initSite);
