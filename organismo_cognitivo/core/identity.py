from __future__ import annotations

import hashlib
import json
from pathlib import Path

from .contracts import IntegrityError, document_hash


def file_hash(path: Path) -> str:
    if not path.is_file():
        raise IntegrityError(f"Arquivo de identidade ausente: {path}")
    return hashlib.sha256(path.read_bytes()).hexdigest()


def validate_soul_hash(soul_path: Path, expected_hash: str) -> None:
    if file_hash(soul_path) != expected_hash:
        raise IntegrityError("SOUL.md mudou desde o ultimo checkpoint.")


def environment_hash(path: Path) -> str:
    if not path.is_file():
        raise IntegrityError(f"Arquivo de ambiente ausente: {path}")
    try:
        content = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as error:
        raise IntegrityError("Configuracao de ambiente invalida.") from error
    return document_hash(content)
