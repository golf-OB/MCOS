let repoData = null;
let currentSelectedPath = null;
let activeTab = 'explorer';
let mapMode = '2d';
let isEditingMode = false;
let selectedExplainNode = null;

// 2D Mindmap State
let mindmapState = {
  nodes: [],
  links: [],
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  draggingNode: null,
  panning: false,
  panStart: { x: 0, y: 0 },
  selectedNode: null,
  hoveredNode: null
};

// 3D Three.js Mindmap State
let threeState = {
  scene: null,
  camera: null,
  renderer: null,
  controls: null,
  nodeMeshes: [],
  nucleusShell: null,
  linkLines: [],
  raycaster: null,
  mouse: null,
  animId: null,
  targetCamPos: null,
  targetLookAt: null,
  isFlying: false,
  initialized: false
};

// LIMA DESIGN SYSTEM PALETTE MAP
const LIMA_PALETTE = {
  lime: '#C2F500',
  purple: '#A855F7',
  red: '#FF463A',
  cyan: '#38BDF8',
  amber: '#F59E0B',
  subtle: '#71717A',
  surface: '#151515',
  surface2: '#1E1E1E'
};

document.addEventListener('DOMContentLoaded', async () => {
  setupTabNavigation();
  setupSidebarToggle();
  setupSearch();
  setupMindmapControls();
  setupEditorControls();
  setupExplainModal();
  setupTrustBreakdownModal();
  setupArchitectureModal();
  setupSimulatorControls();
  setupEventBusListeners();
  setupTOCScrollListener();
  
  if (window.mermaid) {
    window.mermaid.initialize({ startOnLoad: false, theme: 'dark' });
  }

  await loadRepoData();
});

async function loadRepoData() {
  try {
    const response = await fetch('repo_data.json');
    if (!response.ok) throw new Error('Não foi possível carregar repo_data.json');
    repoData = await response.json();

    updateHeaderStats(repoData.stats);
    renderFileTree(repoData.tree);
    renderMetrics(repoData.stats);
    renderRuntimeView(repoData.runtime);
    initMindmapData(repoData.mindmap);
    renderCapabilities(repoData.capabilities);
    renderArchitectureModal(repoData.mindmap.nodes, repoData.mindmap.links);

    const defaultFile = Object.keys(repoData.files).find(p => p.endsWith('organismo_cognitivo_mestre.md')) || Object.keys(repoData.files)[0];
    if (defaultFile) {
      selectFile(defaultFile);
    }
  } catch (err) {
    console.error('Erro ao inicializar dados:', err);
    showToast('⚠️ Erro ao carregar dados do repositório', 'error');
  }
}

function updateHeaderStats(stats) {
  document.getElementById('stat-files').innerText = stats.total_files;
  document.getElementById('stat-lines').innerText = stats.total_lines.toLocaleString();
  document.getElementById('stat-ontologies').innerText = stats.total_ontologies;
  document.getElementById('stat-schemas').innerText = stats.total_schemas;
}

function setupSidebarToggle() {
  const toggleBtn = document.getElementById('toggle-sidebar-btn');
  const sidebar = document.getElementById('explorer-sidebar');

  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
      setTimeout(() => {
        resizeCanvas();
        resizeThree();
      }, 300);
    });
  }
}

function setupTabNavigation() {
  const tabs = document.querySelectorAll('.tab-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-view').forEach(v => v.classList.remove('active'));

      tab.classList.add('active');
      activeTab = tab.dataset.tab;
      document.getElementById(`tab-${activeTab}`).classList.add('active');

      if (activeTab === 'mindmap') {
        if (mapMode === '2d') {
          resizeCanvas();
          requestAnimationFrame(renderMindmap);
        } else {
          initThreeMindmap();
          resizeThree();
        }
      } else if (activeTab === 'runtime') {
        fetchRuntimeData();
      }
    });
  });
}

async function fetchRuntimeData() {
  try {
    const res = await fetch('/api/runtime');
    if (res.ok) {
      const rt = await res.json();
      renderRuntimeView(rt);
    }
  } catch (e) {
    console.log('Sem servidor de runtime ao vivo.');
  }
}

function renderRuntimeView(runtime) {
  if (!runtime) return;

  const setElText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.innerText = text;
  };

  setElText('rt-status', runtime.status || 'Healthy 🟢');
  setElText('rt-llm', runtime.active_llm || 'Gemini 3.5');
  setElText('rt-val', runtime.last_validation || 'OK');

  const storage = runtime.storage_stats || {};
  setElText('rt-events', storage.events || 0);
  setElText('rt-candidates', storage.memory_candidates || 0);
  setElText('rt-decisions', storage.decisions || 0);
  setElText('rt-stimuli', storage.stimuli || 0);

  const flowContainer = document.getElementById('boot-sequence-flow');
  if (flowContainer) {
    const bootList = runtime.boot_sequence || ["CONSTITUTION", "LEIS", "ENVIRONMENT", "PROJECT_SEED", "SOUL", "DNA", "UNIVERSAL_COGNITIVE_MODEL", "organismo_cognitivo_mestre", "METABOLISM", "CONSCIOUSNESS", "EPISTEMOLOGY", "MEMORY", "COLLECTIVE_INTELLIGENCE", "GENESIS"];
    flowContainer.innerHTML = bootList.map((step, idx) => `
      <div class="boot-step-chip">
        <span>${idx + 1}. ${step}</span>
      </div>
      ${idx < bootList.length - 1 ? '<span class="boot-arrow">&rsaquo;</span>' : ''}
    `).join('');
  }
}

function renderFileTree(tree, container = document.getElementById('tree-root'), isRoot = true) {
  if (isRoot) container.innerHTML = '';

  const ul = document.createElement('div');
  ul.className = isRoot ? 'tree-branch-root' : 'tree-folder-children';

  if (!tree.children) return;

  const sorted = [...tree.children].sort((a, b) => {
    if (a.type === b.type) return a.name.localeCompare(b.name);
    return a.type === 'folder' ? -1 : 1;
  });

  sorted.forEach(item => {
    const el = document.createElement('div');

    if (item.type === 'folder') {
      const folderHeader = document.createElement('div');
      folderHeader.className = 'tree-item folder';
      folderHeader.innerHTML = `
        <span class="tree-icon">📁</span>
        <span class="tree-label">${item.name}</span>
        <span class="tree-badge">${item.children ? item.children.length : 0}</span>
      `;

      const childContainer = document.createElement('div');
      childContainer.className = 'tree-folder-children';

      folderHeader.addEventListener('click', (e) => {
        e.stopPropagation();
        childContainer.classList.toggle('collapsed');
        folderHeader.querySelector('.tree-icon').innerText = childContainer.classList.contains('collapsed') ? '📁' : '📂';
      });

      el.appendChild(folderHeader);
      el.appendChild(childContainer);
      renderFileTree(item, childContainer, false);
    } else {
      el.className = `tree-item file file-${item.ext}`;
      el.dataset.path = item.path;

      let icon = '📄';
      if (item.ext === 'md') icon = '📘';
      if (item.ext === 'py') icon = '🐍';
      if (item.ext === 'json') icon = '⚙️';
      if (item.ext === 'yaml' || item.ext === 'yml') icon = '📋';

      el.innerHTML = `
        <span class="tree-icon">${icon}</span>
        <span class="tree-label">${item.name}</span>
        ${item.layer ? `<span class="tree-badge" style="background: rgba(168,85,247,0.15); color:#A855F7;">${item.layer}</span>` : ''}
      `;

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.tree-item.file').forEach(f => f.classList.remove('active'));
        el.classList.add('active');
        selectFile(item.path);
      });

      el.addEventListener('mouseenter', () => {
        triggerRippleEngine(item.path);
      });

      el.addEventListener('mouseleave', () => {
        clearRippleEngine();
      });
    }

    ul.appendChild(el);
  });

  container.appendChild(ul);
}

function selectFile(filePath) {
  currentSelectedPath = filePath;
  isEditingMode = false;

  const file = repoData.files[filePath];
  if (!file) return;

  document.getElementById('breadcrumb').innerHTML = filePath.split('/').map((part, idx, arr) => {
    return idx === arr.length - 1 ? `<span>${part}</span>` : `${part} &rsaquo; `;
  }).join('');

  const wordCount = file.content ? file.content.trim().split(/\s+/).length : 0;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const isHighRisk = (file.layer === 'SOUL' || file.layer === 'DNA' || file.layer === 'CognicaoUniversal' || (file.consumers && file.consumers.length > 3));
  const isMedRisk = (file.layer === 'ONTOLOGIES' || (file.consumers && file.consumers.length > 0));

  const riskLabel = isHighRisk ? 'Risco ALTO ⚠️' : (isMedRisk ? 'Risco MÉDIO ⚡' : 'Risco BAIXO 🟢');
  const riskColor = isHighRisk ? LIMA_PALETTE.red : (isMedRisk ? LIMA_PALETTE.amber : LIMA_PALETTE.lime);
  const trustScore = (file.status === 'INVALID' || file.status === 'CONTRADICTION') ? '35%' : ((file.status === 'MODIFIED' || file.status === 'IN_REVIEW') ? '78%' : '98%');

  const badgesContainer = document.getElementById('file-badges');
  badgesContainer.innerHTML = `
    <span id="btn-trust-breakdown" class="meta-badge" style="border-color:${riskColor}; color:${riskColor}; font-weight:700; cursor:pointer;" title="Clique para abrir a decomposição da pontuação">Trust Score: ${trustScore} 🔍</span>
    <span class="meta-badge" style="border-color:${riskColor}; color:${riskColor}; font-weight:700;">${riskLabel}</span>
    <span class="meta-badge">ID: ${file.org_id || 'ORG-XXXX'}</span>
    <span class="meta-badge">Hash: [${file.hash || 'N/A'}]</span>
    <span class="meta-badge">Linhas: ${file.lines}</span>
    <span class="meta-badge">⏱️ ${readTime} min</span>
    ${file.layer ? `<span class="meta-badge layer">Camada: ${file.layer}</span>` : ''}
  `;

  document.getElementById('btn-trust-breakdown')?.addEventListener('click', () => {
    openTrustBreakdownModal(file);
  });

  const toggleEditBtn = document.getElementById('btn-toggle-edit');
  const saveBtn = document.getElementById('btn-save-file');
  toggleEditBtn.style.display = 'inline-flex';
  toggleEditBtn.innerHTML = '✏️ Modo Edição';
  saveBtn.style.display = 'none';

  renderFileViewContent(file);
  buildFileTOC(file);
}

function highlightCodeLine(line, ext = 'py') {
  if (!line) return '';

  if (line.trim().startsWith('#')) {
    return `<span class="syn-comment">${escapeHtml(line)}</span>`;
  }

  let escaped = escapeHtml(line);

  let inlineComment = '';
  const hashIdx = escaped.indexOf(' #');
  if (hashIdx !== -1) {
    inlineComment = `<span class="syn-comment">${escaped.substring(hashIdx)}</span>`;
    escaped = escaped.substring(0, hashIdx);
  }

  if (ext === 'py') {
    escaped = escaped.replace(/(f?&quot;[\s\S]*?&quot;|f?&#039;[\s\S]*?&#039;)/g, '<span class="syn-string">$1</span>');

    const keywords = ['from', 'import', 'def', 'class', 'return', 'raise', 'if', 'else', 'elif', 'try', 'except', 'for', 'in', 'is', 'not', 'and', 'or', 'pass', 'with', 'as', 'lambda', 'break', 'continue', 'yield', 'global', 'assert'];
    keywords.forEach(kw => {
      const re = new RegExp(`\\b(${kw})\\b`, 'g');
      escaped = escaped.replace(re, '<span class="syn-keyword">$1</span>');
    });

    const builtins = ['str', 'int', 'float', 'dict', 'list', 'set', 'tuple', 'bool', 'None', 'True', 'False', 'Path', 'IntegrityError', 'JSONDecodeError', 'Exception', 'self'];
    builtins.forEach(bi => {
      const re = new RegExp(`\\b(${bi})\\b`, 'g');
      escaped = escaped.replace(re, '<span class="syn-builtin">$1</span>');
    });

    escaped = escaped.replace(/(def\s+)([a-zA-Z0-9_]+)/g, '$1<span class="syn-func">$2</span>');
    escaped = escaped.replace(/(class\s+)([a-zA-Z0-9_]+)/g, '$1<span class="syn-func">$2</span>');
    escaped = escaped.replace(/\b(\d+)\b/g, '<span class="syn-number">$1</span>');
  } else if (ext === 'json') {
    escaped = escaped.replace(/(&quot;[a-zA-Z0-9_-]+&quot;)(\s*:)/g, '<span class="syn-key">$1</span>$2');
    escaped = escaped.replace(/(:\s*)(&quot;[\s\S]*?&quot;)/g, '$1<span class="syn-string">$2</span>');
    escaped = escaped.replace(/\b(true|false|null|\d+)\b/g, '<span class="syn-builtin">$1</span>');
  }

  return escaped + inlineComment;
}

function renderFileViewContent(file) {
  const previewContainer = document.getElementById('file-preview-content');

  if (isEditingMode) {
    previewContainer.innerHTML = `
      <textarea id="live-editor-textarea" class="editor-textarea" spellcheck="false">${escapeHtml(file.content)}</textarea>
    `;
  } else {
    if (file.ext === 'md') {
      previewContainer.innerHTML = `
        <div class="markdown-body">
          ${renderMarkdown(file.content)}
        </div>
      `;
      if (window.mermaid) {
        setTimeout(() => { window.mermaid.run(); }, 100);
      }
    } else {
      const lines = file.content.split('\n');
      const lineNumbers = lines.map((_, i) => i + 1).join('\n');
      const formattedCode = lines.map((line, i) => `<span id="line-${i + 1}" class="code-line">${highlightCodeLine(line, file.ext)}</span>`).join('\n');

      previewContainer.innerHTML = `
        <div class="code-viewer-container">
          <button id="code-copy-btn" class="code-copy-btn" title="Copiar Todo o Código">📋 Copiar Código</button>
          <div class="line-numbers">${lineNumbers}</div>
          <div class="code-content">${formattedCode}</div>
        </div>
      `;

      const copyBtn = document.getElementById('code-copy-btn');
      if (copyBtn) {
        copyBtn.addEventListener('click', () => {
          navigator.clipboard.writeText(file.content);
          showToast('✅ Código copiado para a área de transferência!');
        });
      }
    }
  }
}

/* STICKY SUBMENU NAVBAR / MINI-TOC PARSER & BUILDER WITH H1/H2/H3 FILTERS */
function centerTOCPill(pill) {
  const tocBar = document.getElementById('file-toc-bar');
  if (!tocBar || !pill) return;
  const pillLeft = pill.offsetLeft - tocBar.offsetLeft;
  const pillWidth = pill.offsetWidth;
  const barWidth = tocBar.clientWidth;
  const scrollToX = pillLeft - (barWidth / 2) + (pillWidth / 2);
  tocBar.scrollTo({ left: Math.max(0, scrollToX), behavior: 'smooth' });
}

function buildFileTOC(file) {
  const tocBar = document.getElementById('file-toc-bar');
  if (!tocBar) return;

  if (isEditingMode || !file || !file.content) {
    tocBar.style.display = 'none';
    return;
  }

  const headings = [];

  if (file.ext === 'md') {
    let content = file.content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
    const lines = content.split('\n');
    let headingIdx = 0;
    lines.forEach(line => {
      const match = line.match(/^(#{1,3})\s+(.+)$/);
      if (match) {
        headings.push({
          level: match[1].length,
          title: match[2].replace(/[*_`]/g, '').trim(),
          id: `toc-heading-${headingIdx++}`
        });
      }
    });
  } else if (file.ext === 'py') {
    const lines = file.content.split('\n');
    lines.forEach((line, idx) => {
      const match = line.match(/^\s*(class|def)\s+([a-zA-Z0-9_]+)/);
      if (match) {
        headings.push({
          level: match[1] === 'class' ? 1 : 2,
          title: `${match[1] === 'class' ? '📦' : '⚡'} ${match[2]}`,
          id: `line-${idx + 1}`
        });
      }
    });
  } else if (file.ext === 'json') {
    try {
      const parsed = JSON.parse(file.content);
      if (typeof parsed === 'object' && parsed !== null) {
        Object.keys(parsed).slice(0, 10).forEach((key, idx) => {
          headings.push({
            level: 2,
            title: `🔑 ${key}`,
            id: `json-key-${idx}`
          });
        });
      }
    } catch (e) {}
  }

  if (headings.length < 2) {
    tocBar.style.display = 'none';
    return;
  }

  tocBar.style.display = 'flex';
  tocBar.innerHTML = `
    <div class="toc-label"><span>📑 ÍNDICE</span></div>
    <div class="toc-filter-group">
      <button class="toc-filter-chip active" data-filter="all">Todos</button>
      <button class="toc-filter-chip" data-filter="1">H1</button>
      <button class="toc-filter-chip" data-filter="2">H2</button>
      <button class="toc-filter-chip" data-filter="3">H3</button>
    </div>
    ${headings.map((h, i) => `
      <button class="toc-pill ${i === 0 ? 'active' : ''}" data-target-id="${h.id}" data-level="${h.level}">
        ${h.title}
      </button>
    `).join('')}
  `;

  tocBar.querySelectorAll('.toc-filter-chip').forEach(chip => {
    chip.addEventListener('click', (e) => {
      e.preventDefault();
      tocBar.querySelectorAll('.toc-filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      const filter = chip.dataset.filter;
      tocBar.querySelectorAll('.toc-pill').forEach(pill => {
        if (filter === 'all' || pill.dataset.level === filter) {
          pill.style.display = 'inline-flex';
        } else {
          pill.style.display = 'none';
        }
      });
    });
  });

  tocBar.querySelectorAll('.toc-pill').forEach(pill => {
    pill.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = pill.dataset.targetId;
      const targetEl = document.getElementById(targetId);
      const container = document.getElementById('file-preview-content');

      if (targetEl && container) {
        const containerRect = container.getBoundingClientRect();
        const targetRect = targetEl.getBoundingClientRect();
        const scrollTarget = targetRect.top - containerRect.top + container.scrollTop - 12;

        container.scrollTo({ top: Math.max(0, scrollTarget), behavior: 'smooth' });

        tocBar.querySelectorAll('.toc-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        centerTOCPill(pill);
      }
    });
  });
}

function setupTOCScrollListener() {
  const container = document.getElementById('file-preview-content');
  const backToTopBtn = document.getElementById('back-to-top-btn');

  if (!container) return;

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      container.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  container.addEventListener('scroll', () => {
    if (backToTopBtn) {
      if (container.scrollTop > 500) {
        backToTopBtn.style.display = 'flex';
      } else {
        backToTopBtn.style.display = 'none';
      }
    }

    const headings = container.querySelectorAll('[id^="toc-heading-"], [id^="line-"]');
    if (!headings.length) return;

    let currentActiveId = null;
    const containerRect = container.getBoundingClientRect();

    headings.forEach(h => {
      const hRect = h.getBoundingClientRect();
      const relativeTop = hRect.top - containerRect.top;
      if (relativeTop <= 80) {
        currentActiveId = h.id;
      }
    });

    if (currentActiveId) {
      const tocBar = document.getElementById('file-toc-bar');
      if (tocBar) {
        tocBar.querySelectorAll('.toc-pill').forEach(pill => {
          if (pill.dataset.targetId === currentActiveId) {
            if (!pill.classList.contains('active')) {
              pill.classList.add('active');
              centerTOCPill(pill);
            }
          } else {
            pill.classList.remove('active');
          }
        });
      }
    }
  });
}

function setupEditorControls() {
  const toggleEditBtn = document.getElementById('btn-toggle-edit');
  const saveBtn = document.getElementById('btn-save-file');

  toggleEditBtn.addEventListener('click', () => {
    if (!currentSelectedPath) return;
    const file = repoData.files[currentSelectedPath];
    if (!file) return;

    isEditingMode = !isEditingMode;
    toggleEditBtn.innerHTML = isEditingMode ? '👁️ Modo Visualizar' : '✏️ Modo Edição';
    saveBtn.style.display = isEditingMode ? 'inline-flex' : 'none';

    renderFileViewContent(file);
    buildFileTOC(file);
  });

  saveBtn.addEventListener('click', async () => {
    if (!currentSelectedPath || !isEditingMode) return;
    const textarea = document.getElementById('live-editor-textarea');
    if (!textarea) return;

    const newContent = textarea.value;

    try {
      const response = await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: currentSelectedPath, content: newContent })
      });

      const res = await response.json();
      if (res.status === 'success') {
        showToast(`✅ ${res.message}`);
        await loadRepoData();
        isEditingMode = false;
        toggleEditBtn.innerHTML = '✏️ Modo Edição';
        saveBtn.style.display = 'none';
        if (repoData.files[currentSelectedPath]) {
          renderFileViewContent(repoData.files[currentSelectedPath]);
          buildFileTOC(repoData.files[currentSelectedPath]);
        }
      } else {
        showToast(`❌ ${res.message}`, 'error');
      }
    } catch (err) {
      showToast(`❌ Erro ao salvar: ${err.message}`, 'error');
    }
  });
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  if (type === 'error') toast.style.borderColor = LIMA_PALETTE.red;
  toast.innerText = message;

  container.appendChild(toast);
  setTimeout(() => { toast.remove(); }, 4000);
}

function parseMarkdownTables(content) {
  const lines = content.split('\n');
  const result = [];
  let inTable = false;
  let tableLines = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('|') && line.endsWith('|')) {
      inTable = true;
      tableLines.push(line);
    } else {
      if (inTable) {
        if (tableLines.length >= 2) {
          result.push(convertTableLinesToHtml(tableLines));
        } else {
          result.push(tableLines.join('\n'));
        }
        tableLines = [];
        inTable = false;
      }
      result.push(lines[i]);
    }
  }

  if (inTable && tableLines.length >= 2) {
    result.push(convertTableLinesToHtml(tableLines));
  } else if (inTable) {
    result.push(tableLines.join('\n'));
  }

  return result.join('\n');
}

function convertTableLinesToHtml(lines) {
  const cleanCells = (rowStr) => rowStr.split('|').slice(1, -1).map(c => c.trim());

  const headers = cleanCells(lines[0]);
  let bodyStartIndex = 1;
  if (lines[1] && lines[1].includes('---')) {
    bodyStartIndex = 2;
  }

  const headerHtml = `<thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>`;
  const bodyRows = [];

  for (let i = bodyStartIndex; i < lines.length; i++) {
    const cells = cleanCells(lines[i]);
    if (cells.length) {
      bodyRows.push(`<tr>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`);
    }
  }

  return `<div class="markdown-table-wrapper"><table>${headerHtml}<tbody>${bodyRows.join('')}</tbody></table></div>`;
}

function renderMarkdown(md) {
  if (!md) return '';

  let content = md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');

  const mermaidBlocks = [];
  content = content.replace(/```mermaid\r?\n([\s\S]*?)```/gim, (match, code) => {
    mermaidBlocks.push(code.trim());
    return `\n\n___MERMAID_BLOCK_${mermaidBlocks.length - 1}___\n\n`;
  });

  content = escapeHtml(content);

  content = content.replace(/```([a-z]*)\n([\s\S]*?)```/gim, (match, lang, code) => {
    const codeLines = code.split('\n').map(line => highlightCodeLine(line, lang || 'py')).join('\n');
    return `<pre><code>${codeLines}</code></pre>`;
  });

  content = parseMarkdownTables(content);

  let headingIdx = 0;
  const lines = content.split('\n');
  const processedLines = lines.map(line => {
    if (line.match(/^# /)) return line.replace(/^# (.*$)/, `<h1 id="toc-heading-${headingIdx++}">$1</h1>`);
    if (line.match(/^## /)) return line.replace(/^## (.*$)/, `<h2 id="toc-heading-${headingIdx++}">$1</h2>`);
    if (line.match(/^### /)) return line.replace(/^### (.*$)/, `<h3 id="toc-heading-${headingIdx++}">$1</h3>`);
    if (line.match(/^---$/) || line.match(/^\*\*\*$/)) return `<hr/>`;
    return line;
  });

  content = processedLines.join('\n');

  content = content.replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>');
  content = content.replace(/`([^`]+)`/g, '<code>$1</code>');
  content = content.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  content = content.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  content = content.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');

  content = content.split('\n\n').map(p => {
    const trimmed = p.trim();
    if (trimmed.startsWith('___MERMAID_BLOCK_')) {
      return trimmed;
    }
    if (trimmed.startsWith('<h') || trimmed.startsWith('<pre') || trimmed.startsWith('<block') || trimmed.startsWith('<div class="markdown-table') || trimmed.startsWith('<hr')) {
      return p;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const items = trimmed.split('\n').map(item => `<li>${item.replace(/^[-*]\s+/, '')}</li>`).join('');
      return `<ul>${items}</ul>`;
    }
    if (trimmed.match(/^\d+\.\s+/)) {
      const items = trimmed.split('\n').map(item => `<li>${item.replace(/^\d+\.\s+/, '')}</li>`).join('');
      return `<ol>${items}</ol>`;
    }

    return `<p>${p.replace(/\n/g, '<br/>')}</p>`;
  }).join('');

  mermaidBlocks.forEach((code, idx) => {
    content = content.replace(`___MERMAID_BLOCK_${idx}___`, `<div class="mermaid">${code}</div>`);
  });

  return content;
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function setupSearch() {
  const input = document.getElementById('global-search');
  input.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    if (!q) {
      renderFileTree(repoData.tree);
      return;
    }

    const matchedFiles = Object.keys(repoData.files).filter(path => {
      const info = repoData.files[path];
      return path.toLowerCase().includes(q) || (info.hash && info.hash.toLowerCase().includes(q)) || (info.org_id && info.org_id.toLowerCase().includes(q));
    });

    const container = document.getElementById('tree-root');
    container.innerHTML = '';

    matchedFiles.forEach(filePath => {
      const el = document.createElement('div');
      el.className = 'tree-item file';
      el.innerHTML = `
        <span class="tree-icon">📄</span>
        <span class="tree-label">${filePath}</span>
      `;
      el.addEventListener('click', () => { selectFile(filePath); });
      container.appendChild(el);
    });
  });
}

function renderMetrics(stats) {
  const nodes = (repoData && repoData.mindmap && repoData.mindmap.nodes) ? repoData.mindmap.nodes : [];
  const links = (repoData && repoData.mindmap && repoData.mindmap.links) ? repoData.mindmap.links : [];

  const linkCount = links.length || 104;
  const nodeCount = nodes.length || 52;
  const deprecatedCount = nodes.filter(n => n.status === 'DEPRECATED').length;
  const orphanCount = nodes.filter(n => n.status === 'ORPHAN').length;

  // 1. Complexidade Estrutural (Graph Density)
  const structComplexity = Math.round(Math.min(95, (linkCount / (nodeCount * 1.85)) * 100) * 10) / 10;

  // 2. Entropia Ontológica (Real disorder: orphans, deprecated, and active simulation errors)
  const isCircularActive = window.simulator && window.simulator.scenario === 'circular' && window.simulator.running;
  const isContradictionActive = window.simulator && window.simulator.scenario === 'contradiction' && window.simulator.running;

  const orphanRate = nodeCount > 0 ? (orphanCount / nodeCount) : 0;
  const deprecatedRate = nodeCount > 0 ? (deprecatedCount / nodeCount) : 0;

  let entropyFactor = (orphanRate * 35) + (deprecatedRate * 25);
  if (isCircularActive) entropyFactor += 30;
  if (isContradictionActive) entropyFactor += 25;
  if (entropyFactor === 0) {
    entropyFactor = 8.5; // Low baseline disorder
  }

  const entropy = Math.round(Math.min(95, entropyFactor) * 10) / 10;
  const stability = Math.round((100 - entropy) * 10) / 10;

  const container = document.getElementById('metrics-grid');
  container.innerHTML = `
    <div class="metric-card">
      <span class="metric-val">${stats.total_files}</span>
      <span class="metric-lbl">Arquivos Indexados</span>
    </div>
    <div class="metric-card">
      <span class="metric-val">${stats.total_lines.toLocaleString()}</span>
      <span class="metric-lbl">Linhas de Código & Documentos</span>
    </div>
    <div class="metric-card">
      <span class="metric-val">${stats.total_ontologies}</span>
      <span class="metric-lbl">Ontologias Declaradas</span>
    </div>
    <div class="metric-card">
      <span class="metric-val">${stats.total_schemas}</span>
      <span class="metric-lbl">Esquemas JSON Validados</span>
    </div>
    <div class="metric-card" style="border-color: rgba(6,182,212,0.3);">
      <span class="metric-val" style="color: var(--cyan);">${structComplexity}%</span>
      <span class="metric-lbl">Complexidade Estrutural (Densidade)</span>
    </div>
    <div class="metric-card" style="border-color: rgba(251,146,60,0.3);">
      <span class="metric-val" style="color: #fb923c;">${entropy}%</span>
      <span class="metric-lbl">Entropia Ontológica (Desordem)</span>
    </div>
    <div class="metric-card" style="border-color: rgba(194,245,0,0.3);">
      <span class="metric-val" style="color: var(--lime);">${stability}%</span>
      <span class="metric-lbl">Estabilidade do Organismo</span>
    </div>
  `;
}

/* 2D Canvas Mindmap Renderer (Lima DS Palette) */
function initMindmapData(data) {
  const canvas = document.getElementById('mindmap-canvas');
  if (!canvas) return;

  const width = canvas.clientWidth || 1200;
  const height = canvas.clientHeight || 800;

  mindmapState.nodes = data.nodes.map((node, i) => {
    const angle = (i / data.nodes.length) * Math.PI * 2;
    const radius = node.type === 'root' ? 0 : (node.type === 'group' ? 180 : 360 + Math.random() * 80);
    
    let nodeColor = LIMA_PALETTE.purple;
    if (node.type === 'root') nodeColor = LIMA_PALETTE.lime;
    if (node.type === 'group') nodeColor = LIMA_PALETTE.lime;
    if (node.type === 'schema' || node.ext === 'json') nodeColor = LIMA_PALETTE.amber;
    if (node.ext === 'py') nodeColor = LIMA_PALETTE.cyan;

    return {
      ...node,
      color: nodeColor,
      x: width / 2 + Math.cos(angle) * radius,
      y: height / 2 + Math.sin(angle) * radius,
      vx: 0,
      vy: 0
    };
  });

  mindmapState.links = data.links;
  runForceSimulation();
  setupCanvasEvents(canvas);
}

function runForceSimulation() {
  const nodes = mindmapState.nodes;
  const links = mindmapState.links;
  const nodeMap = new Map(nodes.map(n => [n.id, n]));

  for (let iter = 0; iter < 120; iter++) {
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[j].x - nodes[i].x;
        const dy = nodes[j].y - nodes[i].y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        if (dist < 240) {
          const force = (240 - dist) / dist * 0.5;
          nodes[i].x -= dx * force * 0.05;
          nodes[i].y -= dy * force * 0.05;
          nodes[j].x += dx * force * 0.05;
          nodes[j].y += dy * force * 0.05;
        }
      }
    }

    links.forEach(link => {
      const source = nodeMap.get(link.source);
      const target = nodeMap.get(link.target);
      if (source && target) {
        const dx = target.x - source.x;
        const dy = target.y - source.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const targetDist = link.type === 'boot_sequence' ? 150 : 120;
        const force = (dist - targetDist) / dist * 0.1;
        source.x += dx * force;
        source.y += dy * force;
        target.x -= dx * force;
        target.y -= dy * force;
      }
    });
  }
}

function renderMindmap() {
  if (mapMode !== '2d') return;
  const canvas = document.getElementById('mindmap-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(mindmapState.offsetX, mindmapState.offsetY);
  ctx.scale(mindmapState.scale, mindmapState.scale);

  const nodeMap = new Map(mindmapState.nodes.map(n => [n.id, n]));

  const edgeColors = {
    "depends_on": LIMA_PALETTE.cyan,
    "boot_sequence": LIMA_PALETTE.lime,
    "references": LIMA_PALETTE.purple,
    "generated_from": LIMA_PALETTE.amber
  };

  mindmapState.links.forEach(link => {
    const s = nodeMap.get(link.source);
    const t = nodeMap.get(link.target);
    if (!s || !t) return;

    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(t.x, t.y);

    const linkColor = edgeColors[link.type] || LIMA_PALETTE.purple;
    ctx.strokeStyle = linkColor;
    ctx.lineWidth = link.type === 'depends_on' || link.type === 'boot_sequence' ? 2 : 1;

    if (link.type === 'references') {
      ctx.setLineDash([4, 4]);
    } else {
      ctx.setLineDash([]);
    }

    ctx.stroke();
  });

  const statusColors = { "VALID": LIMA_PALETTE.lime, "MODIFIED": LIMA_PALETTE.amber, "INVALID": LIMA_PALETTE.red, "ORPHAN": LIMA_PALETTE.subtle };

  mindmapState.nodes.forEach(node => {
    const isSelected = mindmapState.selectedNode === node;
    const isHovered = mindmapState.hoveredNode === node;

    const statusColor = statusColors[node.status] || LIMA_PALETTE.lime;
    ctx.beginPath();
    ctx.arc(node.x, node.y, node.size + 4, 0, Math.PI * 2);
    ctx.strokeStyle = statusColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    if (node.isRippleAffected) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.size + 9, 0, Math.PI * 2);
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
    ctx.fillStyle = node.color || LIMA_PALETTE.lime;
    ctx.shadowColor = statusColor;
    ctx.shadowBlur = isSelected || isHovered ? 18 : 6;
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = isSelected ? '#FFFFFF' : '#E4E4E7';
    ctx.font = node.type === 'root' ? 'bold 16px "Space Grotesk"' : (node.type === 'group' ? 'bold 13px "Space Grotesk"' : '11px "Hanken Grotesk"');
    ctx.textAlign = 'center';
    ctx.fillText(node.label, node.x, node.y + node.size + 14);
  });

  ctx.restore();

  renderMinimapRadar();

  if (activeTab === 'mindmap' && mapMode === '2d') {
    requestAnimationFrame(renderMindmap);
  }
}

function resizeCanvas() {
  const canvas = document.getElementById('mindmap-canvas');
  if (canvas && canvas.parentElement) {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
  }
}

function resizeThree() {
  if (threeState.renderer && threeState.camera) {
    const container = document.getElementById('mindmap-3d-container');
    if (container) {
      const width = container.clientWidth;
      const height = container.clientHeight;
      threeState.camera.aspect = width / height;
      threeState.camera.updateProjectionMatrix();
      threeState.renderer.setSize(width, height);
    }
  }
}

function setupCanvasEvents(canvas) {
  window.addEventListener('resize', () => {
    resizeCanvas();
    resizeThree();
  });
  resizeCanvas();

  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left - mindmapState.offsetX) / mindmapState.scale;
    const mouseY = (e.clientY - rect.top - mindmapState.offsetY) / mindmapState.scale;

    const clickedNode = mindmapState.nodes.find(n => {
      const dx = n.x - mouseX;
      const dy = n.y - mouseY;
      return Math.sqrt(dx * dx + dy * dy) <= n.size + 4;
    });

    if (clickedNode) {
      mindmapState.selectedNode = clickedNode;
      mindmapState.draggingNode = clickedNode;
      showNodeDrawer(clickedNode);
    } else {
      mindmapState.panning = true;
      mindmapState.panStart = { x: e.clientX - mindmapState.offsetX, y: e.clientY - mindmapState.offsetY };
    }
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left - mindmapState.offsetX) / mindmapState.scale;
    const mouseY = (e.clientY - rect.top - mindmapState.offsetY) / mindmapState.scale;

    if (mindmapState.draggingNode) {
      mindmapState.draggingNode.x = mouseX;
      mindmapState.draggingNode.y = mouseY;
    } else if (mindmapState.panning) {
      mindmapState.offsetX = e.clientX - mindmapState.panStart.x;
      mindmapState.offsetY = e.clientY - mindmapState.panStart.y;
    } else {
      mindmapState.hoveredNode = mindmapState.nodes.find(n => {
        const dx = n.x - mouseX;
        const dy = n.y - mouseY;
        return Math.sqrt(dx * dx + dy * dy) <= n.size + 4;
      });
      canvas.style.cursor = mindmapState.hoveredNode ? 'pointer' : 'grab';
    }
  });

  window.addEventListener('mouseup', () => {
    mindmapState.draggingNode = null;
    mindmapState.panning = false;
  });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
    mindmapState.scale = Math.max(0.3, Math.min(3, mindmapState.scale * zoomFactor));
  });
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, width, height, radius);
  } else {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}

/* 3D WebGL Engine with GEOMETRIC & BIOLOGICAL ARCHITECTURE */
function createCanvasSprite(label, hexColor, status) {
  const canvas = document.createElement('canvas');
  canvas.width = 300;
  canvas.height = 80;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(21, 21, 21, 0.92)';
  ctx.strokeStyle = LIMA_PALETTE.lime;
  ctx.lineWidth = 3;
  ctx.beginPath();
  drawRoundedRect(ctx, 10, 10, 280, 60, 16);
  ctx.fill();
  ctx.stroke();

  const statusDotColors = { "VALID": LIMA_PALETTE.lime, "MODIFIED": LIMA_PALETTE.amber, "INVALID": LIMA_PALETTE.red, "ORPHAN": LIMA_PALETTE.subtle };
  ctx.fillStyle = statusDotColors[status] || LIMA_PALETTE.lime;
  ctx.beginPath();
  ctx.arc(32, 40, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = 'bold 22px "Space Grotesk"';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'left';
  ctx.fillText(label.length > 18 ? label.substring(0, 16) + '...' : label, 50, 47);

  const texture = new THREE.CanvasTexture(canvas);
  const spriteMaterial = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(spriteMaterial);
  sprite.scale.set(130, 35, 1);
  return sprite;
}

function initThreeMindmap() {
  const container = document.getElementById('mindmap-3d-container');
  if (!container || typeof THREE === 'undefined') return;

  if (threeState.initialized) {
    if (threeState.animId) cancelAnimationFrame(threeState.animId);
    animateThree();
    return;
  }

  const width = container.clientWidth || 1200;
  const height = container.clientHeight || 800;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0A0A0A);
  scene.fog = new THREE.FogExp2(0x0A0A0A, 0.0006);

  const camera = new THREE.PerspectiveCamera(55, width / height, 1, 5000);
  camera.position.set(0, 300, 1200);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  let controls = null;
  if (typeof THREE.OrbitControls !== 'undefined') {
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.rotateSpeed = 0.7;
    controls.zoomSpeed = 1.2;
    controls.minDistance = 100;
    controls.maxDistance = 3500;
    controls.target.set(0, 0, 0);
  }

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xC2F500, 1.6);
  dirLight.position.set(400, 700, 400);
  scene.add(dirLight);

  const pointLight = new THREE.PointLight(0xA855F7, 2.5, 2000);
  pointLight.position.set(-500, -300, -400);
  scene.add(pointLight);

  const nodeMap = new Map();
  const nodeMeshes = [];

  const layersMap = {
    root: [],
    ontologies: [],
    groups: [],
    code: [],
    schemas: [],
    storage: []
  };

  mindmapState.nodes.forEach(n => {
    if (n.type === 'root') layersMap.root.push(n);
    else if (n.type === 'group') layersMap.groups.push(n);
    else if (n.ext === 'json' || n.type === 'schema') layersMap.schemas.push(n);
    else if (n.ext === 'py') layersMap.code.push(n);
    else if (n.path && n.path.startsWith('storage')) layersMap.storage.push(n);
    else layersMap.ontologies.push(n);
  });

  layersMap.root.forEach(node => {
    node.geoCategory = 'root';
    const geom = new THREE.IcosahedronGeometry(44, 1);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xC2F500,
      roughness: 0.1,
      metalness: 0.8,
      emissive: 0xC2F500,
      emissiveIntensity: 0.6
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(0, 0, 0);
    mesh.userData = node;

    const shellGeom = new THREE.IcosahedronGeometry(64, 1);
    const shellMat = new THREE.MeshBasicMaterial({
      color: 0xC2F500,
      wireframe: true,
      transparent: true,
      opacity: 0.35
    });
    const shell = new THREE.Mesh(shellGeom, shellMat);
    mesh.add(shell);
    threeState.nucleusShell = shell;

    const sprite = createCanvasSprite(node.label, node.color, node.status);
    sprite.position.set(0, 70, 0);
    mesh.add(sprite);

    scene.add(mesh);
    nodeMeshes.push(mesh);
    nodeMap.set(node.id, mesh);
  });

  function positionShellNodes(nodesList, shellRadius, geometryFactory, baseColor, geoCategory, yOffset = 0) {
    const count = nodesList.length;
    const phi = (1 + Math.sqrt(5)) / 2;

    nodesList.forEach((node, idx) => {
      node.geoCategory = geoCategory;
      const y = 1 - (idx / Math.max(1, count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = 2 * Math.PI * idx / phi;

      const posX = Math.cos(theta) * r * shellRadius;
      const posY = y * shellRadius * 0.6 + yOffset;
      const posZ = Math.sin(theta) * r * shellRadius;

      const geometry = geometryFactory(node);
      const material = new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: 0.3,
        metalness: 0.6,
        emissive: baseColor,
        emissiveIntensity: 0.35
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(posX, posY, posZ);
      mesh.userData = node;

      const sprite = createCanvasSprite(node.label, node.color, node.status);
      sprite.position.set(0, 34, 0);
      mesh.add(sprite);

      scene.add(mesh);
      nodeMeshes.push(mesh);
      nodeMap.set(node.id, mesh);
    });
  }

  positionShellNodes(
    layersMap.ontologies,
    260,
    () => new THREE.SphereGeometry(18, 32, 32),
    0xA855F7,
    'ontologies'
  );

  positionShellNodes(
    layersMap.groups,
    480,
    () => new THREE.OctahedronGeometry(26),
    0xC2F500,
    'groups'
  );

  positionShellNodes(
    layersMap.code,
    700,
    () => new THREE.TetrahedronGeometry(20),
    0x38BDF8,
    'code'
  );

  positionShellNodes(
    layersMap.schemas,
    900,
    () => new THREE.BoxGeometry(22, 22, 22),
    0xF59E0B,
    'schemas'
  );

  positionShellNodes(
    layersMap.storage,
    1100,
    () => new THREE.SphereGeometry(16, 16, 16),
    0x71717A,
    'schemas'
  );

  const edgeColors3D = {
    "depends_on": 0x38BDF8,
    "boot_sequence": 0xC2F500,
    "references": 0xA855F7,
    "generated_from": 0xF59E0B
  };

  const pulses = [];
  const linkLines = [];
  const pulseGeometry = new THREE.SphereGeometry(4, 12, 12);

  mindmapState.links.forEach(link => {
    const sMesh = nodeMap.get(link.source);
    const tMesh = nodeMap.get(link.target);
    if (!sMesh || !tMesh) return;

    const points = [sMesh.position, tMesh.position];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: edgeColors3D[link.type] || 0xA855F7,
      transparent: true,
      opacity: 0.6,
      linewidth: 2
    });

    const line = new THREE.Line(geometry, material);
    scene.add(line);
    linkLines.push({ line, sMesh, tMesh });

    // Neural Impulse Particles (Synaptic Firing)
    for (let p = 0; p < 2; p++) {
      const pulseColor = edgeColors3D[link.type] || 0xC2F500;
      const pulseMaterial = new THREE.MeshBasicMaterial({
        color: pulseColor,
        transparent: true,
        opacity: 0.95
      });
      const pulseMesh = new THREE.Mesh(pulseGeometry, pulseMaterial);
      scene.add(pulseMesh);

      pulses.push({
        mesh: pulseMesh,
        sMesh,
        tMesh,
        source: sMesh.position,
        target: tMesh.position,
        progress: Math.random(),
        speed: 0.003 + Math.random() * 0.006
      });
    }
  });

  // Background Synaptic Starfield Particle Cloud
  const starGeometry = new THREE.BufferGeometry();
  const starCount = 800;
  const starPositions = new Float32Array(starCount * 3);

  for (let i = 0; i < starCount * 3; i += 3) {
    starPositions[i] = (Math.random() - 0.5) * 3200;
    starPositions[i + 1] = (Math.random() - 0.5) * 3200;
    starPositions[i + 2] = (Math.random() - 0.5) * 3200;
  }

  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMaterial = new THREE.PointsMaterial({
    color: 0xC2F500,
    size: 2.5,
    transparent: true,
    opacity: 0.35
  });
  const starField = new THREE.Points(starGeometry, starMaterial);
  scene.add(starField);

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  renderer.domElement.addEventListener('click', (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(nodeMeshes);

    if (intersects.length > 0) {
      const clickedMesh = intersects[0].object;
      flyToNode(clickedMesh);
      showNodeDrawer(clickedMesh.userData);
    }
  });

  threeState = { scene, camera, renderer, controls, nodeMeshes, nucleusShell: threeState.nucleusShell, pulses, linkLines, starField, raycaster, mouse, initialized: true };
  animateThree();
}

function filter3DGeometry(category) {
  if (!threeState.nodeMeshes) return;

  threeState.nodeMeshes.forEach(mesh => {
    if (category === 'all' || (mesh.userData && mesh.userData.geoCategory === category)) {
      mesh.visible = true;
    } else {
      mesh.visible = false;
    }
  });

  if (threeState.linkLines) {
    threeState.linkLines.forEach(l => {
      l.line.visible = l.sMesh.visible && l.tMesh.visible;
    });
  }

  if (threeState.pulses) {
    threeState.pulses.forEach(p => {
      p.mesh.visible = p.sMesh.visible && p.tMesh.visible;
    });
  }
}

function flyToNode(mesh) {
  if (!threeState.controls || !threeState.camera) return;

  const targetPos = mesh.position.clone();
  threeState.targetLookAt = targetPos;
  threeState.targetCamPos = new THREE.Vector3(targetPos.x, targetPos.y + 60, targetPos.z + 280);
  threeState.isFlying = true;
}

function animateThree() {
  if (mapMode !== '3d' || activeTab !== 'mindmap') return;
  threeState.animId = requestAnimationFrame(animateThree);

  const time = Date.now() * 0.0015;

  if (threeState.isFlying && threeState.targetCamPos && threeState.targetLookAt) {
    threeState.camera.position.lerp(threeState.targetCamPos, 0.08);
    threeState.controls.target.lerp(threeState.targetLookAt, 0.08);
    if (threeState.camera.position.distanceTo(threeState.targetCamPos) < 5) {
      threeState.isFlying = false;
    }
  }

  if (threeState.controls) threeState.controls.update();

  if (threeState.nucleusShell) {
    const pulseScale = 1 + Math.sin(time * 2) * 0.08;
    threeState.nucleusShell.scale.set(pulseScale, pulseScale, pulseScale);
    threeState.nucleusShell.rotation.y += 0.006;
    threeState.nucleusShell.rotation.x += 0.003;
  }

  // Neural Impulse Particles (Synapses Firing)
  if (threeState.pulses) {
    threeState.pulses.forEach(p => {
      if (p.mesh.visible) {
        p.progress += p.speed;
        if (p.progress >= 1) p.progress = 0;
        p.mesh.position.lerpVectors(p.source, p.target, p.progress);
      }
    });
  }

  // Background Starfield Slow Rotation
  if (threeState.starField) {
    threeState.starField.rotation.y += 0.0003;
  }

  threeState.nodeMeshes.forEach(mesh => {
    if (mesh.visible) {
      mesh.rotation.y += 0.005;
    }
  });

  renderMinimapRadar();

  threeState.renderer.render(threeState.scene, threeState.camera);
}

/* MINI-MAPA DE NAVEGAÇÃO RADAR (2D & 3D VIEWPORT) */
function renderMinimapRadar() {
  const canvas = document.getElementById('radar-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;

  ctx.clearRect(0, 0, width, height);

  // Linhas de Grade do Radar
  ctx.strokeStyle = 'rgba(42, 42, 42, 0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(width / 2, 0); ctx.lineTo(width / 2, height);
  ctx.moveTo(0, height / 2); ctx.lineTo(width, height / 2);
  ctx.stroke();

  if (!mindmapState.nodes.length) return;

  if (mapMode === '2d') {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    mindmapState.nodes.forEach(n => {
      if (n.x < minX) minX = n.x;
      if (n.x > maxX) maxX = n.x;
      if (n.y < minY) minY = n.y;
      if (n.y > maxY) maxY = n.y;
    });

    const padding = 60;
    minX -= padding; maxX += padding;
    minY -= padding; maxY += padding;
    const rangeX = maxX - minX || 1;
    const rangeY = maxY - minY || 1;

    // Desenhar nós no radar
    mindmapState.nodes.forEach(n => {
      const rx = ((n.x - minX) / rangeX) * width;
      const ry = ((n.y - minY) / rangeY) * height;

      ctx.beginPath();
      ctx.arc(rx, ry, n.type === 'root' ? 3.5 : 2, 0, Math.PI * 2);
      ctx.fillStyle = n.color || LIMA_PALETTE.lime;
      ctx.fill();
    });

    // Desenhar Retângulo de Viewport 2D
    const mainCanvas = document.getElementById('mindmap-canvas');
    if (mainCanvas) {
      const vLeft = (-mindmapState.offsetX) / mindmapState.scale;
      const vTop = (-mindmapState.offsetY) / mindmapState.scale;
      const vRight = vLeft + mainCanvas.width / mindmapState.scale;
      const vBottom = vTop + mainCanvas.height / mindmapState.scale;

      const rvx = ((vLeft - minX) / rangeX) * width;
      const rvy = ((vTop - minY) / rangeY) * height;
      const rvw = ((vRight - vLeft) / rangeX) * width;
      const rvh = ((vBottom - vTop) / rangeY) * height;

      ctx.strokeStyle = LIMA_PALETTE.lime;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rvx, rvy, rvw, rvh);
      ctx.fillStyle = 'rgba(194, 245, 0, 0.12)';
      ctx.fillRect(rvx, rvy, rvw, rvh);
    }
  } else if (mapMode === '3d' && threeState.camera) {
    const range = 2400;
    threeState.nodeMeshes.forEach(m => {
      if (!m.visible) return;
      const rx = ((m.position.x + range / 2) / range) * width;
      const ry = ((m.position.z + range / 2) / range) * height;

      ctx.beginPath();
      ctx.arc(rx, ry, m.userData.type === 'root' ? 3.5 : 2, 0, Math.PI * 2);
      ctx.fillStyle = m.userData.color || LIMA_PALETTE.lime;
      ctx.fill();
    });

    // Indicador da Câmera 3D
    const camX = ((threeState.camera.position.x + range / 2) / range) * width;
    const camZ = ((threeState.camera.position.z + range / 2) / range) * height;

    ctx.beginPath();
    ctx.arc(camX, camZ, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = LIMA_PALETTE.cyan;
    ctx.shadowColor = LIMA_PALETTE.cyan;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Vetor de Direção da Câmera 3D
    ctx.strokeStyle = LIMA_PALETTE.cyan;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(camX, camZ);
    ctx.lineTo(width / 2, height / 2);
    ctx.stroke();
  }
}

function setupMindmapControls() {
  document.getElementById('btn-zoom-in')?.addEventListener('click', () => {
    if (mapMode === '2d') mindmapState.scale *= 1.2;
    else if (threeState.camera) threeState.camera.position.z *= 0.8;
  });
  document.getElementById('btn-zoom-out')?.addEventListener('click', () => {
    if (mapMode === '2d') mindmapState.scale *= 0.8;
    else if (threeState.camera) threeState.camera.position.z *= 1.25;
  });
  document.getElementById('btn-zoom-reset')?.addEventListener('click', () => {
    if (mapMode === '2d') {
      mindmapState.scale = 1;
      mindmapState.offsetX = 0;
      mindmapState.offsetY = 0;
    } else if (threeState.controls && threeState.camera) {
      threeState.camera.position.set(0, 300, 1200);
      threeState.controls.target.set(0, 0, 0);
      threeState.controls.update();
    }
  });

  const btn2d = document.getElementById('btn-mode-2d');
  const btn3d = document.getElementById('btn-mode-3d');
  const canvas2d = document.getElementById('mindmap-canvas');
  const container3d = document.getElementById('mindmap-3d-container');
  const geoToolbar = document.getElementById('geo-filter-toolbar');

  btn2d.addEventListener('click', () => {
    mapMode = '2d';
    btn2d.classList.add('active');
    btn3d.classList.remove('active');
    canvas2d.style.display = 'block';
    container3d.style.display = 'none';
    if (geoToolbar) geoToolbar.style.display = 'none';
    resizeCanvas();
    requestAnimationFrame(renderMindmap);
  });

  btn3d.addEventListener('click', () => {
    mapMode = '3d';
    btn3d.classList.add('active');
    btn2d.classList.remove('active');
    canvas2d.style.display = 'none';
    container3d.style.display = 'block';
    if (geoToolbar) geoToolbar.style.display = 'flex';
    initThreeMindmap();
    resizeThree();
  });

  document.querySelectorAll('.geo-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.geo-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filter3DGeometry(btn.dataset.geo);
    });
  });

  const slider = document.getElementById('timeline-slider');
  const sliderVal = document.getElementById('timeline-val');
  if (slider) {
    slider.addEventListener('input', (e) => {
      const v = e.target.value;
      sliderVal.innerText = `v0.${v} (${v == 5 ? 'Atual' : 'Histórico'})`;
    });
  }

  document.getElementById('close-drawer')?.addEventListener('click', () => {
    document.getElementById('node-drawer').style.display = 'none';
  });
}

function showNodeDrawer(node) {
  selectedExplainNode = node;
  const drawer = document.getElementById('node-drawer');
  drawer.style.display = 'block';

  document.getElementById('drawer-node-id').innerText = node.org_id || 'ORG-XXXX';
  document.getElementById('drawer-node-title').innerText = node.label;
  document.getElementById('drawer-node-desc').innerText = node.description || 'Objeto do Organismo Cognitivo.';

  const statusIcons = {
    "VALID": "🟢 Compilado & Validado",
    "IN_REVIEW": "🟡 Em Revisão",
    "RUNTIME": "🔵 Runtime Ativo",
    "HOT": "🟣 Hot Concept",
    "CACHE": "⚪ In-Memory Cache",
    "CONTRADICTION": "🔴 Contradição (Alerta)",
    "DEPRECATED": "🟠 Obsoleto",
    "MODIFIED": "🟡 Modificado",
    "INVALID": "🔴 Inválido",
    "ORPHAN": "⚪ Órfão"
  };

  const deps = node.depends_on || [];
  const consumers = node.consumers || [];

  const isHighRisk = (node.group === 'SOUL' || node.group === 'DNA' || node.group === 'CognicaoUniversal' || consumers.length > 3);
  const riskLabel = isHighRisk ? 'ALTO ⚠️' : (consumers.length > 0 ? 'MÉDIO ⚡' : 'BAIXO 🟢');
  const trustScore = (node.status === 'INVALID' || node.status === 'CONTRADICTION') ? '35%' : ((node.status === 'MODIFIED' || node.status === 'IN_REVIEW') ? '78%' : '98%');

  const body = document.getElementById('drawer-node-details');
  body.innerHTML = `
    <div><strong>Camada (Layer):</strong> ${node.group}</div>
    <div><strong>Saúde Ontológica:</strong> ${statusIcons[node.status] || '🟢 Compilado & Validado'}</div>
    <div><strong>Trust Score:</strong> <span style="color: var(--lime); font-weight: 700;">${trustScore}</span></div>
    <div><strong>Risco de Impacto:</strong> <span>${riskLabel}</span></div>
    <div><strong>Hash SHA-256:</strong> <code>[${node.hash || 'N/A'}]</code></div>
    <div><strong>Compilador / Validador:</strong> <code>v1.2.4 / v2.1</code></div>
    <div><strong>Depends On:</strong> ${deps.length ? deps.join(', ') : 'Nenhum'}</div>
    <div><strong>Consumers:</strong> ${consumers.length ? consumers.join(', ') : 'Nenhum'}</div>
  `;

  const actionBtn = document.getElementById('drawer-action-btn');
  if (node.path) {
    actionBtn.style.display = 'block';
    actionBtn.onclick = () => {
      document.querySelector('[data-tab="explorer"]').click();
      selectFile(node.path);
    };
  } else {
    actionBtn.style.display = 'none';
  }
}

function setupExplainModal() {
  const explainBtn = document.getElementById('btn-explain-node');
  const closeBtn = document.getElementById('close-explain-modal');
  const modal = document.getElementById('explain-modal');

  explainBtn.addEventListener('click', () => {
    if (!selectedExplainNode) return;
    const node = selectedExplainNode;

    document.getElementById('modal-node-label').innerText = `${node.label} (${node.org_id || 'ORG-XXXX'})`;
    const exp = node.explanation || {};

    document.getElementById('explain-why').innerText = exp.why_exists || `O nó ${node.label} define a estrutura de ontologias e dinâmica cognitiva.`;
    document.getElementById('explain-impact').innerText = exp.impact_of_removal || `A remoção de ${node.label} causaria instabilidade na camada ${node.group}.`;

    const depsUl = document.getElementById('explain-deps');
    const consumersUl = document.getElementById('explain-consumers');

    depsUl.innerHTML = (node.depends_on && node.depends_on.length) ? node.depends_on.map(d => `<li>${d}</li>`).join('') : '<li>Nenhuma (Primário)</li>';
    consumersUl.innerHTML = (node.consumers && node.consumers.length) ? node.consumers.map(c => `<li>${c}</li>`).join('') : '<li>Nenhum consumidor</li>';

    document.getElementById('explain-status').innerText = exp.validation_diagnosis || `Nó em estado ${node.status}. Integridade verificada.`;

    modal.style.display = 'flex';
  });

  closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
  });
}

function openTrustBreakdownModal(file) {
  const modal = document.getElementById('trust-breakdown-modal');
  if (!modal) return;

  const isInvalid = (file.status === 'INVALID' || file.status === 'CONTRADICTION');
  const isMod = (file.status === 'MODIFIED' || file.status === 'IN_REVIEW');
  const trustScore = isInvalid ? '35%' : (isMod ? '78%' : '98%');

  document.getElementById('trust-modal-heading').innerText = `${file.name} · Trust Score: ${trustScore}`;

  document.getElementById('ts-val-struct').innerText = isInvalid ? '10 / 30' : (isMod ? '24 / 30' : '30 / 30');
  document.getElementById('ts-val-schema').innerText = isInvalid ? '10 / 25' : (isMod ? '20 / 25' : '25 / 25');
  document.getElementById('ts-val-evid').innerText = isInvalid ? '0 / 20' : (isMod ? '15 / 20' : '20 / 20');
  document.getElementById('ts-val-recency').innerText = isMod ? '10 / 15' : '13 / 15';
  document.getElementById('ts-val-nocontr').innerText = isInvalid ? '0 / 10' : '10 / 10';

  modal.style.display = 'flex';
}

function setupTrustBreakdownModal() {
  const closeBtn = document.getElementById('close-trust-modal');
  const modal = document.getElementById('trust-breakdown-modal');

  closeBtn?.addEventListener('click', () => {
    modal.style.display = 'none';
  });
}

function setupSimulatorControls() {
  const btnStart = document.getElementById('btn-sim-start');
  const btnPause = document.getElementById('btn-sim-pause');
  const btnCancel = document.getElementById('btn-sim-cancel');
  const scenarioSelect = document.getElementById('sim-scenario-select');
  const speedSelect = document.getElementById('sim-speed-select');
  const modeBadge = document.getElementById('telemetry-mode-badge');

  if (!window.validationSimulator) return;

  btnStart?.addEventListener('click', () => {
    if (scenarioSelect) window.validationSimulator.setScenario(scenarioSelect.value);
    if (speedSelect) window.validationSimulator.setSpeed(parseFloat(speedSelect.value));
    window.validationSimulator.startSimulation();
    if (modeBadge) {
      modeBadge.innerText = 'Modo: SIMULATION (Live Validation Simulator v0.1)';
      modeBadge.style.borderColor = 'var(--cyan)';
      modeBadge.style.color = 'var(--cyan)';
    }
  });

  btnPause?.addEventListener('click', () => {
    window.validationSimulator.pauseSimulation();
  });

  btnCancel?.addEventListener('click', () => {
    window.validationSimulator.cancelSimulation();
    if (modeBadge) {
      modeBadge.innerText = 'Modo: DEMONSTRAÇÃO (fixture/runtime_demo.json)';
      modeBadge.style.borderColor = 'var(--lime)';
      modeBadge.style.color = 'var(--lime)';
    }
  });
}

function setupEventBusListeners() {
  if (!window.cognitiveEventBus) return;

  const timelineBox = document.getElementById('sim-event-timeline');

  window.cognitiveEventBus.subscribe('*', (evt) => {
    if (timelineBox) {
      if (timelineBox.children.length === 1 && timelineBox.children[0].innerText.includes('Nenhum evento emitido')) {
        timelineBox.innerHTML = '';
      }

      const statusColors = {
        'success': 'var(--lime)',
        'warning': 'var(--amber)',
        'error': 'var(--red)',
        'info': 'var(--cyan)'
      };

      const timeStr = new Date(evt.timestamp).toLocaleTimeString();
      const div = document.createElement('div');
      div.style.marginBottom = '6px';
      div.style.borderBottom = '1px dashed var(--border)';
      div.style.paddingBottom = '4px';
      div.innerHTML = `
        <span style="color: var(--subtle); font-size: 0.75rem;">[${timeStr}]</span>
        <span style="color: ${statusColors[evt.status] || 'var(--lime)'}; font-weight: bold;">[${evt.type}]</span>
        <span style="color: var(--fg);">${evt.source} &rsaquo; ${evt.target}</span>:
        <span style="color: var(--subtle);">${evt.payload.message || evt.payload.reason || ''}</span>
      `;
      timelineBox.prepend(div);
    }

    if (evt.target && mapMode === '3d' && threeState.initialized) {
      const mesh = nodeMap.get(evt.target);
      if (mesh) {
        flyToNode(mesh);
      }
    }

    if (evt.status === 'error') {
      showToast(`⚠️ ${evt.type}: ${evt.payload.message || evt.payload.reason}`, 'error');
    }
  });
}

function setupArchitectureModal() {
  const btn = document.getElementById('btn-explain-architecture');
  const closeBtn = document.getElementById('close-architecture-modal');
  const modal = document.getElementById('architecture-explanation-modal');

  btn?.addEventListener('click', () => {
    if (modal) modal.style.display = 'flex';
  });

  closeBtn?.addEventListener('click', () => {
    if (modal) modal.style.display = 'none';
  });
}

let originalMaterialColors = new Map();

function triggerRippleEngine(filePath) {
  const startNodeId = findNodeIdByPath(filePath);
  if (!startNodeId) return;

  const affected = new Set();
  const queue = [startNodeId];

  while (queue.length > 0) {
    const curr = queue.shift();
    if (affected.has(curr)) continue;
    affected.add(curr);

    mindmapState.links.forEach(link => {
      if (link.source === curr) {
        queue.push(link.target);
      }
    });
  }

  // 1. Highlight in 2D View
  mindmapState.nodes.forEach(node => {
    node.isRippleAffected = affected.has(node.id);
  });

  // 2. Highlight in 3D WebGL View
  if (threeState.initialized && threeState.nodeMeshes) {
    threeState.nodeMeshes.forEach(mesh => {
      if (mesh.userData && affected.has(mesh.userData.id)) {
        if (!originalMaterialColors.has(mesh.userData.id)) {
          originalMaterialColors.set(mesh.userData.id, {
            color: mesh.material.color.getHex(),
            emissive: mesh.material.emissive.getHex(),
            emissiveIntensity: mesh.material.emissiveIntensity
          });
        }
        mesh.material.color.setHex(0xFFB000);
        mesh.material.emissive.setHex(0xFFB000);
        mesh.material.emissiveIntensity = 0.85;
      }
    });
  }

  // 3. Update Sidebar Ripple HUD
  const hud = document.getElementById('ripple-hud');
  const structCountEl = document.getElementById('ripple-structural-count');
  const epistCountEl = document.getElementById('ripple-epist-count');
  const operCountEl = document.getElementById('ripple-oper-count');
  const contractsCountEl = document.getElementById('ripple-contracts-count');
  const listEl = document.getElementById('ripple-ontologies-list');
  const riskEl = document.getElementById('ripple-risk-badge');

  if (hud) {
    let epistCount = 0;
    let operCount = 0;
    let contractsCount = 0;
    const affectedLabels = [];

    affected.forEach(id => {
      const node = mindmapState.nodes.find(n => n.id === id);
      if (!node) return;

      if (id !== startNodeId) {
        affectedLabels.push(node.label);
      }

      if (node.path) {
        if (node.path.endsWith('.md')) {
          epistCount++;
        } else if (node.path.endsWith('.json') || node.path.endsWith('.py')) {
          operCount++;
        }
        if (node.path.endsWith('.json') || node.path.includes('contract') || node.path.endsWith('.yaml')) {
          contractsCount++;
        }
      }
    });

    if (structCountEl) structCountEl.innerText = affected.size;
    if (epistCountEl) epistCountEl.innerText = epistCount;
    if (operCountEl) operCountEl.innerText = operCount;
    if (contractsCountEl) contractsCountEl.innerText = contractsCount;

    if (listEl) {
      listEl.innerText = affectedLabels.length > 0 ? affectedLabels.join(' → ') : 'Apenas o próprio arquivo';
    }

    // Risk Assessment
    const risk = affected.size > 4 ? 'CRÍTICO ⚠️' : (affected.size > 1 ? 'MÉDIO ⚡' : 'BAIXO 🟢');
    const riskColor = affected.size > 4 ? LIMA_PALETTE.red : (affected.size > 1 ? LIMA_PALETTE.amber : LIMA_PALETTE.lime);

    if (riskEl) {
      riskEl.innerText = `RISCO: ${risk}`;
      riskEl.style.borderColor = riskColor;
      riskEl.style.color = riskColor;
      riskEl.style.background = 'rgba(30, 30, 30, 0.8)';
    }

    hud.style.display = 'block';
  }
}

function clearRippleEngine() {
  // 1. Clear 2D View
  mindmapState.nodes.forEach(node => {
    node.isRippleAffected = false;
  });

  // 2. Clear 3D WebGL View
  if (threeState.initialized && threeState.nodeMeshes) {
    threeState.nodeMeshes.forEach(mesh => {
      if (mesh.userData && originalMaterialColors.has(mesh.userData.id)) {
        const orig = originalMaterialColors.get(mesh.userData.id);
        mesh.material.color.setHex(orig.color);
        mesh.material.emissive.setHex(orig.emissive);
        mesh.material.emissiveIntensity = orig.emissiveIntensity;
      }
    });
    originalMaterialColors.clear();
  }

  // 3. Hide Sidebar Ripple HUD
  const hud = document.getElementById('ripple-hud');
  if (hud) {
    hud.style.display = 'none';
  }
}

function findNodeIdByPath(filePath) {
  if (!mindmapState.nodes) return null;
  const node = mindmapState.nodes.find(n => n.path === filePath);
  return node ? node.id : null;
}

function renderCapabilities(capabilities) {
  const container = document.getElementById('capabilities-grid');
  if (!container) return;

  if (!capabilities || capabilities.length === 0) {
    container.innerHTML = `<div class="runtime-card full-width" style="grid-column: 1 / -1; text-align: center; color: var(--subtle);">Nenhuma capacidade registrada no Kernel.</div>`;
    return;
  }

  container.innerHTML = capabilities.map(cap => {
    const statusClass = `status-${cap.status}`;
    const definedByLinks = cap.defined_by.map(d => `<a href="#" onclick="selectFileById('${d}'); return false;" style="color: var(--cyan); text-decoration: underline;">${d}</a>`).join(', ');
    const implementedByList = cap.implemented_by.map(i => `<span style="color: var(--purple);">${i}</span>`).join('<br>');
    const validatedByList = (cap.validated_by && cap.validated_by.length > 0) 
      ? cap.validated_by.map(v => `<span style="color: var(--lime);">${v}</span>`).join('<br>') 
      : '<span style="color: var(--subtle); font-style: italic;">Nenhum teste associado</span>';

    const emitsList = (cap.emits && cap.emits.length > 0)
      ? cap.emits.map(e => `<span class="cap-event-badge" style="color: var(--amber); border: 1px solid rgba(245,158,11,0.25);">${e}</span>`).join('')
      : '<span style="color: var(--subtle);">Nenhum</span>';

    const consumesList = (cap.consumes && cap.consumes.length > 0)
      ? cap.consumes.map(c => `<span class="cap-event-badge" style="color: var(--lime); border: 1px solid rgba(194,245,0,0.25);">${c}</span>`).join('')
      : '<span style="color: var(--subtle);">Nenhum</span>';

    const requiresList = (cap.requires && cap.requires.length > 0)
      ? cap.requires.map(r => `<span class="cap-id" style="font-size: 0.65rem; padding: 1px 4px; margin-right: 4px;">${r}</span>`).join('')
      : '<span style="color: var(--subtle);">Nenhuma</span>';

    return `
      <div class="capability-card">
        <div class="cap-header">
          <span class="cap-id">${cap.id}</span>
          <span class="cap-status ${statusClass}">${cap.status}</span>
        </div>
        <h4 class="cap-title">${cap.name}</h4>
        
        <div class="cap-details-section">
          <div class="cap-row">
            <span class="cap-row-lbl">📖 Definição (Ontologia):</span>
            <span class="cap-row-val">${definedByLinks}</span>
          </div>
          <div class="cap-row">
            <span class="cap-row-lbl">🐍 Implementação (Código):</span>
            <span class="cap-row-val">${implementedByList}</span>
          </div>
          <div class="cap-row">
            <span class="cap-row-lbl">🧪 Validação (Teste):</span>
            <span class="cap-row-val">${validatedByList}</span>
          </div>
          <div class="cap-row" style="margin-top: 4px;">
            <span class="cap-row-lbl">📥 Consome:</span>
            <div>${consumesList}</div>
          </div>
          <div class="cap-row" style="margin-top: 4px;">
            <span class="cap-row-lbl">📤 Emite:</span>
            <div>${emitsList}</div>
          </div>
          <div class="cap-row" style="margin-top: 4px; border-top: 1px dashed var(--border); padding-top: 6px;">
            <span class="cap-row-lbl">🔗 Requer Capacidades:</span>
            <div style="margin-top: 2px;">${requiresList}</div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function selectFileById(nodeId) {
  if (!mindmapState.nodes) return;
  const node = mindmapState.nodes.find(n => n.id === nodeId);
  if (node && node.path) {
    const explorerTabBtn = document.querySelector('.tab-btn[data-tab="explorer"]');
    if (explorerTabBtn) {
      explorerTabBtn.click();
    }
    selectFile(node.path);
    document.querySelectorAll('.tree-item.file').forEach(f => {
      if (f.dataset.path === node.path) {
        document.querySelectorAll('.tree-item.file').forEach(t => t.classList.remove('active'));
        f.classList.add('active');
        f.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }
}

function selectFileByLabel(label) {
  if (label === 'Runtime') {
    const rtBtn = document.querySelector('.tab-btn[data-tab="runtime"]');
    if (rtBtn) rtBtn.click();
    return;
  }
  if (!mindmapState.nodes) return;
  const cleanLabel = label.replace('.md', '').toLowerCase();
  const match = mindmapState.nodes.find(n => n.label.toLowerCase() === cleanLabel);
  if (match) {
    selectFileById(match.id);
  }
}

function renderArchitectureModal(nodes, links) {
  const flowContainer = document.getElementById('mcos-arch-flow');
  const layersContainer = document.getElementById('mcos-arch-layers');
  if (!flowContainer || !layersContainer) return;

  const docNodes = nodes.filter(n => n.id.startsWith('DOC_'));
  
  const layers = {
    "Constituicao": { emoji: "🏛️", title: "Constituição", files: ["CONSTITUTION.md"] },
    "Cosmos": { emoji: "🌌", title: "Cosmos & Leis", files: ["LEIS.md"] },
    "Ambiente": { emoji: "🌍", title: "Ambiente do Organismo", files: ["ENVIRONMENT.md"] },
    "Inicializacao": { emoji: "🌱", title: "Inicialização do Seed", files: ["PROJECT_SEED.md"] },
    "Identidade": { emoji: "🧠", title: "Identidade & Soul", files: ["SOUL.md"] },
    "Ontologia": { emoji: "🧬", title: "Contratos e DNA", files: ["DNA.md"] },
    "CognicaoUniversal": { emoji: "🧭", title: "Cognição Universal", files: ["UNIVERSAL_COGNITIVE_MODEL.md"] },
    "Epistemologia": { emoji: "📐", title: "Epistemologia & Validação", files: ["EPISTEMOLOGY.md"] },
    "Persistencia": { emoji: "💾", title: "Memory Manager", files: ["MEMORY.md"] },
    "Aprendizagem": { emoji: "📊", title: "Inteligência Coletiva", files: ["COLLECTIVE_INTELLIGENCE.md"] },
    "Implementacao": { emoji: "🚀", title: "Genesis & Metabolism", files: ["GENESIS.md", "METABOLISM.md", "CONSCIOUSNESS.md"] }
  };

  const flowSteps = [
    { from: "CONSTITUTION.md", to: "LEIS.md", label: "governa", fromColor: "var(--purple)", toColor: "var(--lime)" },
    { from: "LEIS.md", to: "DNA.md", label: "restringe", fromColor: "var(--lime)", toColor: "var(--cyan)" },
    { from: "DNA.md", to: "UNIVERSAL_COGNITIVE_MODEL.md", label: "estrutura", fromColor: "var(--cyan)", toColor: "var(--purple)" },
    { from: "UNIVERSAL_COGNITIVE_MODEL.md", to: "MEMORY.md", label: "medeia", fromColor: "var(--purple)", toColor: "var(--amber)" },
    { from: "MEMORY.md", to: "COLLECTIVE_INTELLIGENCE.md", label: "evidencia", fromColor: "var(--amber)", toColor: "var(--cyan)" },
    { from: "COLLECTIVE_INTELLIGENCE.md", to: "GENESIS.md", label: "orienta", fromColor: "var(--cyan)", toColor: "var(--purple)" },
    { from: "GENESIS.md", to: "Runtime", label: "executa", fromColor: "var(--purple)", toColor: "var(--lime)" }
  ];

  flowContainer.innerHTML = flowSteps.map(step => `
    <div style="display: flex; justify-content: space-between; align-items: center;">
      <span style="color: ${step.fromColor}; font-weight: bold; cursor: pointer; text-decoration: underline;" onclick="selectFileByLabel('${step.from}');">${step.from}</span>
      <span style="color: var(--subtle); font-size: 0.75rem;">&rarr; ${step.label} &rarr;</span>
      <span style="color: ${step.toColor}; font-weight: bold; cursor: pointer; text-decoration: underline;" onclick="selectFileByLabel('${step.to}');">${step.to}</span>
    </div>
  `).join('');

  layersContainer.innerHTML = Object.entries(layers).map(([layerKey, config]) => {
    const fileLabels = config.files.map(f => {
      const match = docNodes.find(n => n.label.toLowerCase() === f.replace('.md', '').toLowerCase());
      if (match) {
        return `<a href="#" onclick="selectFileById('${match.id}'); return false;" style="color: var(--fg); font-weight: 600; text-decoration: underline;">${f}</a>`;
      }
      return `<span style="color: var(--muted);">${f}</span>`;
    }).join(' & ');

    return `
      <div class="storage-item">
        <span>${config.emoji} ${config.title}:</span>
        <strong>${fileLabels}</strong>
      </div>
    `;
  }).join('');
}
