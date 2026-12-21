#!/usr/bin/env python3
"""Validiert den Marketplace: Manifeste, Plugin-Pfade und SKILL.md-Frontmatter."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
errors: list[str] = []


def load_json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        errors.append(f"{path.relative_to(ROOT)}: fehlt")
    except json.JSONDecodeError as e:
        errors.append(f"{path.relative_to(ROOT)}: ungültiges JSON ({e})")
    return None


def frontmatter(path: Path) -> dict[str, str]:
    lines = path.read_text(encoding="utf-8").splitlines()
    if not lines or lines[0].strip() != "---":
        return {}
    data = {}
    for line in lines[1:]:
        if line.strip() == "---":
            return data
        if ":" in line and not line.startswith((" ", "\t")):
            key, value = line.split(":", 1)
            data[key.strip()] = value.strip()
    return {}  # kein schließendes ---


marketplace = load_json(ROOT / ".claude-plugin" / "marketplace.json")
if marketplace:
    for key in ("name", "owner", "plugins"):
        if key not in marketplace:
            errors.append(f"marketplace.json: Feld '{key}' fehlt")
    seen = set()
    for entry in marketplace.get("plugins", []):
        name = entry.get("name")
        if not name:
            errors.append("marketplace.json: Plugin-Eintrag ohne 'name'")
            continue
        if name in seen:
            errors.append(f"marketplace.json: Plugin '{name}' doppelt")
        seen.add(name)
        source = entry.get("source")
        if not isinstance(source, str) or not source.startswith("./"):
            continue  # externe Quellen (github, url) werden nicht lokal geprüft
        plugin_dir = (ROOT / source).resolve()
        if not plugin_dir.is_dir():
            errors.append(f"{name}: source '{source}' existiert nicht")
            continue
        manifest = load_json(plugin_dir / ".claude-plugin" / "plugin.json")
        if manifest:
            if manifest.get("name") != name:
                errors.append(f"{name}: plugin.json name '{manifest.get('name')}' passt nicht")
            if entry.get("version") and manifest.get("version") != entry.get("version"):
                errors.append(f"{name}: Version in plugin.json und marketplace.json unterschiedlich")
        skills = sorted((plugin_dir / "skills").glob("*/SKILL.md"))
        hooks = plugin_dir / "hooks" / "hooks.json"
        if hooks.is_file():
            load_json(hooks)
        if not skills and not hooks.is_file():
            errors.append(f"{name}: weder skills/*/SKILL.md noch hooks/hooks.json gefunden")
        for skill in skills:
            fm = frontmatter(skill)
            rel = skill.relative_to(ROOT)
            for key in ("name", "description"):
                if not fm.get(key):
                    errors.append(f"{rel}: Frontmatter-Feld '{key}' fehlt")
            if fm.get("name") and fm["name"] != skill.parent.name:
                errors.append(f"{rel}: name '{fm['name']}' passt nicht zum Ordnernamen")
        print(f"✓ {name}: {len(skills)} Skill(s)" + (", Hooks-Modul" if hooks.is_file() else ""))

if errors:
    print("\nFehler:", *errors, sep="\n  - ")
    sys.exit(1)
print("\nMarketplace ist gültig.")
