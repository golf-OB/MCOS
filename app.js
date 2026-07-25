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
  setupTOCScrollListener();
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

  document.getElementById('rt-status').innerText = runtime.status || 'Healthy 🟢';
  document.getElementById('rt-llm').innerText = runtime.active_llm || 'Gemini 3.5';
  document.getElementById('rt-val').innerText = runtime.last_validation || 'OK';

  const storage = runtime.storage_stats || {};
  document.getElementById('rt-events').innerText = storage.events || 0;
  document.getElementById('rt-candidates').innerText = storage.memory_candidates || 0;
  document.getElementById('rt-decisions').innerText = storage.decisions || 0;
  document.getElementById('rt-stimuli').innerText = storage.stimuli || 0;

  const flowContainer = document.getElementById('boot-sequence-flow');
  const bootList = runtime.boot_sequence || ["CONSTITUTION", "LEIS", "ENVIRONMENT", "PROJECT_SEED", "SOUL", "DNA", "UNIVERSAL_COGNITIVE_MODEL", "organismo_cognitivo_mestre", "METABOLISM", "CONSCIOUSNESS", "EPISTEMOLOGY", "MEMORY", "COLLECTIVE_INTELLIGENCE", "GENESIS"];

  flowContainer.innerHTML = bootList.map((step, idx) => `
    <div class="boot-step-chip">
      <span>${idx + 1}. ${step}</span>
    </div>
    ${idx < bootList.length - 1 ? '<span class="boot-arrow">&rsaquo;</span>' : ''}
  `).join('');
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

  const badgesContainer = document.getElementById('file-badges');
  badgesContainer.innerHTML = `
    <span class="meta-badge">ID: ${file.org_id || 'ORG-XXXX'}</span>
    <span class="meta-badge">Hash: [${file.hash || 'N/A'}]</span>
    <span class="meta-badge">Linhas: ${file.lines}</span>
    ${file.layer ? `<span class="meta-badge layer">Camada: ${file.layer}</span>` : ''}
  `;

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
    } else {
      const lines = file.content.split('\n');
      const lineNumbers = lines.map((_, i) => i + 1).join('\n');
      const formattedCode = lines.map((line, i) => `<span id="line-${i + 1}" class="code-line">${highlightCodeLine(line, file.ext)}</span>`).join('\n');

      previewContainer.innerHTML = `
        <div class="code-viewer-container">
          <div class="line-numbers">${lineNumbers}</div>
          <div class="code-content">${formattedCode}</div>
        </div>
      `;
    }
  }
}

/* STICKY SUBMENU NAVBAR / MINI-TOC PARSER & BUILDER */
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
    <div class="toc-label"><span>📑 ÍNDICE DO DOCUMENTO</span></div>
    ${headings.map((h, i) => `
      <button class="toc-pill ${i === 0 ? 'active' : ''}" data-target-id="${h.id}">
        ${h.title}
      </button>
    `).join('')}
  `;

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
  if (!container) return;

  container.addEventListener('scroll', () => {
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
  ctx.roundRect(10, 10, 280, 60, 16);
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

  function positionShellNodes(nodesList, shellRadius, geometryFactory, baseColor, yOffset = 0) {
    const count = nodesList.length;
    const phi = (1 + Math.sqrt(5)) / 2;

    nodesList.forEach((node, idx) => {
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
    0xA855F7
  );

  positionShellNodes(
    layersMap.groups,
    480,
    () => new THREE.OctahedronGeometry(26),
    0xC2F500
  );

  positionShellNodes(
    layersMap.code,
    700,
    () => new THREE.TetrahedronGeometry(20),
    0x38BDF8
  );

  positionShellNodes(
    layersMap.schemas,
    900,
    () => new THREE.BoxGeometry(22, 22, 22),
    0xF59E0B
  );

  positionShellNodes(
    layersMap.storage,
    1100,
    () => new THREE.SphereGeometry(16, 16, 16),
    0x71717A
  );

  const edgeColors3D = {
    "depends_on": 0x38BDF8,
    "boot_sequence": 0xC2F500,
    "references": 0xA855F7,
    "generated_from": 0xF59E0B
  };

  mindmapState.links.forEach(link => {
    const sMesh = nodeMap.get(link.source);
    const tMesh = nodeMap.get(link.target);
    if (!sMesh || !tMesh) return;

    const points = [sMesh.position, tMesh.position];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: edgeColors3D[link.type] || 0xA855F7,
      transparent: true,
      opacity: 0.7,
      linewidth: 2
    });

    const line = new THREE.Line(geometry, material);
    scene.add(line);
  });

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

  threeState = { scene, camera, renderer, controls, nodeMeshes, nucleusShell: threeState.nucleusShell, raycaster, mouse, initialized: true };
  animateThree();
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

  threeState.nodeMeshes.forEach(mesh => {
    mesh.rotation.y += 0.005;
  });

  threeState.renderer.render(threeState.scene, threeState.camera);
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

  btn2d.addEventListener('click', () => {
    mapMode = '2d';
    btn2d.classList.add('active');
    btn3d.classList.remove('active');
    canvas2d.style.display = 'block';
    container3d.style.display = 'none';
    resizeCanvas();
    requestAnimationFrame(renderMindmap);
  });

  btn3d.addEventListener('click', () => {
    mapMode = '3d';
    btn3d.classList.add('active');
    btn2d.classList.remove('active');
    canvas2d.style.display = 'none';
    container3d.style.display = 'block';
    initThreeMindmap();
    resizeThree();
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

  const statusIcons = { "VALID": "🟢 Validado", "MODIFIED": "🟡 Modificado", "INVALID": "🔴 Inválido", "ORPHAN": "⚪ Órfão" };
  const deps = node.depends_on || [];
  const consumers = node.consumers || [];

  const body = document.getElementById('drawer-node-details');
  body.innerHTML = `
    <div><strong>Layer:</strong> ${node.group}</div>
    <div><strong>Status de Saúde:</strong> ${statusIcons[node.status] || '🟢 Validado'}</div>
    <div><strong>Hash SHA-256:</strong> <code>[${node.hash || 'N/A'}]</code></div>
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
