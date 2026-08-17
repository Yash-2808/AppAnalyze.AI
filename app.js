/* Composio AI Product Ops - Interactive Case Study App Engine */

// Global App Dataset (Embedded for zero-CORS instant standalone execution)
let appsDataset = [];
let currentCategoryFilter = 'all';
let currentVerdictFilter = 'all';
let currentAuthFilter = 'all';
let currentAccessFilter = 'all';
let currentSearchQuery = '';

document.addEventListener('DOMContentLoaded', () => {
  initApp();
  initTriangleBackground();
});

function initTriangleBackground() {
  const triangleBase = 48;
  const container = document.querySelector(".triangle-container");
  if (!container) return;

  const instantiateGrid = () => {
    container.innerHTML = '';
    const width = window.innerWidth || document.body.clientWidth;
    const height = window.innerHeight || document.body.clientHeight;

    let columns = Math.ceil(width / (triangleBase * 2)) + 2;
    let rows = Math.ceil(height / (triangleBase * 1.733)) + 2;
    container.style.setProperty('--columns', columns);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        createTriangleSet(x + y * columns, x, y);
      }
    }
  };

  const createTriangleSet = (index, column, row) => {
    let el = document.createElement("div");
    el.classList.add("triangle-set");
    if (row % 2 === 0) el.classList.add("triangle-set--offset");
    container.appendChild(el);
  };

  window.addEventListener('resize', () => {
    instantiateGrid();
  });

  instantiateGrid();
  
  const glow = document.body.querySelector("#glow");
  if (glow) {
    window.addEventListener('mousemove', (event) => {
      glow.style.top = event.clientY + "px";
      glow.style.left = event.clientX + "px";
    });
  }
}

async function initApp() {
  try {
    // Attempt fetch first, fallback to embedded dataset
    const response = await fetch('data/apps_data.json');
    if (response.ok) {
      appsDataset = await response.json();
    } else {
      throw new Error('Fallback to local');
    }
  } catch (err) {
    if (typeof RAW_APPS_DATA !== 'undefined') {
      appsDataset = RAW_APPS_DATA;
    }
  }

  renderMetrics();
  renderCategoryHeatmap();
  renderTable();
  setupEventListeners();
}

function renderMetrics() {
  const total = appsDataset.length;
  if (!total) return;

  const readyNow = appsDataset.filter(a => a.buildability_verdict.includes('Ready Now')).length;
  const readyStd = appsDataset.filter(a => a.buildability_verdict.includes('Standard')).length;
  const gated = appsDataset.filter(a => a.buildability_verdict.includes('Conditional') || a.buildability_verdict.includes('Blocked')).length;
  const mcpCount = appsDataset.filter(a => a.existing_mcp).length;
  const selfServeCount = appsDataset.filter(a => a.access_type.includes('Self-serve')).length;

  document.getElementById('stat-total-apps').textContent = total;
  document.getElementById('stat-easy-wins').textContent = `${readyNow} (${Math.round((readyNow/total)*100)}%)`;
  document.getElementById('stat-self-serve').textContent = `${selfServeCount} (${Math.round((selfServeCount/total)*100)}%)`;
  document.getElementById('stat-mcp-ready').textContent = `${mcpCount} (${Math.round((mcpCount/total)*100)}%)`;
}

function renderCategoryHeatmap() {
  const container = document.getElementById('category-heatmap');
  if (!container) return;

  const categories = {};
  appsDataset.forEach(app => {
    const cat = app.category;
    if (!categories[cat]) {
      categories[cat] = { total: 0, ready: 0, gated: 0 };
    }
    categories[cat].total += 1;
    if (app.buildability_verdict.includes('Ready')) {
      categories[cat].ready += 1;
    } else {
      categories[cat].gated += 1;
    }
  });

  let html = '';
  Object.entries(categories).forEach(([catName, stats]) => {
    const readyPct = Math.round((stats.ready / stats.total) * 100);
    const pillClass = readyPct >= 90 ? 'pill-green' : (readyPct >= 70 ? 'pill-amber' : 'pill-red');
    
    html += `
      <div class="heatmap-card" onclick="filterByCategory('${catName}')">
        <div class="heatmap-header">
          <span class="heatmap-title">${catName}</span>
          <span class="heatmap-count">${stats.total} Apps</span>
        </div>
        <div class="progress-bar-bg" style="margin-bottom: 8px;">
          <div class="progress-bar-fill fill-indigo" style="width: ${readyPct}%;"></div>
        </div>
        <div class="heatmap-pills">
          <div class="pill-stat ${pillClass}">Ready: ${stats.ready}/${stats.total} (${readyPct}%)</div>
          <div class="pill-stat pill-red" style="display: ${stats.gated > 0 ? 'block' : 'none'}">Gated: ${stats.gated}</div>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function getFilteredApps() {
  return appsDataset.filter(app => {
    // Category filter
    if (currentCategoryFilter !== 'all' && app.category !== currentCategoryFilter) {
      return false;
    }
    // Verdict filter
    if (currentVerdictFilter !== 'all') {
      if (currentVerdictFilter === 'ready_now' && !app.buildability_verdict.includes('Ready Now')) return false;
      if (currentVerdictFilter === 'ready_std' && !app.buildability_verdict.includes('Standard')) return false;
      if (currentVerdictFilter === 'blocked' && !app.buildability_verdict.includes('Blocked') && !app.buildability_verdict.includes('Conditional')) return false;
    }
    // Auth filter
    if (currentAuthFilter !== 'all') {
      if (!app.auth_methods.includes(currentAuthFilter)) return false;
    }
    // Access filter
    if (currentAccessFilter !== 'all') {
      if (currentAccessFilter === 'self_serve' && !app.access_type.includes('Self-serve')) return false;
      if (currentAccessFilter === 'gated' && app.access_type.includes('Self-serve')) return false;
    }
    // Search query
    if (currentSearchQuery) {
      const q = currentSearchQuery.toLowerCase();
      const matchName = app.name.toLowerCase().includes(q);
      const matchCat = app.category.toLowerCase().includes(q);
      const matchDesc = app.one_liner.toLowerCase().includes(q);
      const matchBlocker = app.main_blocker.toLowerCase().includes(q);
      if (!matchName && !matchCat && !matchDesc && !matchBlocker) return false;
    }
    return true;
  });
}

function renderTable() {
  const tbody = document.getElementById('apps-table-body');
  const countLabel = document.getElementById('table-count');
  if (!tbody) return;

  const filtered = getFilteredApps();
  if (countLabel) countLabel.textContent = `${filtered.length} of ${appsDataset.length} apps showing`;

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 32px; color: var(--text-muted);">
          No apps matched your search filters. Try clearing your search query.
        </td>
      </tr>
    `;
    return;
  }

  let html = '';
  filtered.forEach(app => {
    const verdictClass = getVerdictBadgeClass(app.buildability_verdict);
    const mcpBadge = app.existing_mcp 
      ? `<span class="badge badge-green">✓ MCP Ready</span>`
      : `<span class="badge" style="color: var(--text-muted);">No MCP</span>`;

    const authBadges = app.auth_methods.map(m => `<span class="badge badge-purple" style="font-size: 10px; padding: 2px 6px;">${m}</span>`).join(' ');

    html += `
      <tr onclick="openAppModal(${app.id})">
        <td class="app-id">#${app.id}</td>
        <td>
          <div class="app-name-cell">
            <span>${app.name}</span>
          </div>
        </td>
        <td style="color: var(--text-secondary); font-size: 13px;">${app.category}</td>
        <td>${authBadges}</td>
        <td style="font-size: 13px;">${app.access_type}</td>
        <td>
          <span class="verdict-tag ${verdictClass}">${app.buildability_verdict}</span>
        </td>
        <td>${mcpBadge}</td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
}

function getVerdictBadgeClass(verdict) {
  if (verdict.includes('Ready Now')) return 'verdict-ready-now';
  if (verdict.includes('Standard')) return 'verdict-ready-std';
  if (verdict.includes('Conditional')) return 'verdict-conditional';
  return 'verdict-blocked';
}

function openAppModal(appId) {
  const app = appsDataset.find(a => a.id === appId);
  if (!app) return;

  document.getElementById('modal-app-name').textContent = app.name;
  document.getElementById('modal-app-cat').textContent = app.category;
  document.getElementById('modal-app-desc').textContent = app.one_liner;
  document.getElementById('modal-app-auth').textContent = app.auth_methods.join(', ');
  document.getElementById('modal-app-access').textContent = app.access_type;
  document.getElementById('modal-app-surface').textContent = app.api_surface;
  document.getElementById('modal-app-mcp').textContent = app.mcp_details;
  document.getElementById('modal-app-verdict').textContent = app.buildability_verdict;
  document.getElementById('modal-app-blocker').textContent = app.main_blocker;
  document.getElementById('modal-app-notes').textContent = app.accuracy_notes || 'Verified across docs and API endpoints.';
  
  const linkEl = document.getElementById('modal-app-link');
  linkEl.href = app.evidence_url;
  linkEl.textContent = app.evidence_url;

  const overlay = document.getElementById('app-modal-overlay');
  overlay.classList.add('active');
}

function closeModal() {
  const overlay = document.getElementById('app-modal-overlay');
  overlay.classList.remove('active');
}

function setupEventListeners() {
  // Search bar input
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearchQuery = e.target.value;
      renderTable();
    });
  }

  // Close modal on click outside
  const overlay = document.getElementById('app-modal-overlay');
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });
  }
}

const CAT_LABELS = {
  'all': '✨ All Categories (100)',
  'CRM and Sales': '💼 CRM & Sales (10)',
  'Support and Helpdesk': '🎧 Support (10)',
  'Communications and Messaging': '💬 Messaging (10)',
  'Marketing, Ads, Email and Social': '📣 Marketing (10)',
  'Ecommerce': '🛒 Ecommerce (10)',
  'Data, SEO and Scraping': '🔍 Data & Scraping (10)',
  'Developer, Infra and Data platforms': '💻 Dev & Infra (10)',
  'Productivity and Project Management': '⚡ Productivity (10)',
  'Finance and Fintech': '💳 Fintech (10)',
  'AI, Research and Media-native': '🤖 AI Native (10)'
};

function filterByCategory(cat) {
  currentCategoryFilter = cat;
  updateFilterButtons('cat-filters', cat);

  const activeTitleEl = document.getElementById('active-cat-title');
  if (activeTitleEl) {
    const label = CAT_LABELS[cat] || cat;
    activeTitleEl.innerHTML = `${label} <span class="chevron">▼</span>`;
  }

  renderTable();
}

const VERDICT_LABELS = {
  'all': '⚡ All Verdicts',
  'ready_now': '⚡ Ready Now (67)',
  'ready_std': '🛠️ Standard (23)',
  'blocked': '🔒 Gated (10)'
};

const ACCESS_LABELS = {
  'all': '✓ All Tiers',
  'self_serve': '✓ Self-Serve (82)',
  'gated': '🔒 Sales Gated (18)'
};

function filterByVerdict(verdict) {
  currentVerdictFilter = verdict;
  updateFilterButtons('verdict-filters', verdict);

  const activeTitleEl = document.getElementById('active-verdict-title');
  if (activeTitleEl) {
    const label = VERDICT_LABELS[verdict] || verdict;
    activeTitleEl.innerHTML = `${label} <span class="chevron">▼</span>`;
  }

  renderTable();
}

function filterByAccess(access) {
  currentAccessFilter = access;
  updateFilterButtons('access-filters', access);

  const activeTitleEl = document.getElementById('active-access-title');
  if (activeTitleEl) {
    const label = ACCESS_LABELS[access] || access;
    activeTitleEl.innerHTML = `${label} <span class="chevron">▼</span>`;
  }

  renderTable();
}

function resetAllFilters() {
  currentCategoryFilter = 'all';
  currentVerdictFilter = 'all';
  currentAuthFilter = 'all';
  currentAccessFilter = 'all';
  currentSearchQuery = '';

  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.value = '';

  const catEl = document.getElementById('active-cat-title');
  if (catEl) catEl.innerHTML = `✨ All Categories (100) <span class="chevron">▼</span>`;

  const verdictEl = document.getElementById('active-verdict-title');
  if (verdictEl) verdictEl.innerHTML = `⚡ All Verdicts <span class="chevron">▼</span>`;

  const accessEl = document.getElementById('active-access-title');
  if (accessEl) accessEl.innerHTML = `✓ All Tiers <span class="chevron">▼</span>`;

  updateFilterButtons('cat-filters', 'all');
  updateFilterButtons('verdict-filters', 'all');
  updateFilterButtons('access-filters', 'all');

  renderTable();
}

function updateFilterButtons(groupId, activeVal) {
  const container = document.getElementById(groupId);
  if (!container) return;
  const buttons = container.querySelectorAll('.filter-btn');
  buttons.forEach(btn => {
    if (btn.getAttribute('data-val') === activeVal) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}
