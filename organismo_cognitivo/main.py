from __future__ import annotations

import argparse
from pathlib import Path

from .core.vital_pulse import VitalPulse
from .lobes.factory import LobeConfigurationError, build_linguistic_lobe, load_environment
from .lobes.ollama_linguistic_lobe import LobeUnavailableError


def build_parser() -> argparse.ArgumentParser:
    repository_root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(description="Genesis 0.1 do Organismo Cognitivo")
    parser.add_argument("--once", help="Processa um prompt e encerra.")
    parser.add_argument(
        "--storage-root",
        type=Path,
        default=repository_root / "organismo_cognitivo" / "storage",
    )
    parser.add_argument("--soul", type=Path, default=repository_root / "SOUL.md")
    parser.add_argument("--env", type=Path, default=repository_root / "config" / "env.json")
    return parser


def main() -> int:
    args = build_parser().parse_args()
    environment_path = args.env
    if not environment_path.exists():
        environment_path = Path(__file__).resolve().parents[1] / "config" / "env.example.json"

    try:
        lobe = build_linguistic_lobe(load_environment(environment_path))
        pulse = VitalPulse(args.storage_root, args.soul, environment_path, lobe)
        awakening = pulse.awaken()
    except LobeConfigurationError as error:
        print(f"Configuracao linguistica invalida: {error}")
        return 2

    print(pulse.greeting(awakening))

    if args.once:
        try:
            print(pulse.process_prompt(args.once).response)
        except LobeUnavailableError as error:
            print(error)
            return 3
        return 0

    while True:
        try:
            prompt = input("organismo> ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            break
        if prompt.lower() in {"exit", "quit", "sair"}:
            break
        if prompt:
            try:
                print(pulse.process_prompt(prompt).response)
            except LobeUnavailableError as error:
                print(error)

    pulse.shutdown()
    return 0
