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
| `usage-band` | Mod: Zeile über der Eingabe mit 5h-/7d-Usage, Soll-Strich, Hochrechnung, Kontext, Prompt-Cache, letztem Turn und Session-Laufzeit. |
| `konnektoren` | Mod: Seitenleiste per `/konnektoren`, in der sich Konnektoren (MCP-Server) pro Projekt mit einem Klick ein- und ausschalten lassen. |

### learn-by-building

```
/plugin install learn-by-building@ljunker-skills
/learn-by-building rust --level anfaenger Schreibe einen CLI-Wortzähler für Textdateien
```

- `<sprache>` (Pflicht), `--level anfaenger|fortgeschritten|profi` (optional), danach die Aufgabe.
- Ein erneuter Aufruf im selben Verzeichnis setzt anhand der `LEARNING.md` fort, auch mit einer neuen Aufgabe in derselben Sprache.

### usage-band

```
/plugin install usage-band@ljunker-skills
```

Eine Mod (Hooks-Modul, kein Skill): Sie zeichnet direkt über der Eingabe eine Zeile mit

- **5h / 7d**: Balken mit verbrauchten Prozent, freiem Rest und Zeit bis zum Reset. Der senkrechte Strich zeigt, wie viel des Zeitfensters vergangen ist; liegt der Verbrauch rechts davon, färbt sich der Balken als Warnung.
- **Hochrechnung** beim bisherigen Durchschnittstempo: `✓ reicht` oder `⚠ leer in …`. In den ersten 10 % eines Fensters wird keine Hochrechnung angezeigt.
- **Ktx**: Füllstand des Kontextfensters, ab 80 % als Warnung.
- **Prompt-Cache**, Dauer und Tool-Aufrufe des **letzten Turns** und die **Laufzeit der Session**.

Die Werte sind die echten Rate-Limit-Werte der Engine (nur mit Abo, ab der ersten Antwort einer Session). Tests: `claude plugin test plugins/usage-band`.

### konnektoren

```
/plugin install konnektoren@ljunker-skills
```

Eine Mod (Hooks-Modul, kein Skill): `/konnektoren` öffnet eine Seitenleiste mit allen Konnektoren der Session, je mit einem Schiebeschalter.

- **Ein Klick schaltet um.** Die Auswahl wird pro Projektordner gespeichert.
- **Ausschalten** versteckt die Werkzeuge des Konnektors sofort vor Claude; in späteren Sessions im selben Projekt wird er gar nicht erst verbunden.
- **Einschalten** verbindet ihn wieder; klappt das nicht (z. B. Anmeldung nötig), erscheint der Grund als Hinweis.
- claude.ai-Konnektoren, die die Desktop-App unter einer internen Kennung durchreicht, werden mit Klarnamen angezeigt, soweit bekannt; die internen `ccd_…`-Server der App sind ausgeblendet.

Tests: `claude plugin test plugins/konnektoren`.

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
