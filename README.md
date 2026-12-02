# ljunker-skills – Claude Skill Marketplace

Persönlicher [Claude Code Plugin-Marketplace](https://code.claude.com/docs/en/plugin-marketplaces) für meine Claude Skills. Jeder Skill ist ein eigenes Plugin und kann einzeln installiert werden.

## Installation

```
/plugin marketplace add ljunker/skill-marketplace
/plugin install example-skill@ljunker-skills
```

Updates holen:

```
/plugin marketplace update ljunker-skills
```

## Verfügbare Skills

| Plugin | Beschreibung |
| --- | --- |
| `example-skill` | Vorlage für neue Skills |
| `learn-by-building` | Programmiersprache anhand einer Aufgabe lernen – du schreibst den Code, Claude coacht. Fortschritt pro Sprache in `LEARNING.md`. |

### learn-by-building

```
/plugin install learn-by-building@ljunker-skills
/learn-by-building rust --level anfaenger Schreibe einen CLI-Wortzähler für Textdateien
```

- `<sprache>` (Pflicht), `--level anfaenger|fortgeschritten|profi` (optional), danach die Aufgabe.
- Ein erneuter Aufruf im selben Verzeichnis setzt anhand der `LEARNING.md` fort, auch mit einer neuen Aufgabe in derselben Sprache.

## Aufbau

```
.claude-plugin/marketplace.json        # Marketplace-Manifest (Liste aller Plugins)
plugins/<plugin>/
  .claude-plugin/plugin.json           # Plugin-Manifest
  skills/<skill>/SKILL.md              # Skill (Frontmatter: name, description)
scripts/validate.py                    # Prüft Struktur und Manifeste
```

## Neuen Skill hinzufügen

1. Vorlage kopieren:
   ```bash
   cp -r plugins/example-skill plugins/mein-skill
   mv plugins/mein-skill/skills/example-skill plugins/mein-skill/skills/mein-skill
   ```
2. In `plugins/mein-skill/.claude-plugin/plugin.json` `name`, `description` und `version` anpassen.
3. In `SKILL.md` das Frontmatter (`name` = Ordnername, `description` mit konkreten Auslösern) und den Inhalt schreiben.
4. Eintrag in `.claude-plugin/marketplace.json` unter `plugins` ergänzen:
   ```json
   {
     "name": "mein-skill",
     "source": "./plugins/mein-skill",
     "description": "…",
     "version": "0.1.0"
   }
   ```
5. Validieren:
   ```bash
   python3 scripts/validate.py
   claude plugin validate .   # optional, falls Claude Code CLI installiert
   ```
6. Bei Änderungen an einem Skill die `version` in `plugin.json` **und** `marketplace.json` hochzählen, damit Updates erkannt werden.

Die Validierung läuft außerdem automatisch per GitHub Actions bei jedem Push und Pull Request.
