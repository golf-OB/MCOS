import os
import yaml
import json
import re

def validate_capabilities():
    yaml_path = "capabilities.yaml"
    schema_path = "schemas/capability.json"

    if not os.path.exists(yaml_path):
        print("[ERRO] capabilities.yaml nao existe.")
        return False

    if not os.path.exists(schema_path):
        print("[ERRO] schemas/capability.json nao existe.")
        return False

    # Load yaml data
    try:
        with open(yaml_path, 'r', encoding='utf-8') as f:
            data = yaml.safe_load(f)
    except Exception as e:
        print(f"[ERRO] Erro ao ler capabilities.yaml: {str(e)}")
        return False

    if not data or "capabilities" not in data:
        print("[ERRO] capabilities.yaml deve conter uma lista na raiz sob a chave 'capabilities'.")
        return False

    capabilities = data["capabilities"]
    ids = set()

    status_enum = ["proposed", "specified", "mocked", "implemented", "validated", "operational", "deprecated"]
    category_enum = ["kernel", "plugin", "lobes", "infrastructure"]

    errors = []

    for idx, cap in enumerate(capabilities):
        cap_id = cap.get("id")
        name = cap.get("name")
        category = cap.get("category")
        status = cap.get("status")
        defined_by = cap.get("defined_by")
        implemented_by = cap.get("implemented_by")
        validated_by = cap.get("validated_by", [])
        requires = cap.get("requires", [])
        cognitive_contract = cap.get("cognitive_contract")

        # Validate required fields
        if not cap_id:
            errors.append(f"Capacidade no índice {idx} não possui 'id'.")
            continue
        if not name:
            errors.append(f"Capacidade {cap_id} não possui 'name'.")
        if not category:
            errors.append(f"Capacidade {cap_id} não possui 'category'.")
        elif category not in category_enum:
            errors.append(f"Capacidade {cap_id} possui categoria inválida '{category}'. Válidas: {category_enum}")

        if not status:
            errors.append(f"Capacidade {cap_id} não possui 'status'.")
        elif status not in status_enum:
            errors.append(f"Capacidade {cap_id} possui status inválido '{status}'. Válidos: {status_enum}")

        if cognitive_contract != "schemas/cognitive_envelope.json":
            errors.append(
                f"Capacidade {cap_id} nao declara o Cognitive Envelope canonico."
            )

        # ID Pattern validation
        if not re.match(r"^CAP-\d{4}$", cap_id):
            errors.append(f"ID da capacidade '{cap_id}' está fora do padrão CAP-XXXX.")
        
        if cap_id in ids:
            errors.append(f"ID duplicado detectado: '{cap_id}'.")
        ids.add(cap_id)

        # defined_by validation
        if not isinstance(defined_by, list) or len(defined_by) == 0:
            errors.append(f"Capacidade {cap_id} precisa de pelo menos uma ontologia em 'defined_by'.")

        # File path existence validation
        if not isinstance(implemented_by, list):
            errors.append(f"Capacidade {cap_id}: 'implemented_by' deve ser uma lista de caminhos de arquivos.")
        else:
            for path in implemented_by:
                if not os.path.exists(path):
                    errors.append(f"Capacidade {cap_id}: Arquivo de implementação '{path}' não existe no repositório.")

        if not isinstance(validated_by, list):
            errors.append(f"Capacidade {cap_id}: 'validated_by' deve ser uma lista.")
        else:
            for path in validated_by:
                if not os.path.exists(path):
                    errors.append(f"Capacidade {cap_id}: Arquivo de teste/validação '{path}' não existe no repositório.")

    # Validate requires references
    for cap in capabilities:
        cap_id = cap.get("id")
        requires = cap.get("requires", [])
        for req_id in requires:
            if req_id not in ids:
                errors.append(f"Capacidade {cap_id} depende da capacidade inexistente '{req_id}'.")

    if errors:
        print(f"[ERRO] Validacao falhou com {len(errors)} erro(s):")
        for err in errors:
            print(f"  - {err}")
        return False

    print("[OK] Validacao de capacidades concluida com 100% de sucesso!")
    return True

if __name__ == "__main__":
    validate_capabilities()
