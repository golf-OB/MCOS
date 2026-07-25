import os
import re
import sys

FRONTMATTER_RE = re.compile(r'^---\r?\n(.*?)\r?\n---', re.DOTALL)

def parse_yaml_list(text):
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

def parse_ontology_yaml(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        text = f.read()
        
    data = {}
    current_key = None
    sub_key = None
    
    for line in text.splitlines():
        line_stripped = line.rstrip()
        if not line_stripped or line_stripped.startswith('#'):
            continue
            
        indent = len(line_stripped) - len(line_stripped.lstrip())
        content = line_stripped.strip()
        
        if indent == 0:
            if content.endswith(':'):
                current_key = content[:-1].strip()
                data[current_key] = {}
                sub_key = None
        elif indent == 2:
            if ':' in content:
                k, v = content.split(':', 1)
                k = k.strip()
                v = v.strip()
                sub_key = k
                if v:
                    data[current_key][sub_key] = v
                else:
                    data[current_key][sub_key] = []
            elif content.startswith('-'):
                item = content[1:].strip().strip('"').strip("'")
                if isinstance(data[current_key], list):
                    data[current_key].append(item)
                else:
                    data[current_key] = [item]
        elif indent == 4:
            if content.startswith('-'):
                item = content[1:].strip().strip('"').strip("'")
                if isinstance(data[current_key][sub_key], list):
                    data[current_key][sub_key].append(item)
                else:
                    data[current_key][sub_key] = [item]
    return data

def validate_knowledge(errors):
    knowledge_dir = "knowledge"
    if not os.path.exists(knowledge_dir):
        os.makedirs(knowledge_dir, exist_ok=True)
        return

    schema_path = "schema_knowledge.json"
    if not os.path.exists(schema_path):
        errors.append(f"Arquivo de schema '{schema_path}' nao encontrado.")
        return

    import json
    import re
    
    with open(schema_path, 'r', encoding='utf-8') as f:
        schema = json.load(f)

    knowledge_items = {}

    for filename in os.listdir(knowledge_dir):
        if filename.endswith(".json"):
            filepath = os.path.join(knowledge_dir, filename)
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    item = json.load(f)
            except Exception as e:
                errors.append(f"[{filename}] Falha ao parsear JSON: {e}")
                continue

            required_keys = schema["required"]
            missing_keys = [k for k in required_keys if k not in item]
            if missing_keys:
                errors.append(f"[{filename}] Chaves obrigatorias ausentes: {missing_keys}")
                continue

            try:
                from organismo_cognitivo.core.cognitive_model import (
                    validate_cognitive_envelope,
                )

                validate_cognitive_envelope(
                    item["cognitive_envelope"],
                    ready_for_storage=True,
                )
            except (KeyError, TypeError, ValueError) as error:
                errors.append(
                    f"[{filename}] Cognitive Envelope invalido: {error}"
                )
                continue

            item_id = item.get("id")
            if not isinstance(item_id, str) or not re.match(r"^KNW-\d{4}$", item_id):
                errors.append(f"[{filename}] Campo 'id' deve ter formato KNW-XXXX (ex: KNW-0001). Obtido: {item_id}")
                continue

            if item_id in knowledge_items:
                errors.append(f"[{filename}] ID duplicado detectado: '{item_id}'")
            knowledge_items[item_id] = (filename, item)

            item_type = item.get("type")
            valid_types = schema["properties"]["type"]["enum"]
            if item_type not in valid_types:
                errors.append(f"[{filename}] Tipo invalido '{item_type}'. Valores aceitos: {valid_types}")
                continue

            evidence = item.get("evidence")
            if not isinstance(evidence, dict):
                errors.append(f"[{filename}] Campo 'evidence' deve ser um dicionario.")
                continue

            evidence_keys = ["experimental", "observational", "logical", "external"]
            missing_ev = [k for k in evidence_keys if k not in evidence]
            if missing_ev:
                errors.append(f"[{filename}] Subcampos de evidence ausentes: {missing_ev}")
                continue

            invalid_range = False
            for k in evidence_keys:
                val = evidence[k]
                if not isinstance(val, (int, float)) or not (0.0 <= val <= 1.0):
                    errors.append(f"[{filename}] Campo de evidencia '{k}' deve ser numero entre 0.0 e 1.0. Obtido: {val}")
                    invalid_range = True
            if invalid_range:
                continue

            confidence = item.get("confidence")
            if not isinstance(confidence, (int, float)) or not (0.0 <= confidence <= 1.0):
                errors.append(f"[{filename}] Campo 'confidence' deve ser numero entre 0.0 e 1.0. Obtido: {confidence}")
                continue

            state = item.get("state")
            valid_states = schema["properties"]["state"]["enum"]
            if state not in valid_states:
                errors.append(f"[{filename}] Estado invalido '{state}'. Valores aceitos: {valid_states}")
                continue

            last_verified = item.get("last_verified")
            if not isinstance(last_verified, str) or not re.match(r"^\d{4}-\d{2}-\d{2}$", last_verified):
                errors.append(f"[{filename}] Campo 'last_verified' deve estar no formato YYYY-MM-DD. Obtido: {last_verified}")
                continue

            affects_arch = item.get("affects_architecture")
            if not isinstance(affects_arch, bool):
                errors.append(f"[{filename}] Campo 'affects_architecture' deve ser booleano.")
                continue

            if affects_arch:
                if item_type not in ("Conhecimento", "Principio") or state != "ACEITO":
                    errors.append(f"[{filename}] Violacao Epistemica (Regra 1): Apenas itens de tipo 'Conhecimento' ou 'Principio' no estado 'ACEITO' podem alterar a arquitetura (affects_architecture=true). Tipo: {item_type}, Estado: {state}")

            if state == "ACEITO" and confidence < 0.70:
                errors.append(f"[{filename}] Violacao Epistemica (Regra 2): Itens no estado 'ACEITO' devem possuir confianca >= 0.70. Confianca obtida: {confidence}")

            if item_type in ("Conhecimento", "Principio"):
                ev_sum = evidence["experimental"] + evidence["logical"] + evidence["observational"]
                if ev_sum < 1.5:
                    errors.append(f"[{filename}] Violacao Epistemica (Regra 3): Itens consolidados do tipo '{item_type}' exigem soma de evidencias internas (experimental + logical + observational) >= 1.5. Soma obtida: {ev_sum:.2f}")

    for item_id, (filename, item) in knowledge_items.items():
        contradicts = item.get("contradicts", [])
        if not isinstance(contradicts, list):
            errors.append(f"[{filename}] Campo 'contradicts' deve ser uma lista.")
            continue
        for other_id in contradicts:
            if other_id not in knowledge_items:
                errors.append(f"[{filename}] Referencia de contradicao quebrada: ID '{other_id}' nao existe no diretorio de conhecimentos.")
            else:
                other_filename, other_item = knowledge_items[other_id]
                other_contradicts = other_item.get("contradicts", [])
                if item_id not in other_contradicts:
                    errors.append(f"[{filename}] Violacao de Integridade Bidirecional (Regra 4): '{item_id}' aponta contradicao para '{other_id}', mas '{other_id}' ({other_filename}) nao aponta de volta para '{item_id}'.")

def validate_genesis_contracts(errors):
    storage_dir = "storage"
    if not os.path.exists(storage_dir):
        os.makedirs(storage_dir, exist_ok=True)
        for sub in ("stimulus", "decision", "event", "memory_candidate"):
            os.makedirs(os.path.join(storage_dir, sub), exist_ok=True)
        return

    for sub in ("stimulus", "decision", "event", "memory_candidate"):
        os.makedirs(os.path.join(storage_dir, sub), exist_ok=True)

    import json
    import re

    def load_schema(name):
        path = os.path.join("schemas", f"{name}.json")
        if not os.path.exists(path):
            errors.append(f"Schema '{path}' nao encontrado.")
            return None
        with open(path, 'r', encoding='utf-8') as f:
            return json.load(f)

    stimulus_schema = load_schema("stimulus")
    decision_schema = load_schema("decision")
    event_schema = load_schema("event")
    memory_candidate_schema = load_schema("memory_candidate")

    if not (stimulus_schema and decision_schema and event_schema and memory_candidate_schema):
        return

    def validate_cognitive_document(item, label):
        try:
            from organismo_cognitivo.core.cognitive_model import (
                validate_cognitive_envelope,
            )

            validate_cognitive_envelope(
                item["cognitive_envelope"],
                ready_for_storage=True,
            )
        except (KeyError, TypeError, ValueError) as error:
            errors.append(f"[{label}] Cognitive Envelope invalido: {error}")
            return False
        return True

    stimuli = {}
    stim_dir = os.path.join(storage_dir, "stimulus")
    for filename in os.listdir(stim_dir):
        if filename.endswith(".json"):
            filepath = os.path.join(stim_dir, filename)
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    item = json.load(f)
            except Exception as e:
                errors.append(f"[{filename}] Falha ao parsear JSON de estimulo: {e}")
                continue

            item_id = item.get("id")
            if not isinstance(item_id, str) or not re.match(stimulus_schema["properties"]["id"]["pattern"], item_id):
                errors.append(f"[{filename}] ID de estimulo invalido: {item_id}")
                continue

            required = stimulus_schema["required"]
            missing = [k for k in required if k not in item]
            if missing:
                errors.append(f"[{filename}] Estimulo '{item_id}' com chaves ausentes: {missing}")
                continue
            if not validate_cognitive_document(item, filename):
                continue
            
            stimuli[item_id] = item

    decisions = {}
    dec_dir = os.path.join(storage_dir, "decision")
    for filename in os.listdir(dec_dir):
        if filename.endswith(".json"):
            filepath = os.path.join(dec_dir, filename)
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    item = json.load(f)
            except Exception as e:
                errors.append(f"[{filename}] Falha ao parsear JSON de decisao: {e}")
                continue

            item_id = item.get("id")
            if not isinstance(item_id, str) or not re.match(decision_schema["properties"]["id"]["pattern"], item_id):
                errors.append(f"[{filename}] ID de decisao invalido: {item_id}")
                continue

            required = decision_schema["required"]
            missing = [k for k in required if k not in item]
            if missing:
                errors.append(f"[{filename}] Decisao '{item_id}' com chaves ausentes: {missing}")
                continue
            if not validate_cognitive_document(item, filename):
                continue

            stim_id = item.get("stimulus_id")
            if stim_id not in stimuli:
                errors.append(f"[{filename}] Decisao '{item_id}' aponta para 'stimulus_id' '{stim_id}' que nao existe em storage/stimulus.")

            action = item.get("action", {})
            if isinstance(action, dict):
                act_type = action.get("type")
                if act_type == "alter_architecture":
                    ep_link = action.get("epistemology_link")
                    if not ep_link:
                        errors.append(f"[{filename}] Decisao '{item_id}' do tipo 'alter_architecture' exige 'epistemology_link' preenchido.")
                    else:
                        knw_file = os.path.join("knowledge", f"{ep_link.lower()}.json")
                        knw_found = False
                        knw_type = None
                        knw_state = None
                        
                        if os.path.exists(knw_file):
                            try:
                                with open(knw_file, 'r', encoding='utf-8') as f:
                                    knw_data = json.load(f)
                                    knw_found = True
                                    knw_type = knw_data.get("type")
                                    knw_state = knw_data.get("state")
                            except:
                                pass
                        
                        if not knw_found:
                            for k_file in os.listdir("knowledge"):
                                if k_file.endswith(".json"):
                                    try:
                                        with open(os.path.join("knowledge", k_file), 'r', encoding='utf-8') as f:
                                            k_data = json.load(f)
                                            if k_data.get("id") == ep_link:
                                                knw_found = True
                                                knw_type = k_data.get("type")
                                                knw_state = k_data.get("state")
                                                break
                                    except:
                                        pass
                        
                        if not knw_found:
                            errors.append(f"[{filename}] Decisao '{item_id}' de alteracao de arquitetura aponta para 'epistemology_link' '{ep_link}' que nao existe na pasta knowledge/.")
                        else:
                            if knw_type not in ("Conhecimento", "Principio") or knw_state != "ACEITO":
                                errors.append(f"[{filename}] Violacao de Seguranca Epistemica: Decisao '{item_id}' tenta alterar a arquitetura usando o link '{ep_link}', mas o tipo e '{knw_type}' (esperado: Conhecimento/Principio) e o estado e '{knw_state}' (esperado: ACEITO).")

            decisions[item_id] = item

    events = {}
    evt_dir = os.path.join(storage_dir, "event")
    for filename in os.listdir(evt_dir):
        if filename.endswith(".json"):
            filepath = os.path.join(evt_dir, filename)
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    item = json.load(f)
            except Exception as e:
                errors.append(f"[{filename}] Falha ao parsear JSON de evento: {e}")
                continue

            item_id = item.get("id")
            if not isinstance(item_id, str) or not re.match(event_schema["properties"]["id"]["pattern"], item_id):
                errors.append(f"[{filename}] ID de evento invalido: {item_id}")
                continue

            required = event_schema["required"]
            missing = [k for k in required if k not in item]
            if missing:
                errors.append(f"[{filename}] Evento '{item_id}' com chaves ausentes: {missing}")
                continue
            if not validate_cognitive_document(item, filename):
                continue

            dec_id = item.get("decision_id")
            if dec_id not in decisions:
                errors.append(f"[{filename}] Evento '{item_id}' aponta para 'decision_id' '{dec_id}' que nao existe em storage/decision.")

            events[item_id] = item

    mc_dir = os.path.join(storage_dir, "memory_candidate")
    for filename in os.listdir(mc_dir):
        if filename.endswith(".json"):
            filepath = os.path.join(mc_dir, filename)
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    item = json.load(f)
            except Exception as e:
                errors.append(f"[{filename}] Falha ao parsear JSON de candidato a memoria: {e}")
                continue

            item_id = item.get("id")
            if not isinstance(item_id, str) or not re.match(memory_candidate_schema["properties"]["id"]["pattern"], item_id):
                errors.append(f"[{filename}] ID de candidato a memoria invalido: {item_id}")
                continue

            required = memory_candidate_schema["required"]
            missing = [k for k in required if k not in item]
            if missing:
                errors.append(f"[{filename}] Candidato a memoria '{item_id}' com chaves ausentes: {missing}")
                continue
            if not validate_cognitive_document(item, filename):
                continue

            evt_id = item.get("event_id")
            if evt_id not in events:
                errors.append(f"[{filename}] Candidato a memoria '{item_id}' aponta para 'event_id' '{evt_id}' que nao existe em storage/event.")

def main():
    ontology_path = "ontology.yaml"
    if not os.path.exists(ontology_path):
        print(f"Error: {ontology_path} not found.")
        sys.exit(1)
        
    ontology = parse_ontology_yaml(ontology_path)
    
    errors = []
    documents = {}
    
    # 1. Parse all workspace files
    for filename in os.listdir("."):
        if filename.endswith(".md") and filename not in ("dependency_graph.md", "README.md"):
            filepath = os.path.join(".", filename)
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
                
            meta = parse_metadata(content)
            if meta and "document" in meta:
                doc_name = meta["document"]
                documents[doc_name] = {
                    "filename": filename,
                    "layer": meta.get("layer", "Unknown"),
                    "depends_on": meta.get("depends_on", []),
                    "consumed_by": meta.get("consumed_by", [])
                }
                
    # 2. Validate against ontology.yaml
    for doc_name, spec in ontology.items():
        if doc_name not in documents:
            errors.append(f"Documento '{doc_name}' declarado na ontologia nao foi encontrado no workspace (.md).")
            continue
            
        doc_info = documents[doc_name]
        
        # Check layer
        expected_layer = spec.get("layer")
        actual_layer = doc_info["layer"]
        if expected_layer != actual_layer:
            errors.append(f"[{doc_name}] Layer incompativel. Esperado: '{expected_layer}', Obtido: '{actual_layer}'.")
            
        # Check depends_on
        expected_deps = set(spec.get("depends_on", []))
        actual_deps = set(doc_info["depends_on"])
        if expected_deps != actual_deps:
            errors.append(f"[{doc_name}] dependencias (depends_on) incompativeis. Esperado: {sorted(expected_deps)}, Obtido: {sorted(actual_deps)}.")
            
    # 3. Validate bi-directional connectivity (Golden Rule)
    for doc_name, doc_info in documents.items():
        # Check that if A depends on B, B must consume A
        for dep in doc_info["depends_on"]:
            if dep in documents:
                dep_info = documents[dep]
                if doc_name not in dep_info["consumed_by"]:
                    errors.append(f"Violacao da Regra Dourada: '{doc_name}' depende de '{dep}', mas '{dep}' nao consome '{doc_name}' (`consumed_by`).")
            else:
                errors.append(f"[{doc_name}] Depende de '{dep}', que nao existe no workspace.")
                
        # Check that if A consumes B, B must depend on A
        for consumer in doc_info["consumed_by"]:
            if consumer in documents:
                consumer_info = documents[consumer]
                if doc_name not in consumer_info["depends_on"]:
                    errors.append(f"Violacao da Regra Dourada: '{doc_name}' e consumido por '{consumer}', mas '{consumer}' nao declara dependencia de '{doc_name}' (`depends_on`).")
            else:
                errors.append(f"[{doc_name}] Declarado consumido por '{consumer}', que nao existe no workspace.")

    # 4. Validate boot sequence defined in GENESIS
    genesis_spec = ontology.get("GENESIS", {})
    expected_boot = genesis_spec.get("boot_sequence", [])
    
    if "GENESIS" in documents:
        # Check boot sequence order
        boot_index = {name: idx for idx, name in enumerate(expected_boot)}
        
        for idx, name in enumerate(expected_boot):
            if name not in documents:
                errors.append(f"[GENESIS] Elemento da boot_sequence '{name}' nao encontrado no workspace.")
                continue
            # Ensure elements only depend on elements preceding them in the boot sequence
            doc_deps = documents[name]["depends_on"]
            for dep in doc_deps:
                if dep not in boot_index:
                    errors.append(f"[{name}] Depende de '{dep}' que nao esta na boot_sequence.")
                elif boot_index[dep] >= idx:
                    errors.append(f"Violacao de Ordem: '{name}' depende de '{dep}', mas '{dep}' aparece depois ou no mesmo indice da boot_sequence.")

    # 5. Validate knowledge files
    validate_knowledge(errors)

    # 6. Validate genesis contracts and trace integrity
    validate_genesis_contracts(errors)

    # Output results
    if errors:
        print("=== FALHA DE VALIDACAO ONTOLOGICA ===")
        for err in errors:
            print(f"- {err}")
        sys.exit(1)
    else:
        print("=== SUCESSO: Ontologia validada e em conformidade! ===")
        try:
            import generate_graph
            generate_graph.main()
            print("=== SUCESSO: Grafo de dependencias regenerado! ===")
        except Exception as e:
            print(f"Erro ao regenerar o grafo de dependencias: {e}")
        sys.exit(0)

if __name__ == "__main__":
    main()
