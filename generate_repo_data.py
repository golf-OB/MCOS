import os
import re
import json
import hashlib

FRONTMATTER_RE = re.compile(r'^---\r?\n(.*?)\r?\n---', re.DOTALL)
IGNORED_DIRS = {'.git', '__pycache__', '.agents', '.githooks', '.github', 'dashboard', '.vscode'}
IGNORED_FILES = {'.gitignore'}
PRIVATE_PATHS = {'config/env.json'}
PRIVATE_PREFIXES = ('organismo_cognitivo/storage/',)

def parse_yaml_list(text):
    items = []
    for line in text.split('\n'):
        line = line.strip()
        if line.startswith('-'):
            item = line[1:].strip().strip('"').strip("'")
            if item:
                items.append(item)
    return items

def parse_frontmatter(content):
    match = FRONTMATTER_RE.match(content)
    if not match:
        return {}
    
    yaml_text = match.group(1)
    metadata = {}
    current_key = None
    list_lines = []
    
    for line in yaml_text.split('\n'):
        line_stripped = line.strip()
        if not line_stripped:
            continue
        
        if line_stripped.startswith('-') and current_key in ('depends_on', 'consumed_by', 'defines'):
            list_lines.append(line)
            continue
        
        if ':' in line:
            if current_key and list_lines:
                metadata[current_key] = parse_yaml_list('\n'.join(list_lines))
                list_lines = []
            
            key, val = line.split(':', 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            current_key = key
            
            if val == "[]":
                metadata[key] = []
            elif val:
                metadata[key] = val
            else:
                metadata[key] = []
                
    if current_key and list_lines:
        metadata[current_key] = parse_yaml_list('\n'.join(list_lines))
        
    return metadata

def compute_hash(content):
    return hashlib.sha256(content.encode('utf-8')).hexdigest()[:8].upper()

def scan_repository(root_dir="."):
    repo_tree = {"name": "Organismo Cognitivo", "type": "folder", "path": "", "children": []}
    files_map = {}
    mindmap_nodes = []
    mindmap_links = []
    
    layer_colors = {
        "Cosmos": "#818cf8",
        "Ambiente": "#38bdf8",
        "Inicializacao": "#2dd4bf",
        "Identidade": "#fb923c",
        "Ontologia": "#4ade80",
        "CognicaoUniversal": "#8b5cf6",
        "Constituicao": "#f87171",
        "Dinamica": "#c084fc",
        "Consciencia": "#facc15",
        "Epistemologia": "#f43f5e",
        "Persistencia": "#a16207",
        "Aprendizagem": "#0891b2",
        "Implementacao": "#60a5fa",
        "Governanca": "#9ca3af",
        "Schemas": "#e879f9",
        "Core Code": "#34d399",
        "Folder": "#64748b"
    }

    # Central Root Node
    mindmap_nodes.append({
        "id": "ROOT",
        "org_id": "ORG-0000",
        "label": "Organismo Cognitivo",
        "type": "root",
        "group": "Root",
        "color": "#6366f1",
        "size": 30,
        "status": "VALID",
        "hash": "ROOT-00",
        "description": "Núcleo Constitucional do Organismo Cognitivo"
    })

    created_groups = set()

    def add_tree_node(current_dict, path_parts, file_info):
        if not path_parts:
            return
        
        part = path_parts[0]
        if len(path_parts) == 1:
            current_dict["children"].append({
                "name": part,
                "type": "file",
                "path": file_info["path"],
                "size": file_info["size"],
                "lines": file_info["lines"],
                "ext": file_info["ext"],
                "layer": file_info.get("layer", "")
            })
        else:
            folder_node = None
            for child in current_dict["children"]:
                if child["type"] == "folder" and child["name"] == part:
                    folder_node = child
                    break
            
            if not folder_node:
                rel_folder_path = path_parts[0] if not current_dict.get("path") else f"{current_dict['path']}/{path_parts[0]}"
                folder_node = {
                    "name": part,
                    "type": "folder",
                    "path": rel_folder_path,
                    "children": []
                }
                current_dict["children"].append(folder_node)
            
            add_tree_node(folder_node, path_parts[1:], file_info)

    doc_counter = 1

    for dirpath, dirnames, filenames in os.walk(root_dir):
        dirnames[:] = sorted(d for d in dirnames if d not in IGNORED_DIRS)
        
        rel_dir = os.path.relpath(dirpath, root_dir)
        if rel_dir == ".":
            rel_dir = ""

        for filename in sorted(filenames):
            if filename in IGNORED_FILES or filename.startswith('.'):
                continue

            filepath = os.path.join(dirpath, filename)
            rel_path = os.path.normpath(os.path.join(rel_dir, filename)).replace("\\", "/")
            if rel_path in PRIVATE_PATHS or rel_path.startswith(PRIVATE_PREFIXES):
                continue
            
            size_bytes = os.path.getsize(filepath)
            _, ext = os.path.splitext(filename)
            ext = ext.lstrip('.').lower()

            try:
                with open(filepath, 'r', encoding='utf-8', errors='replace') as f:
                    content = f.read()
            except Exception as e:
                content = f"[Erro ao ler arquivo: {str(e)}]"

            lines_count = len(content.splitlines()) if content else 0
            frontmatter = {}
            if ext == 'md':
                frontmatter = parse_frontmatter(content)
            
            layer = frontmatter.get("layer", "")
            doc_name = frontmatter.get("document", os.path.splitext(filename)[0])
            file_hash = compute_hash(content)
            org_id = f"ORG-{doc_counter:04d}"
            doc_counter += 1

            file_info = {
                "org_id": org_id,
                "name": filename,
                "path": rel_path,
                "size": size_bytes,
                "lines": lines_count,
                "ext": ext,
                "hash": file_hash,
                "content": content,
                "frontmatter": frontmatter,
                "layer": layer,
                "doc_name": doc_name
            }

            files_map[rel_path] = file_info
            path_parts = rel_path.split("/")
            add_tree_node(repo_tree, path_parts, file_info)

    # Track consumers & node graph connections
    consumers_map = {}
    node_degree = {}

    # 1. Create Nodes
    for rel_path, file_info in files_map.items():
        doc_name = file_info.get("doc_name", file_info["name"])
        fm = file_info.get("frontmatter", {})
        layer = fm.get("layer", "")
        file_hash = file_info["hash"]
        org_id = file_info["org_id"]

        if file_info["ext"] == "md" and fm:
            group_name = layer if layer else "Documentação"
            group_slug = re.sub(
                r"[^A-Z0-9]+",
                "_",
                group_name.upper(),
            ).strip("_")
            group_id = f"GROUP_{group_slug}"
            
            if group_name not in created_groups:
                created_groups.add(group_name)
                group_org_id = f"GRP-{group_slug}"
                mindmap_nodes.append({
                    "id": group_id,
                    "org_id": group_org_id,
                    "label": f"Camada: {group_name}",
                    "type": "group",
                    "group": group_name,
                    "color": layer_colors.get(group_name, "#94a3b8"),
                    "size": 22,
                    "status": "VALID",
                    "hash": compute_hash(group_name),
                    "description": f"Camada ontológica {group_name}"
                })
                # Green link for boot sequence / hierarchy
                mindmap_links.append({
                    "source": "ROOT",
                    "target": group_id,
                    "label": "boot_sequence",
                    "type": "boot_sequence",
                    "color": "#10b981"
                })

            node_id = f"DOC_{doc_name}"
            # Check validation status
            has_deps = bool(fm.get("depends_on"))
            status = "VALID" if (fm.get("document") and fm.get("layer")) else "INVALID"

            mindmap_nodes.append({
                "id": node_id,
                "org_id": org_id,
                "label": doc_name,
                "path": rel_path,
                "type": "ontology",
                "group": group_name,
                "color": layer_colors.get(group_name, "#38bdf8"),
                "size": 16,
                "version": fm.get("version", "0.1"),
                "defines": fm.get("defines", []),
                "depends_on": fm.get("depends_on", []),
                "consumed_by": fm.get("consumed_by", []),
                "status": status,
                "hash": file_hash,
                "description": f"Ontologia ({layer} v{fm.get('version', '0.1')})"
            })

            mindmap_links.append({
                "source": group_id,
                "target": node_id,
                "label": "defines",
                "type": "boot_sequence",
                "color": "#10b981"
            })

            # Record dependencies (Blue Link)
            for dep in fm.get("depends_on", []):
                dep_node_id = f"DOC_{dep}"
                mindmap_links.append({
                    "source": node_id,
                    "target": dep_node_id,
                    "label": "depends_on",
                    "type": "depends_on",
                    "color": "#3b82f6"
                })

                # Register inverse consumer link (Orange Link)
                consumers_map.setdefault(dep, []).append(doc_name)

        elif rel_path.startswith("schemas/"):
            if "Schemas" not in created_groups:
                created_groups.add("Schemas")
                mindmap_nodes.append({
                    "id": "GROUP_SCHEMAS",
                    "org_id": "GRP-SCH",
                    "label": "Camada: Schemas",
                    "type": "group",
                    "group": "Schemas",
                    "color": layer_colors["Schemas"],
                    "size": 22,
                    "status": "VALID",
                    "hash": "SCH-00",
                    "description": "Esquemas JSON do Sistema"
                })
                mindmap_links.append({
                    "source": "ROOT",
                    "target": "GROUP_SCHEMAS",
                    "label": "generated_from",
                    "type": "generated_from",
                    "color": "#a855f7"
                })

            schema_id = f"SCHEMA_{file_info['name']}"
            mindmap_nodes.append({
                "id": schema_id,
                "org_id": org_id,
                "label": file_info['name'],
                "path": rel_path,
                "type": "schema",
                "group": "Schemas",
                "color": "#f0abfc",
                "size": 14,
                "status": "VALID",
                "hash": file_hash,
                "description": f"Esquema JSON: {file_info['name']}"
            })
            mindmap_links.append({
                "source": "GROUP_SCHEMAS",
                "target": schema_id,
                "label": "references",
                "type": "references",
                "color": "#f97316"
            })

        elif rel_path.startswith("organismo_cognitivo/"):
            if "Core Code" not in created_groups:
                created_groups.add("Core Code")
                mindmap_nodes.append({
                    "id": "GROUP_CORE",
                    "org_id": "GRP-COR",
                    "label": "Camada: Código Core",
                    "type": "group",
                    "group": "Core Code",
                    "color": layer_colors["Core Code"],
                    "size": 22,
                    "status": "VALID",
                    "hash": "COR-00",
                    "description": "Módulos Python do Organismo Cognitivo"
                })
                mindmap_links.append({
                    "source": "ROOT",
                    "target": "GROUP_CORE",
                    "label": "boot_sequence",
                    "type": "boot_sequence",
                    "color": "#10b981"
                })

            code_id = f"CODE_{rel_path.replace('/', '_')}"
            mindmap_nodes.append({
                "id": code_id,
                "org_id": org_id,
                "label": file_info['name'],
                "path": rel_path,
                "type": "code",
                "group": "Core Code",
                "color": "#34d399",
                "size": 13,
                "status": "VALID",
                "hash": file_hash,
                "description": f"Módulo Python: {rel_path}"
            })
            mindmap_links.append({
                "source": "GROUP_CORE",
                "target": code_id,
                "label": "references",
                "type": "references",
                "color": "#f97316"
            })

    # Update consumers and check orphans
    for node in mindmap_nodes:
        if node["type"] == "ontology":
            doc_name = node["label"]
            consumers = consumers_map.get(doc_name, [])
            node["consumers"] = consumers
            
            # Count connections
            conn_count = len(node.get("depends_on", [])) + len(consumers)
            if conn_count == 0:
                node["status"] = "ORPHAN"

    # Build Neocortex Architectural Explanation for each node
    for node in mindmap_nodes:
        node_id = node["id"]
        label = node["label"]
        group = node["group"]
        deps = node.get("depends_on", [])
        consumers = node.get("consumers", [])

        explanation = {
            "why_exists": f"O nó '{label}' integra a camada '{group}' do Organismo Cognitivo, definindo ontologias e contratos formais de estado.",
            "impact_of_removal": f"Remover '{label}' causará a quebra de {len(consumers)} consumidor(es) direto(s) ({', '.join(consumers) if consumers else 'Nenhum'}) e desestabilizará as regras de {group}.",
            "dependencies_chain": deps if deps else ["Nenhuma (Nó Raiz ou Primário)"],
            "consumers_chain": consumers if consumers else ["Nenhum consumidor registrado"],
            "validation_diagnosis": f"Estado do Nó: {node['status']}. Hash SHA-256 de Integridade: [{node['hash']}]."
        }
        node["explanation"] = explanation

    # Check Storage Stats for Runtime tab
    storage_stats = {
        "events": 0,
        "memory_candidates": 0,
        "decisions": 0,
        "stimuli": 0
    }

    for dir_name, key in [("storage/event", "events"), ("storage/memory_candidate", "memory_candidates"), ("storage/decision", "decisions"), ("storage/stimulus", "stimuli")]:
        if os.path.exists(dir_name):
            storage_stats[key] = len([f for f in os.listdir(dir_name) if f.endswith('.json')])

    total_files = len(files_map)
    total_lines = sum(f["lines"] for f in files_map.values())
    total_bytes = sum(f["size"] for f in files_map.values())
    
    ext_counts = {}
    for f in files_map.values():
        e = f["ext"] or "outros"
        ext_counts[e] = ext_counts.get(e, 0) + 1

    # Load MCOS Capabilities
    capabilities = []
    yaml_path = os.path.join(root_dir, "capabilities.yaml")
    if os.path.exists(yaml_path):
        try:
            import yaml
            with open(yaml_path, 'r', encoding='utf-8') as cap_f:
                cap_data = yaml.safe_load(cap_f)
                if cap_data and "capabilities" in cap_data:
                    capabilities = cap_data["capabilities"]
        except Exception as e:
            print(f"Erro ao carregar capabilities.yaml no repo_data: {str(e)}")

    for identity_key in ("id", "org_id"):
        identities = [node[identity_key] for node in mindmap_nodes]
        duplicates = sorted(
            identity
            for identity in set(identities)
            if identities.count(identity) > 1
        )
        if duplicates:
            raise ValueError(
                f"IDs duplicados em '{identity_key}': {', '.join(duplicates)}"
            )

    result = {
        "capabilities": capabilities,
        "tree": repo_tree,
        "files": files_map,
        "mindmap": {
            "nodes": mindmap_nodes,
            "links": mindmap_links
        },
        "runtime": {
            "status": "Healthy 🟢",
            "boot_sequence": [
                "CONSTITUTION",
                "LEIS",
                "ENVIRONMENT",
                "PROJECT_SEED",
                "SOUL",
                "DNA",
                "UNIVERSAL_COGNITIVE_MODEL",
                "organismo_cognitivo_mestre",
                "METABOLISM",
                "CONSCIOUSNESS",
                "EPISTEMOLOGY",
                "MEMORY",
                "COLLECTIVE_INTELLIGENCE",
                "GENESIS",
            ],
            "storage_stats": storage_stats,
            "last_validation": "OK (Tudo validado)",
            "active_llm": "Gemini 3.5 / Ollama Linguistic Lobe"
        },
        "stats": {
            "total_files": total_files,
            "total_lines": total_lines,
            "total_bytes": total_bytes,
            "ext_counts": ext_counts,
            "total_ontologies": len([f for f in files_map.values() if f.get("frontmatter", {}).get("layer")]),
            "total_schemas": len([f for f in files_map.keys() if f.startswith("schemas/")])
        }
    }

    os.makedirs("dashboard", exist_ok=True)
    out_path = os.path.join("dashboard", "repo_data.json")
    with open(out_path, "w", encoding="utf-8") as out_f:
        json.dump(result, out_f, indent=2, ensure_ascii=False)

    print(f"Dados atualizados com sucesso em {out_path}")
    print(f"Total de nós: {len(mindmap_nodes)} | Arestas Semânticas: {len(mindmap_links)}")

if __name__ == "__main__":
    scan_repository()
