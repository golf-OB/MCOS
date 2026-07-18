import os
import re
import json

FRONTMATTER_RE = re.compile(r'^---\r?\n(.*?)\r?\n---', re.DOTALL)
IGNORED_DIRS = {'.git', '__pycache__', '.agents', '.githooks', '.github', 'dashboard', '.vscode'}
IGNORED_FILES = {'.gitignore'}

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
            
            if val:
                metadata[key] = val
            else:
                metadata[key] = []
                
    if current_key and list_lines:
        metadata[current_key] = parse_yaml_list('\n'.join(list_lines))
        
    return metadata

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
        "Constituicao": "#f87171",
        "Dinamica": "#c084fc",
        "Consciencia": "#facc15",
        "Epistemologia": "#f43f5e",
        "Persistencia": "#a16207",
        "Implementacao": "#60a5fa",
        "Governanca": "#9ca3af",
        "Schemas": "#e879f9",
        "Core Code": "#34d399",
        "Folder": "#64748b"
    }

    # Central Mind Map Node
    mindmap_nodes.append({
        "id": "ROOT",
        "label": "Organismo Cognitivo",
        "type": "root",
        "group": "Root",
        "color": "#6366f1",
        "size": 28,
        "description": "Repositório Central do Organismo Cognitivo"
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

    doc_meta_map = {}

    for dirpath, dirnames, filenames in os.walk(root_dir):
        dirnames[:] = [d for d in dirnames if d not in IGNORED_DIRS]
        
        rel_dir = os.path.relpath(dirpath, root_dir)
        if rel_dir == ".":
            rel_dir = ""

        for filename in filenames:
            if filename in IGNORED_FILES or filename.startswith('.'):
                continue

            filepath = os.path.join(dirpath, filename)
            rel_path = os.path.normpath(os.path.join(rel_dir, filename)).replace("\\", "/")
            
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

            file_info = {
                "name": filename,
                "path": rel_path,
                "size": size_bytes,
                "lines": lines_count,
                "ext": ext,
                "content": content,
                "frontmatter": frontmatter,
                "layer": layer,
                "doc_name": doc_name
            }

            files_map[rel_path] = file_info
            path_parts = rel_path.split("/")
            add_tree_node(repo_tree, path_parts, file_info)

            if frontmatter and "document" in frontmatter:
                doc_meta_map[doc_name] = file_info

    # Create Mind Map Nodes & Links
    for rel_path, file_info in files_map.items():
        doc_name = file_info.get("doc_name", file_info["name"])
        fm = file_info.get("frontmatter", {})
        layer = fm.get("layer", "")

        if file_info["ext"] == "md" and fm:
            group_name = layer if layer else "Documentação"
            group_id = f"GROUP_{group_name.upper()}"
            
            if group_name not in created_groups:
                created_groups.add(group_name)
                mindmap_nodes.append({
                    "id": group_id,
                    "label": f"Camada: {group_name}",
                    "type": "group",
                    "group": group_name,
                    "color": layer_colors.get(group_name, "#94a3b8"),
                    "size": 20,
                    "description": f"Camada ontológica {group_name}"
                })
                mindmap_links.append({"source": "ROOT", "target": group_id, "label": "contém camada", "type": "hierarchy"})

            node_id = f"DOC_{doc_name}"
            mindmap_nodes.append({
                "id": node_id,
                "label": f"{doc_name}",
                "path": rel_path,
                "type": "ontology",
                "group": group_name,
                "color": layer_colors.get(group_name, "#38bdf8"),
                "size": 15,
                "version": fm.get("version", "0.1"),
                "defines": fm.get("defines", []),
                "description": f"Ontologia ({layer} v{fm.get('version', '0.1')})"
            })

            mindmap_links.append({"source": group_id, "target": node_id, "label": "pertence a", "type": "membership"})

            for dep in fm.get("depends_on", []):
                dep_node_id = f"DOC_{dep}"
                mindmap_links.append({
                    "source": node_id,
                    "target": dep_node_id,
                    "label": "depende de",
                    "type": "dependency"
                })

        elif rel_path.startswith("schemas/"):
            if "Schemas" not in created_groups:
                created_groups.add("Schemas")
                mindmap_nodes.append({
                    "id": "GROUP_SCHEMAS",
                    "label": "Camada: Schemas",
                    "type": "group",
                    "group": "Schemas",
                    "color": layer_colors["Schemas"],
                    "size": 20,
                    "description": "Schemas JSON do Sistema"
                })
                mindmap_links.append({"source": "ROOT", "target": "GROUP_SCHEMAS", "label": "define estruturas", "type": "hierarchy"})

            schema_id = f"SCHEMA_{file_info['name']}"
            mindmap_nodes.append({
                "id": schema_id,
                "label": file_info['name'],
                "path": rel_path,
                "type": "schema",
                "group": "Schemas",
                "color": "#f0abfc",
                "size": 14,
                "description": f"Esquema JSON: {file_info['name']}"
            })
            mindmap_links.append({"source": "GROUP_SCHEMAS", "target": schema_id, "label": "schema", "type": "membership"})

        elif rel_path.startswith("organismo_cognitivo/"):
            if "Core Code" not in created_groups:
                created_groups.add("Core Code")
                mindmap_nodes.append({
                    "id": "GROUP_CORE",
                    "label": "Camada: Código Core",
                    "type": "group",
                    "group": "Core Code",
                    "color": layer_colors["Core Code"],
                    "size": 22,
                    "description": "Módulos Python do Organismo Cognitivo"
                })
                mindmap_links.append({"source": "ROOT", "target": "GROUP_CORE", "label": "executa", "type": "hierarchy"})

            code_id = f"CODE_{rel_path.replace('/', '_')}"
            mindmap_nodes.append({
                "id": code_id,
                "label": file_info['name'],
                "path": rel_path,
                "type": "code",
                "group": "Core Code",
                "color": "#34d399",
                "size": 12,
                "description": f"Módulo Python: {rel_path}"
            })
            mindmap_links.append({"source": "GROUP_CORE", "target": code_id, "label": "módulo", "type": "membership"})

    total_files = len(files_map)
    total_lines = sum(f["lines"] for f in files_map.values())
    total_bytes = sum(f["size"] for f in files_map.values())
    
    ext_counts = {}
    for f in files_map.values():
        e = f["ext"] or "outros"
        ext_counts[e] = ext_counts.get(e, 0) + 1

    result = {
        "tree": repo_tree,
        "files": files_map,
        "mindmap": {
            "nodes": mindmap_nodes,
            "links": mindmap_links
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

    print(f"Estrutura do repositório exportada com sucesso para: {out_path}")
    print(f"Total de arquivos: {total_files} | Total de linhas: {total_lines} | Nós do Mapa Mental: {len(mindmap_nodes)}")

if __name__ == "__main__":
    scan_repository()
