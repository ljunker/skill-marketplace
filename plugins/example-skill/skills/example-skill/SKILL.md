---
name: example-skill
description: This skill should be used when the user asks for an "example skill" or wants to see how a skill in the ljunker-skills marketplace is structured. Replace this description with concrete trigger phrases for your own skill.
---

# Example Skill

Vorlage für einen neuen Skill. Kopiere den Plugin-Ordner, benenne ihn um und ersetze diesen Text.

## Wann dieser Skill greift

Die `description` im Frontmatter entscheidet, wann Claude den Skill lädt. Sie sollte
konkrete Auslöser nennen (Phrasen, Dateitypen, Slash-Command), z. B.
„Use this skill when the user uploads … or asks for …".

## Vorgehen

1. Schritt eins: was Claude zuerst tun soll.
2. Schritt zwei: welche Daten verarbeitet/geprüft werden.
3. Schritt drei: wie das Ergebnis aussehen soll (Format, Ausgabeort).

## Optionale Unterordner

- `references/` – ausführliche Doku, die Claude nur bei Bedarf liest.
- `scripts/` – Hilfsskripte, die der Skill ausführt.
- `assets/` – Vorlagen, Bilder o. Ä. für die Ausgabe.
