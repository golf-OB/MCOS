import os
import re

FRONTMATTER_RE = re.compile(r'^---\r?\n(.*?)\r?\n---', re.DOTALL)

def parse_yaml_list(text):
    # Simple parser for YAML list style:
    # - ITEM
    items = []
    for line in text.split('\n'):
        line = line.strip()
        if line.startswith('-'):
            item = line[1:].strip().strip('"').strip("'")
            if item:
                items.append(item)
    return items

def parse_metadata(content):
    match = FRONTMATTER_RE.match(content)
    if not match:
        return None
    
    yaml_text = match.group(1)
    metadata = {}
    
    current_key = None
    list_lines = []
    
    for line in yaml_text.split('\n'):
        line_stripped = line.strip()
        if not line_stripped:
            continue
        
        # If it's a list item and we have an active list key
        if line_stripped.startswith('-') and current_key in ('depends_on', 'consumed_by', 'defines'):
            list_lines.append(line)
            continue
        
        # Parse key-value
        if ':' in line:
            # If we had a list being compiled, save it first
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

def main():
    directory = "."
    documents = {}
    
    for filename in os.listdir(directory):
        if filename.endswith(".md") and filename not in ("dependency_graph.md", "README.md"):
            filepath = os.path.join(directory, filename)
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
                
            meta = parse_metadata(content)
            if meta and "document" in meta:
                doc_name = meta["document"]
                documents[doc_name] = {
                    "filename": filename,
                    "layer": meta.get("layer", "Unknown"),
                    "depends_on": meta.get("depends_on", []),
                    "consumed_by": meta.get("consumed_by", []),
                    "defines": meta.get("defines", []),
                    "version": meta.get("version", "0.1")
                }
                
    # Define layer colors for Mermaid
    layer_colors = {
        "Cosmos": "#4B0082",         # Indigo
        "Ambiente": "#1E90FF",       # DodgerBlue
        "Inicializacao": "#20B2AA",   # LightSeaGreen
        "Identidade": "#FF8C00",      # DarkOrange
        "Ontologia": "#228B22",       # ForestGreen
        "CognicaoUniversal": "#7C3AED", # Violet
        "Constituicao": "#CD5C5C",    # IndianRed
        "Dinamica": "#BA55D3",        # MediumOrchid
        "Dinâmica": "#BA55D3",        # MediumOrchid
        "Consciencia": "#FFD700",     # Gold
        "Consciência": "#FFD700",     # Gold
        "Epistemologia": "#DC143C",   # Crimson
        "Persistencia": "#8B4513",    # SaddleBrown
        "Aprendizagem": "#008B8B",    # DarkCyan
        "Implementacao": "#4682B4",   # SteelBlue
        "Governanca": "#696969"       # DimGray
    }
    
    # Generate Mermaid graph
    mermaid = []
    mermaid.append("```mermaid")
    mermaid.append("flowchart TD")
    mermaid.append("    %% Node styles and definitions")
    
    # Add nodes grouped by layer or just direct definitions
    for doc_name, info in sorted(documents.items()):
        layer = info["layer"]
        # Safe escaping for labels
        label = f"{doc_name}<br/>({layer} v{info['version']})"
        mermaid.append(f'    {doc_name}["{label}"]')
        
    mermaid.append("")
    mermaid.append("    %% Dependency links")
    # Add links based on depends_on
    links = set()
    for doc_name, info in sorted(documents.items()):
        for dep in info["depends_on"]:
            if dep in documents:
                link = f"    {dep} --> {doc_name}"
                links.add(link)
                
    for link in sorted(links):
        mermaid.append(link)
        
    mermaid.append("")
    mermaid.append("    %% Color classes and styles")
    for doc_name, info in sorted(documents.items()):
        layer = info["layer"]
        color = layer_colors.get(layer, "#808080")
        mermaid.append(f"    style {doc_name} fill:{color},stroke:#fff,stroke-width:2px,color:#fff")
        
    mermaid.append("```")
    
    # Save the output to dependency_graph.md
    output_path = os.path.join(directory, "dependency_graph.md")
    
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write("# Grafo de Ontologias do Organismo Cognitivo\n\n")
        f.write("> Grafo gerado automaticamente a partir dos cabeçalhos YAML dos documentos.\n\n")
        f.write("\n".join(mermaid))
        f.write("\n")
        
    print(f"Grafo gerado com sucesso em {output_path}")

if __name__ == "__main__":
    main()
