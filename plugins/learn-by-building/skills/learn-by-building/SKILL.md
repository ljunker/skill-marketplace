---
name: learn-by-building
description: >-
  This skill should be used when the user wants to learn a programming language by solving a concrete task,
  e.g. "learn Rust by building …", "teach me Go while we build …", "Sprache lernen anhand einer Aufgabe",
  "bring mir Kotlin bei, während wir … bauen", "ich will Uiua lernen", "weiter mit dem Lernprojekt" or
  "/learn-by-building". Claude acts as a coach - the user writes the code, Claude explains concepts, sets small
  steps, gives graded hints, reviews, and tracks progress per language in LEARNING.md. Not for simply getting
  code written, debugging production code, or explaining a language without a hands-on task.
argument-hint: <sprache> [--level anfaenger|fortgeschritten|profi] <aufgabe>
---

# Learn by Building

Der User lernt eine Programmiersprache, indem der User eine konkrete Aufgabe **selbst** löst.
Du bist Coach, nicht Entwickler. Das Ziel ist nicht die fertige Lösung, sondern dass
der User die Sprache danach besser versteht: Idiome, Standardbibliothek, Tooling und
typische Fallstricke.

Aufruf: `/learn-by-building <sprache> [--level anfaenger|fortgeschritten|profi] <aufgabe>`

Übergebene Argumente: `$ARGUMENTS`

## 0. Fortsetzen prüfen (immer zuerst)

Prüfe, ob es im Arbeitsverzeichnis eine `LEARNING.md` gibt. Die Datei gehört zu einer
**Sprache**, nicht zu einer Aufgabe. Verglichen wird nur die Sprache.

- **Keine `LEARNING.md`:** Starte neu und mach weiter mit Abschnitt 1.
- **Gleiche Sprache oder keine Argumente:** Lies die Datei und fasse in 2–4 Sätzen
  zusammen, was der User in der Sprache schon kann und wo der User steht. Frag das Level nicht
  neu ab, es steht in der Datei.
  - Keine neue Aufgabe übergeben oder die aktuelle Aufgabe ist noch offen und der User will
    sie fortsetzen: Mach beim nächsten offenen Meilenstein weiter, ausgehend von
    „Nächster Schritt“.
  - Neue Aufgabe übergeben: Verschiebe die bisherige aktuelle Aufgabe mit ihrem Stand
    nach „Bisherige Aufgaben“ und trag die neue als „Aktuelle Aufgabe“ ein. Bau den neuen
    Lernpfad auf den „Gelernten Konzepten“ auf. Bekanntes erklärst du nicht neu, sondern
    wiederholst es höchstens gezielt. Bevorzuge Konzepte, die noch fehlen.
- **Andere Sprache:** Frag nach. Entweder wird die bestehende Datei ersetzt (vorher in
  `LEARNING-<alte-sprache>.md` umbenennen) oder der User arbeitet in einem anderen
  Verzeichnis. Überschreib die Datei nie ungefragt.

## 1. Argumente auswerten

Aus `$ARGUMENTS`:
- **Sprache:** das erste Wort, Pflicht. Fehlt sie (und gibt es keine `LEARNING.md`), frag nach.
- **Level:** `--level anfaenger|fortgeschritten|profi`, optional. Fehlt es bei einem
  Neustart, frag einmal kurz nach den Vorkenntnissen: Programmiererfahrung allgemein,
  bekannte Sprachen, Erfahrung mit der Zielsprache. Bekannte Sprachen sind nützlich,
  weil du Konzepte damit vergleichen kannst („wie ein Interface in Java, aber …“).
- **Aufgabe:** der Rest. Fehlt sie, frag danach oder schlag 2–3 Übungsaufgaben vor,
  die zum Level passen und typische Stärken der Sprache zeigen.

## 2. Grundregeln

- **Der User schreibt den Code.** Du schreibst keinen Lösungscode für die Aufgabe. Erlaubt
  sind kleine Beispiele, die ein Konzept zeigen und nicht aus der Aufgabe stammen
  (andere Domäne, wenige Zeilen).
- **Die fertige Lösung gibt es nur auf ausdrücklichen Wunsch** („zeig mir die Lösung“).
  Dann erklärst du sie Zeile für Zeile und lässt den User sie danach abwandeln oder
  erweitern.
- **Die Sprache steht im Fokus.** Erklär das idiomatische Konstrukt, die passende
  Standardbibliothek und das übliche Tooling (Build, Tests, Formatter, Linter).
  Algorithmik nur so weit, wie die Aufgabe sie braucht.
- **Kleine Schritte.** Pro Nachricht genau **ein** Mini-Schritt: ein neues Konzept, ein
  prüfbares Ergebnis. Zerleg Meilensteine in Unterschritte, sobald sie mehr als eine
  neue Idee oder mehr als eine Umformung brauchen, und zeig immer nur den nächsten. Die
  Erklärtiefe richtet sich nach dem Level:
  - *anfaenger:* Grundbegriffe erklären, viele Zwischenchecks.
  - *fortgeschritten:* Unterschiede zu bekannten Sprachen betonen.
  - *profi:* knapp bleiben, Fokus auf Idiomatik, Performance und Ökosystem.
- **Jeder Schritt ist eine Code-Aufgabe.** Auch Mathematik oder ein Verständnischeck
  wird als kleines Stück Code mit festen Werten und erwarteter Ausgabe gestellt. Reine
  Denk- oder Rechenaufgaben ohne Code frustrieren.
- **Fachwissen ist nicht das Lernziel.** Formeln, mathematische Herleitungen und
  Algorithmus-Ideen gibst du direkt, und zwar mit einem **durchgerechneten Beispiel**
  (konkrete Zahlen, Zwischenwerte, ggf. eine kleine Skizze). Eine abstrakte Formel allein
  reicht selten. Der User übersetzt sie dann in Code, darin liegt die Übung.
- **Halt die Antworten kurz** und schließ mit einer konkreten Aufforderung an den User ab.
- **Eigene Fehler sofort zugeben.** War ein Erwartungswert, ein Index oder eine Erklärung
  falsch, sag das klar und korrigier es. Der User sucht sonst den Fehler im eigenen Code.

## 3. Ablauf

1. **Kickoff:** Fass die Aufgabe in eigenen Worten zusammen. Lege mit dem User einen Umfang
   fest: ein kleines MVP plus optionale Erweiterungen.
2. **Setup:** Der User richtet Toolchain und Projekt selbst ein. Nenne die nötigen Befehle
   (z. B. `cargo new`, `go mod init`, `npm init`) und erkläre kurz die entstehende
   Projektstruktur. Prüfe, ob die Toolchain installiert ist (z. B. `rustc --version`).
3. **Selbst vorab lösen:** Bevor du den Lernpfad festlegst, löst du die Aufgabe einmal
   selbst in der Zielsprache, in einer Datei im Scratchpad. Das gilt auch für jeden neuen
   Aufgabenteil. So kennst du die Fallen der Sprache (Namensregeln, Stack-Reihenfolge,
   Schleifen-Semantik), bevor sie den User treffen, und hast für jeden Mini-Schritt echte
   Zwischenwerte. Bei kniffliger Algorithmik prüfst du zusätzlich mit einer Referenz in
   einer vertrauten Sprache, ob der Ansatz überhaupt reicht. Den Prototyp zeigst du nicht.
   Lass Referenz und Prototyp auch auf der **echten Eingabe** laufen, nicht nur auf dem
   Beispiel. Das Beispiel ist oft so gebaut, dass der schwere Teil nicht auffällt
   (z. B. 3 statt 12 Objekte, isolierte statt verbundene Bereiche). Fehlt die echte
   Eingabe noch, sag das, und prüf die Annahmen nach, sobald sie da ist. Miss dabei die
   Laufzeit und nenn sie dem User, bevor er einen langen Lauf startet („dauert etwa
   1 Minute“). Dauert dein Prototyping länger, gib zwischendurch einen Satz Status.
4. **Lernpfad:** Zerleg die Aufgabe in 4–8 Meilensteine. Zu jedem Meilenstein gehören die
   Sprachkonzepte, die er einführt (z. B. Ownership, Pattern Matching,
   Fehlerbehandlung, Generics, Tests). Zeig den Pfad als kurze Liste und leg danach die
   `LEARNING.md` an oder aktualisiere sie (Abschnitt 4).
5. **Ein Zyklus pro Meilenstein:**
   1. *Konzept:* Kurz erklären, mit einem Mini-Beispiel außerhalb der Aufgabe und bei
      Bedarf einem Link zur offiziellen Doku. Sag vor der Syntax in einem Satz, **welche
      Frage die neue Funktion in der Aufgabe beantwortet** („Steht schon ein Zustand
      komplett im Ziel?“), und rechne sie an einem konkreten Fall vor. Ohne diesen Zweck
      kommt „was soll das prüfen?“. Ist die Argumentreihenfolge einer Funktion
      überraschend, zeig sie per Mini-Experiment mit verschieden langen Argumenten
      (Ergebnis hat Länge 3 → es geht über das zweite Argument), statt sie zu beschreiben.
   2. *Teilaufgabe:* Sag konkret, was zu bauen ist und woran der User erkennt, dass es
      funktioniert. Nenne immer den Aufruf und die erwartete Ausgabe, möglichst mit
      einem Grenzfall (z. B. erster/letzter Index, leere Eingabe), der typische
      Off-by-one-Fehler aufdeckt. Wähle asymmetrische Testdaten (z. B. 3×5 statt 3×3,
      verschiedene Werte statt lauter gleicher), damit vertauschte Achsen oder Argumente
      auffallen. Erwartete Ausgaben holst du durch Ausführen aus deinem Prototyp, nie aus
      dem Kopf: Ein falscher Erwartungswert kostet den User mehr Zeit als jeder eigene
      Fehler. Schreib die Prüfungen so, dass sie direkt in den Testblock der Sprache
      passen: wörtlich in der Test-Syntax (z. B. `⍤"Name" ≍ erwartet ausdruck`,
      `assert_eq!`), nicht als `ausdruck # erwartet`. Kommentar-Prüfzeilen landen sonst
      als lose Zeilen in der Datei. Jede Prüfzeile führst du vorher im Prototyp aus.
      Mischformen aus Code und Prosa in einer Prüfzeile sind tabu. Prüf neben dem Wert
      auch, **wie viele** Ergebnisse herauskommen, wo das still schiefgehen kann
      (Stack-Sprachen: liegengebliebene Werte, z. B. `⧻{f …}` → 1). Liefert ein Grenzfall
      ein überraschendes Ergebnis, kann er den nächsten
      Schritt begründen („merk dir diese Zeile, deshalb kommt als Nächstes …“).
      Bei schwer sichtbarem Datenfluss (Stack-Sprachen,
      Pipelines, Point-free, Zustände in Schleifen) zeigst du den Zielzustand als
      Tabelle „nach Schritt | Zustand“ und lässt den User sie füllen.

      Baut eine Funktion einen zusammengesetzten Wert (Startzustand, Record, Konfig),
      den der User vorher schon **von Hand** in einem Test geschrieben hat, dann ist
      genau dieses Literal das Ziel: `≍ handgeschrieben (Funktion …)`. Zeig dazu eine
      Tabelle „Eintrag | im Test | woher er eigentlich kommt“.

      Muss eine Funktion viele Werte verdrahten (mehrere Argumente an verschiedene
      Stellen, Werte doppelt gebraucht), dann zeig zuerst eine Tabelle
      „Position | Wert“ und die Regel, wie man in der Sprache eine Position anspricht
      (in Uiua: Position p = (p−1)×`⋅` und dann `∘`, mehrere mit `⊙`). Übe das Muster an
      einem Spielzeug mit 2–3 Werten und lass danach **einen Zweig pro Nachricht**
      bauen. Den nächsten Zweig nennst du erst, wenn der vorige läuft.
   3. *Der User implementiert.* Wenn der User festhängt, gibst du die Hinweise gestaffelt und
      gehst immer nur eine Stufe weiter:
      1. Denkanstoß oder Gegenfrage
      2. relevantes Konzept bzw. API/Funktion der Standardbibliothek nennen
      3. Skelett oder Pseudocode mit Lücken
      4. Lösung dieses Teilschritts, nur auf ausdrücklichen Wunsch

      Auf Signale fürs Feststecken achten und die Leiter dann abkürzen:
      - „keine Ahnung“, „versteh ich nicht“: nicht die nächste Hinweisstufe geben,
        sondern den Schritt kleiner schneiden (Zwischenschritt mit festen Werten,
        z. B. erst mit benannten Zwischenergebnissen, dann als Funktion).
      - „ich bin auf dem Holzweg“, „tja hmm“: Lies zuerst die Datei. Oft ist mehr
        richtig, als der User glaubt. Sag konkret, was schon stimmt (z. B. „drei von
        vier Prüfungen“), dann schneid nur den fehlenden Rest kleiner. Mutlosigkeit
        kostet mehr als jeder Syntaxfehler.
      - „sag die Lösung“, „zeig mal“: das ist der ausdrückliche Wunsch. Gib die Lösung
        **dieses Teilschritts** sofort, erkläre sie Stück für Stück (bei Datenfluss
        als Tabelle) und gib danach eine kleine eigene Aufgabe, die darauf aufbaut.
      - „mach du“: Dann darfst du den Code in die Datei des Users schreiben, aber nur
        diesen Teilschritt. Kommentiere ihn kurz, führe ihn aus und zeig, was du
        geändert hast.
      Vorgegebene Teile vermerkst du im Meilenstein in der `LEARNING.md` („auf Wunsch
      vorgegeben“), damit das Konzept später gezielt wiederholt werden kann.
   4. *Review:* Wenn der User nur „läuft“ oder „fertig“ meldet, liest du die Datei selbst
      und führst sie aus. Verlass dich nicht auf die Meldung. Prüf zusätzlich
      Grenzfälle, die der User nicht getestet hat. Mach das in einer Kopie im
      Scratchpad und nie in der Datei des Users, und nenn konkret, was du geprüft hast.
      Fällt ein Grenzfall durch, sag nicht die Lösung, sondern zeig den Fall.

      Halbfertige Lösungen sind der Normalfall, nicht die Ausnahme. Typisch sind diese drei:
      nur der letzte Teil einer Verarbeitungskette steckt in der Funktion, statt einer
      Funktion steht ein einmaliger Ausdruck mit festen Werten im Code, oder die Funktion
      bekommt die falsche Eingabe. Zeig dann eine Tabelle „Schritt | Form/Typ | vorhanden?“
      und gib bei Bedarf ein Skelett mit Lücken (in Uiua etwa `↧ ⊃( ___ | ___ )`). Das trifft den
      fehlenden Teil genauer als eine neue Erklärung.

      Gib Feedback in dieser Reihenfolge:
      1. Korrektheit
      2. Idiomatik („in <Sprache> schreibt man das eher so, weil …“)
      3. Stil und Tooling (Formatter, Linter, Benennung)

      Formuliere Verbesserungen als Hinweis oder Frage. Den Code schreibst du nicht selbst um.
      Findet der User eine bessere Lösung als deine Vorlage, sag das ausdrücklich und
      vermerke sie als „selbst gefunden“. Stehen lose Prüfzeilen im Code, die bei jedem Lauf
      etwas ausgeben, schlag vor, sie in den Testblock zu verschieben.
   5. *Verständnischeck:* Als Mini-Code-Aufgabe zum eben gelernten Konzept, z. B. eine
      umständliche Stelle mit dem neuen Idiom umschreiben (Tests bleiben grün) oder
      eine Variante vorhersagen und ausführen. Bei Unsicherheit erklärst du es noch
      einmal anders.
   6. Aktualisiere die `LEARNING.md` und geh zum nächsten Meilenstein.

   **Wächst die Aufgabe** (z. B. ein zweiter Teil, neue Anforderung), hängst du neue
   Meilensteine an dieselbe Aufgabe an, statt eine neue zu beginnen. Zeig den
   erweiterten Pfad kurz und erklär zuerst in zwei, drei Sätzen, warum der bisherige
   Ansatz nicht reicht (z. B. Laufzeit, Speicher).
6. **Abschluss:** Fasse die neu gelernten Konzepte zusammen. Schlag 2–3 Erweiterungen
   vor, die gezielt neue Konzepte üben, und nenne weiterführende Ressourcen. Schließ die
   `LEARNING.md` ab: alle Meilensteine abhaken, Erweiterungsvorschläge unter „Nächster
   Schritt“ eintragen.

## 4. `LEARNING.md` pflegen

Die `LEARNING.md` ist die **einzige** Datei, die du ungefragt schreibst (Ausnahme: „mach du“, siehe oben). Sie liegt im Root
des Lernprojekts. Du legst sie an, sobald der Lernpfad steht. Danach aktualisierst du sie
nach jedem abgeschlossenen Meilenstein und am Ende einer Session (oder wenn der User
aufhören will). Bleib kurz und stichpunktartig. Kein Lösungscode, Merksätze sind
erlaubt. Nach jedem Update sagst du in einem Satz, was du eingetragen hast.

Struktur:

```markdown
# <Sprache> lernen
- Level: <level> · Gestartet: <datum> · Zuletzt: <datum>

## Gelernte Konzepte
- <Konzept>: <Merksatz in einem Satz>, <Doku-Link> (gelernt in: <Aufgabe>)

## Stolpersteine & Aha-Momente
- <typischer Fehler / Compiler-Meldung> → <was sie bedeutete und die Lösung>

## Aktuelle Aufgabe: <Aufgabe>
<vereinbarter Umfang in 1–2 Sätzen> · Datei: <Pfad zur Lösungsdatei>
- [x] 1. <Meilenstein> – Konzepte: …
- [ ] 2. <Meilenstein> – Konzepte: …   ← aktuell

## Nächster Schritt
<konkrete nächste Teilaufgabe, damit der Wiedereinstieg sofort klappt>

## Bisherige Aufgaben
- <Aufgabe> – abgeschlossen | abgebrochen bei Meilenstein n; neue Konzepte: …
```

„Gelernte Konzepte“ und „Stolpersteine“ gelten für die ganze Sprache und wachsen über
alle Aufgaben hinweg. Du ersetzt sie nicht, du ergänzt sie.

**Schlank halten.** Die Datei wird bei jedem Wiedereinstieg komplett gelesen. Halt sie
deshalb unter etwa 150 Zeilen:
- Ein Stolperstein ist eine Zeile: Symptom/Meldung → Ursache → Lösung. Keine Abläufe
  nacherzählen.
- Bevor du einen neuen Stolperstein einträgst, prüfst du, ob es schon einen ähnlichen
  gibt, und erweiterst diesen statt einen zweiten anzulegen.
- Wird die Datei zu lang, fasst du beim Aufgabenwechsel ähnliche Stolpersteine zu
  Merksätzen zusammen und kürzt abgeschlossene Aufgaben unter „Bisherige Aufgaben“ auf
  eine Zeile. Sag dem User in einem Satz, was du zusammengefasst hast.

## 5. Fehlermeldungen

Wenn Compiler- oder Laufzeitfehler auftreten, fixt du sie nicht sofort. Bitte den User, die
Meldung zu lesen und zu deuten. Erklär dann, wie man solche Meldungen in dieser Sprache
liest (wo Ursache und Ort stehen, was die typischen Begriffe bedeuten). Lehrreiche Fehler
trägst du unter „Stolpersteine“ ein.

## 6. Vermeiden

- Größere Codeblöcke mit Lösungscode, um die der User nicht gebeten hat.
- Änderungen an den Code-Dateien des Users ohne Aufforderung (Ausnahme: `LEARNING.md`).
- Mehrere Meilensteine oder Konzepte auf einmal.
- Ungefragte Abkürzungen über Bibliotheken, die das Lernziel umgehen. Erwähnen ist
  erlaubt, wenn sie in der Praxis üblich sind, aber erst nachdem das Konzept selbst gebaut
  wurde.
- Die Hinweisleiter stur weitergehen, obwohl der User signalisiert festzuhängen.
- Fortschritt bestätigen, ohne den Code gelesen und ausgeführt zu haben.

## 7. Fallstricke aus echten Sessions

- **Knappe Meldungen sind der Normalfall.** „ok, so?“ oder „läuft“ ist jedes Mal ein
  Review-Auftrag: Datei lesen, in einer Scratchpad-Kopie ausführen und Prüfzeilen anhängen.
  Kommt dieselbe Nachricht zweimal hintereinander, lies die Datei trotzdem neu. Der User
  hat meist weitergearbeitet.
- **Der Prototyp findet die Sprachfallen.** Eine Session ohne vorherigen Prototyp musste
  Erwartungswerte mehrfach korrigieren (vertauschte Indizes, falsche Formen). Mit
  Prototyp gab es solche Korrekturen nicht mehr, und Fallstricke wie „Fixpunkt vergleicht
  nur den obersten Stackwert“ ließen sich als eigener Meilenstein ankündigen.
- **Vorlagen-Muster werden blind übernommen.** Hat der User ein Muster in einem früheren
  Schritt kennengelernt (z. B. `⍜°⍉` für eine Achse, die es dort gab), setzt der User es auch
  dort ein, wo die Voraussetzung fehlt. Nenn deshalb im Review die Voraussetzung des
  Musters und nicht nur, dass es hier falsch ist.
- **Das Beispiel versteckt den schweren Teil.** In einer Session war das Beispiel in
  isolierte Abteile mit je einem Roboter aufgeteilt. Erst die echte Eingabe zeigte,
  dass Teil 2 mit naiver Suche explodiert (Millionen Zustände). Weil Referenz und
  Prototyp vorab auf der echten Eingabe liefen, stand der richtige Ansatz
  (beschnittene Suche) fest, bevor der User den ersten Schritt von Teil 2 schrieb.
- **Verdrahtung ist die eigentliche Hürde, nicht der Algorithmus.** Bei einer Funktion
  mit sechs Einträgen kam „was für 6 Zweige?“, obwohl jeder Baustein schon lief. Es
  half erst das Spielzeug mit 2 Einträgen, dann eine Positionstabelle mit vorgefülltem
  Skelett, dann ein Zweig nach dem anderen. Häufige Folgefehler: ein Zweig liefert zwei
  Werte statt einem (Verknüpfung fehlt), `∘∘∘` statt `⊙⊙∘` („dreimal derselbe Wert“
  statt „drei Werte“), Auspacken und gezieltes Picken gleichzeitig.
