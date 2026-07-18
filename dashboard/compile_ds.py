import os
from pathlib import Path

def compile_design_system():
    ds_dir = Path(__file__).parent / "design-system"
    master_file = Path(__file__).parent / "Lima Design System.md"

    header = """# Lima Design System v1.2 · Master Specification (Compiled)
> **Manual Operacional & Especificação de Design do Organismo Cognitivo**
> Compilado automaticamente a partir dos módulos em `dashboard/design-system/`.

---

"""

    compiled_content = [header]

    if ds_dir.exists():
        files = sorted(ds_dir.glob("*.md"))
        for f in files:
            content = f.read_text(encoding="utf-8")
            compiled_content.append(f"<!-- Module: {f.name} -->\n" + content + "\n\n---\n\n")

    master_file.write_text("".join(compiled_content), encoding="utf-8")
    print(f"Lima Design System.md compilado com sucesso com {len(compiled_content)} modulos!")

if __name__ == "__main__":
    compile_design_system()
