let repoData = null;
let currentSelectedPath = null;
let activeTab = 'explorer';
let mapMode = '2d'; // '2d' or '3d'
let isEditingMode = false;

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
  linkLines: [],
  raycaster: null,
  mouse: null,
  animId: null,
  initialized: false
};

// Initialize Application
document.addEventListener('DOMContentLoaded', async () => {
  setupTabNavigation();
  setupSidebarToggle();
  setupSearch();
  setupMindmapControls();
  setupEditorControls();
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

/* Sidebar Toggle logic */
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

/* Tab Navigation */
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
      }
    });
  });
}

/* Tree Explorer Renderer */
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
        ${item.layer ? `<span class="tree-badge" style="background: rgba(99,102,241,0.2); color:#818cf8;">${item.layer}</span>` : ''}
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

/* File Viewer & Demonstrator */
function selectFile(filePath) {
  currentSelectedPath = filePath;
  isEditingMode = false;

  const file = repoData.files[filePath];
  if (!file) return;

  // Breadcrumbs & Meta Badges
  document.getElementById('breadcrumb').innerHTML = filePath.split('/').map((part, idx, arr) => {
    return idx === arr.length - 1 ? `<span>${part}</span>` : `${part} &rsaquo; `;
  }).join('');

  const badgesContainer = document.getElementById('file-badges');
  badgesContainer.innerHTML = `
    <span class="meta-badge">Ext: .${file.ext}</span>
    <span class="meta-badge">Linhas: ${file.lines}</span>
    <span class="meta-badge">Tamanho: ${(file.size / 1024).toFixed(1)} KB</span>
    ${file.layer ? `<span class="meta-badge layer">Camada: ${file.layer}</span>` : ''}
  `;

  // Action Buttons
  const toggleEditBtn = document.getElementById('btn-toggle-edit');
  const saveBtn = document.getElementById('btn-save-file');
  toggleEditBtn.style.display = 'inline-flex';
  toggleEditBtn.innerHTML = '✏️ Modo Edição';
  saveBtn.style.display = 'none';

  renderFileViewContent(file);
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
      previewContainer.innerHTML = `
        <div class="code-viewer-container">
          <div class="line-numbers">${lineNumbers}</div>
          <div class="code-content">${escapeHtml(file.content)}</div>
        </div>
      `;
    }
  }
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
        }
      } else {
        showToast(`❌ ${res.message}`, 'error');
      }
    } catch (err) {
      showToast(`❌ Erro ao salvar: ${err.message}`, 'error');
    }
  });
}

/* Toast Notifications */
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  if (type === 'error') toast.style.borderColor = '#f43f5e';
  toast.innerText = message;

  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 4000);
}

/* Simple Markdown Renderer */
function renderMarkdown(md) {
  if (!md) return '';

  let content = md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  content = escapeHtml(content);

  content = content.replace(/^# (.*$)/gim, '<h1>$1</h1>');
  content = content.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  content = content.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  content = content.replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>');
  content = content.replace(/```([\s\S]*?)```/gim, '<pre><code>$1</code></pre>');
  content = content.replace(/`([^`]+)`/g, '<code>$1</code>');
  content = content.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  content = content.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  content = content.split('\n\n').map(p => {
    if (p.trim().startsWith('<h') || p.trim().startsWith('<pre') || p.trim().startsWith('<block') || p.trim().startsWith('<table')) {
      return p;
    }
    return `<p>${p.replace(/\n/g, '<br/>')}</p>`;
  }).join('');

  return content;
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
}

/* Search Functionality */
function setupSearch() {
  const input = document.getElementById('global-search');
  input.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    if (!q) {
      renderFileTree(repoData.tree);
      return;
    }

    const matchedFiles = Object.keys(repoData.files).filter(path => path.toLowerCase().includes(q));
    const container = document.getElementById('tree-root');
    container.innerHTML = '';

    matchedFiles.forEach(filePath => {
      const el = document.createElement('div');
      el.className = 'tree-item file';
      el.innerHTML = `
        <span class="tree-icon">📄</span>
        <span class="tree-label">${filePath}</span>
      `;
      el.addEventListener('click', () => {
        selectFile(filePath);
      });
      container.appendChild(el);
    });
  });
}

/* Render Metrics View */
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

/* 2D Canvas Mindmap */
function initMindmapData(data) {
  const canvas = document.getElementById('mindmap-canvas');
  if (!canvas) return;

  const width = canvas.clientWidth || 1200;
  const height = canvas.clientHeight || 800;

  mindmapState.nodes = data.nodes.map((node, i) => {
    const angle = (i / data.nodes.length) * Math.PI * 2;
    const radius = node.type === 'root' ? 0 : (node.type === 'group' ? 180 : 360 + Math.random() * 80);
    return {
      ...node,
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
        if (dist < 250) {
          const force = (250 - dist) / dist * 0.5;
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
        const targetDist = link.type === 'hierarchy' ? 160 : 120;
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

  mindmapState.links.forEach(link => {
    const s = nodeMap.get(link.source);
    const t = nodeMap.get(link.target);
    if (!s || !t) return;

    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(t.x, t.y);

    if (link.type === 'dependency') {
      ctx.strokeStyle = '#f43f5e';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
    } else {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.setLineDash([]);
      ctx.lineWidth = 1;
    }
    ctx.stroke();
  });

  mindmapState.nodes.forEach(node => {
    const isSelected = mindmapState.selectedNode === node;
    const isHovered = mindmapState.hoveredNode === node;

    ctx.beginPath();
    ctx.arc(node.x, node.y, node.size + (isSelected || isHovered ? 4 : 0), 0, Math.PI * 2);
    ctx.fillStyle = node.color || '#6366f1';
    ctx.shadowColor = node.color || '#6366f1';
    ctx.shadowBlur = isSelected || isHovered ? 15 : 6;
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = isSelected ? '#ffffff' : 'rgba(255,255,255,0.4)';
    ctx.lineWidth = isSelected ? 3 : 1;
    ctx.stroke();

    ctx.fillStyle = isSelected ? '#ffffff' : '#e2e8f0';
    ctx.font = node.type === 'root' ? 'bold 16px Outfit' : (node.type === 'group' ? 'bold 13px Inter' : '11px Inter');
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

/* 3D Three.js WebGL Engine */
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
  scene.background = new THREE.Color(0x090d16);
  scene.fog = new THREE.FogExp2(0x090d16, 0.0015);

  const camera = new THREE.PerspectiveCamera(60, width / height, 1, 3000);
  camera.position.set(0, 0, 800);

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
  }

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambientLight);

  const pointLight = new THREE.PointLight(0x6366f1, 2, 1200);
  pointLight.position.set(0, 200, 400);
  scene.add(pointLight);

  const pointLight2 = new THREE.PointLight(0x06b6d4, 1.5, 1200);
  pointLight2.position.set(-400, -200, -200);
  scene.add(pointLight2);

  const nodeMap = new Map();
  const nodeMeshes = [];

  mindmapState.nodes.forEach(node => {
    const radius = node.type === 'root' ? 24 : (node.type === 'group' ? 16 : 10);
    const geometry = new THREE.SphereGeometry(radius, 32, 32);
    const material = new THREE.MeshStandardMaterial({
      color: node.color || 0x6366f1,
      roughness: 0.3,
      metalness: 0.6,
      emissive: node.color || 0x6366f1,
      emissiveIntensity: 0.2
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set((node.x - width / 2) * 1.8, (height / 2 - node.y) * 1.8, (Math.random() - 0.5) * 300);
    mesh.userData = node;

    scene.add(mesh);
    nodeMeshes.push(mesh);
    nodeMap.set(node.id, mesh);
  });

  mindmapState.links.forEach(link => {
    const sMesh = nodeMap.get(link.source);
    const tMesh = nodeMap.get(link.target);
    if (!sMesh || !tMesh) return;

    const points = [sMesh.position, tMesh.position];
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: link.type === 'dependency' ? 0xf43f5e : 0x475569,
      transparent: true,
      opacity: link.type === 'dependency' ? 0.8 : 0.3,
      linewidth: link.type === 'dependency' ? 2 : 1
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
      const nodeData = clickedMesh.userData;
      showNodeDrawer(nodeData);
    }
  });

  threeState = {
    scene,
    camera,
    renderer,
    controls,
    nodeMeshes,
    raycaster,
    mouse,
    initialized: true
  };

  animateThree();
}

function animateThree() {
  if (mapMode !== '3d' || activeTab !== 'mindmap') return;

  threeState.animId = requestAnimationFrame(animateThree);

  if (threeState.controls) threeState.controls.update();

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
    } else if (threeState.controls) {
      threeState.controls.reset();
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

  document.getElementById('close-drawer')?.addEventListener('click', () => {
    document.getElementById('node-drawer').style.display = 'none';
  });
}

function showNodeDrawer(node) {
  const drawer = document.getElementById('node-drawer');
  drawer.style.display = 'block';

  document.getElementById('drawer-node-title').innerText = node.label;
  document.getElementById('drawer-node-desc').innerText = node.description || 'Nó do sistema.';

  const body = document.getElementById('drawer-node-details');
  body.innerHTML = `
    <div><strong>Tipo:</strong> ${node.type}</div>
    <div><strong>Grupo:</strong> ${node.group}</div>
    ${node.path ? `<div><strong>Caminho:</strong> <code>${node.path}</code></div>` : ''}
    ${node.version ? `<div><strong>Versão:</strong> v${node.version}</div>` : ''}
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
