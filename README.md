# TheCraftedTech — Website

Quellcode der persönlichen Webseite von **TheCraftedTech**: ein Profil mit Überblick über meine Open-Source-Projekte, erreichbar unter

**<https://thecraftedtech.github.io/>**

Die Seite ist bewusst schlank: reines HTML, CSS und ein wenig JavaScript — **kein Build-Schritt, keine Frameworks, keine externen Dienste** (auch die Schriften liegen lokal). GitHub Pages liefert den Ordner direkt aus.

## Seiten

| Seite | Datei | Inhalt |
| --- | --- | --- |
| Start | `index.html` | Profil, Projekt-Teaser, Arbeitsweise |
| Projekte | `projekte/index.html` | Übersicht aller Projekte |
| OpenCue | `projekte/opencue.html` | Details zum DMX-Lichtstellpult für Windows und Linux (Beta) |
| Latina | `projekte/latina.html` | Details zur Latein-Lernseite |
| Minecraft Server Utilities | `projekte/minecraft-server-utilities.html` | Details zu den Online-Tools für Minecraft-Server |
| Pyfad | `projekte/pyfad.html` | Details zur Python-Lernseite |
| Home TV | `projekte/hometv.html` | Details zur Live-TV-App für den Fire TV |
| 404 | `404.html` | Eigene „Nicht gefunden“-Seite |
| Visitenkarte | `business-card.html` | Einbettbare digitale Visitenkarte (siehe unten) |
| Search Console | `google-search-console.html` | Hilfsseite: alle Adressen zum Kopieren und Abhaken (nicht verlinkt, `noindex`) |

Dazu `sitemap.xml` und `robots.txt` für Suchmaschinen.

## Features

- Responsives, dunkles Design mit Hover-Effekten, Scroll-Animationen und Lesefortschritt
- **Teilen-Menü** mit Vorschaubild (WhatsApp, Telegram, X, LinkedIn, E-Mail, Link kopieren, native Teilen-Funktion des Geräts)
- Eigene **Vorschaubilder** (1200 × 630) für Link-Vorschauen in Messengern und sozialen Netzwerken
- Lightbox für Screenshots, Kopieren-Buttons für Code-Blöcke
- SEO: Meta-Beschreibungen, Canonical-URLs, Open Graph, Twitter Cards, strukturierte Daten (JSON-LD), Sitemap
- Barrierefreiheit: Tastatursteuerung, Fokus-Stile, `prefers-reduced-motion` wird respektiert

## Projektstruktur

```
.
├── index.html               Startseite
├── projekte/                Projektübersicht und Detailseiten
├── assets/
│   ├── css/site.css         gemeinsames Stylesheet
│   ├── js/main.js           Icons, Teilen-Menü, Lightbox, Animationen …
│   ├── business-card/       Visitenkarte: Einstellungen, Karte, Konfigurator, Bild-Export, QR
│   ├── fonts/               Plus Jakarta Sans, IBM Plex Mono (lokal eingebunden)
│   └── img/                 Logo, Screenshots, og/ (Vorschaubilder), cards/ (Kartenbilder)
├── business-card.html       digitale Visitenkarte
├── tools/og/                Vorlage + Skript für die Vorschaubilder
├── tools/cards/             Skript für die Bilder der fertigen Karten
├── 404.html · sitemap.xml · robots.txt
├── LICENSE
└── README.md
```

## Digitale Visitenkarte

`business-card.html` ist eine Visitenkarte, die sich über URL-Parameter gestalten, auf Websites einbinden und als Bild exportieren lässt.

**Konfigurator:** <https://thecraftedtech.github.io/business-card.html?builder>

Ein eigenes Werkzeug mit meinem Profil als Ausgangspunkt: öffentlich erreichbar, aber von der Website aus nicht verlinkt.

- Felder frei hinzufügen, sortieren (ziehen oder Pfeile) und beschriften
- QR-Codes: Link zur Karte, Kontaktdaten oder eigener Link
- Bild kopieren oder als PNG herunterladen: wie die Karte, 85 × 55 mm (auch mit Beschnitt, 600 dpi), quadratischer Sticker, nur QR-Code (auch SVG)
- Fertige Karten zum Teilen und Einbinden, kompakt im Querformat oder quadratisch, dazu eine Leiste für den Footer

Alles läuft im Browser; für QR-Codes und Bilder wird kein externer Dienst genutzt.

### Fertige Karten

Feste Karten mit kurzem Link; ihr Inhalt lässt sich per URL nicht verändern (nur `layout`, `width`, `scale`, `image`; bei der Leiste auch `theme`). Alle Karten eines Formats sind gleich groß: Querformat 560 × 280, Quadrat 360 × 360.

| Karte | Querformat | Quadrat |
| --- | --- | --- |
| Profil | <https://thecraftedtech.github.io/business-card.html?profil> | <https://thecraftedtech.github.io/business-card.html?profil&layout=square> |
| OpenCue | <https://thecraftedtech.github.io/business-card.html?opencue> | <https://thecraftedtech.github.io/business-card.html?opencue&layout=square> |
| Latina | <https://thecraftedtech.github.io/business-card.html?latina> | <https://thecraftedtech.github.io/business-card.html?latina&layout=square> |
| Server Utilities | <https://thecraftedtech.github.io/business-card.html?serverutilities> | <https://thecraftedtech.github.io/business-card.html?serverutilities&layout=square> |
| Pyfad | <https://thecraftedtech.github.io/business-card.html?pyfad> | <https://thecraftedtech.github.io/business-card.html?pyfad&layout=square> |
| Home TV | <https://thecraftedtech.github.io/business-card.html?hometv> | <https://thecraftedtech.github.io/business-card.html?hometv&layout=square> |

Einbetten (das Seitenverhältnis bleibt auf jeder Breite erhalten):

```html
<iframe src="https://thecraftedtech.github.io/business-card.html?opencue" title="Visitenkarte OpenCue" loading="lazy"
        style="border:0;width:100%;max-width:564px;height:auto;aspect-ratio:564/284"></iframe>
```

Die **Footer-Leiste** („Powered by TheCraftedTech“) ist 340 px breit und passt sich mit `&theme=light` an helle Seiten an:

```html
<iframe src="https://thecraftedtech.github.io/business-card.html?powered" title="Powered by TheCraftedTech" loading="lazy"
        style="border:0;width:100%;max-width:344px;height:72px"></iframe>
```

Die Bilder funktionieren auch dort, wo iframes nicht erlaubt sind, etwa in einer GitHub-README:

```markdown
[![Visitenkarte](https://thecraftedtech.github.io/assets/img/cards/profil.png)](https://thecraftedtech.github.io/business-card.html?profil)
```

Neue oder geänderte Karten stehen in `assets/business-card/config.js` unter `publicCards`. Danach die Bilder neu erzeugen (Python 3 und Edge oder Chrome):

```bash
python tools/cards/make_cards.py
```

### Eigene Karten einbetten

```html
<iframe src="https://thecraftedtech.github.io/business-card.html?layout=row&f=email:name@example.org&f=qr:card"
        title="Visitenkarte" loading="lazy" allow="clipboard-write"
        style="border:0;width:100%;max-width:644px;height:420px"></iframe>
```

Den passenden Code samt automatischer Höhe liefert der Konfigurator.

### Parameter

| Parameter | Werte | Standard |
| --- | --- | --- |
| `name`, `title`, `text` | Freitext | `TheCraftedTech`, `Technische Betreuung`, leer |
| `f` | ein Feld als `typ:Wert\|Beschriftung`, mehrfach; Reihenfolge zählt | Website und GitHub |
| `avatar` | `logo`, `github`, `none`, Dateiname aus `assets/img/` oder `https`-Adresse eines Bildes | `logo` |
| `logolink` | Klick aufs Bild: `1` öffnet das Website-Feld der Karte, oder eine `https`-Adresse | `0` |
| `vcard` | `1` / `0`, Button „Kontakt speichern“ | `0` |
| `layout` | `card`, `row`, `compact` (fest 560 × 280), `square` (fest 360 × 360), `badge` | `card` |
| `theme` | `dark`, `light`, `sand` | `dark` |
| `bg` | `grid`, `glow`, `beams`, `logo`, `plain` | `grid` |
| `style` | `boxes`, `plain`, `icons` | `boxes` |
| `font` | `sans`, `mono` | `sans` |
| `accent`, `accent2`, `bgcolor`, `textcolor` | Hex-Farbe ohne `#` | `ffa51f`, `3b82ff`, aus dem Theme |
| `radius` | `0`–`48` (px) | `22` |
| `width` | `480` (px) oder `80%` | je Layout 400 / 640 / 460 px |
| `height` | `520` (px) oder `100%`; zu großer Inhalt wird verkleinert | so hoch wie der Inhalt |
| `scale` | Inhaltsgröße in Prozent, `50`–`150` | `100` |
| `logosize`, `qrsize` | `24`–`240` bzw. `80`–`320` (px) | `104` (Badge `46`), `148` |
| `shape` | `rounded`, `circle`, `square` | `rounded` |
| `align` | `center`, `left` | `center` |
| `namestyle` | `white` (einfarbig), `gradient` | `white` |
| `border`, `footer` | `1` / `0`, Rahmen bzw. Link unten | `1` |
| `image` | `card`, `print`, `bleed`, `square`, `qr`: nur das Bild anzeigen | – |
| `card` | Name einer fertigen Karte; kurz auch `?NAME` | – |

Feldtypen: `email`, `phone`, `whatsapp`, `website`, `link`, `github`, `instagram`, `youtube`, `linkedin`, `x`, `telegram`, `discord`, `address`, `text`, `heading`, `divider`, `qr` (`qr:card`, `qr:contact`, `qr:https://…`). Ohne `f` gelten die Kurzformen `email`, `phone`, `website`, `github`.

### Einstellungen

In `assets/business-card/config.js`:

- `publicCards`: die fertigen Karten
- `imageHosts`: von welchen Servern eigene Profilbilder geladen werden (`'*'` = alle). Im Bild-Export erscheinen nur Bilder von Servern, die das per CORS erlauben.
- `allowedEmails`: optional die einzigen E-Mail-Adressen, die auf Karten angezeigt werden (leer = alle)

Karten lassen sich auf jeder Website einbinden. Alle Angaben stehen im Link der Karte; es gibt kein Konto und keine Datenbank.

Der Einbett-Code enthält einen Herkunfts-Kommentar, exportierte Bilder tragen die Herkunft unsichtbar in ihren Dateiangaben.

Eine GitHub-README unterstützt keine iframes; dort das Kartenbild verwenden.

## Lokal ansehen

Die Seiten funktionieren auch direkt per Doppelklick auf `index.html`. Mit einem lokalen Server verhält sich alles wie online:

```bash
python -m http.server 8000
# → http://localhost:8000
```

## Ein neues Projekt hinzufügen

Die Unterseiten stellen ein Projekt nur kurz vor (Bilder, wenige Highlights, Link zur Website). Anleitungen und Downloads gehören auf die Website des Projekts.

1. `projekte/opencue.html` kopieren, z. B. nach `projekte/neues-projekt.html`, und Texte, Bilder, Titel, Beschreibung sowie die `canonical`-URL anpassen. Das JSON-LD im `<head>` (Name, Lizenz, Download-Link) ebenfalls.
2. In `projekte/index.html` eine Karte (`<article class="p-card …">` mit Website-Link `p-site` und `p-details`) ergänzen, bei Bedarf auch auf der Startseite (dort stehen nur ausgewählte: OpenCue groß, darunter drei nebeneinander).
3. Neues Vorschaubild erzeugen (siehe unten) und in `og:image` / `twitter:image` / `data-share-image` eintragen.
4. URL in `sitemap.xml` aufnehmen.

Die Navigation und der Footer nennen **keine einzelnen Projekte** — dort muss also nichts angepasst werden.

## Vorschaubilder (Social Share)

Die Bilder in `assets/img/og/` entstehen aus der HTML-Vorlage `tools/og/og.html`. Neu erzeugen (benötigt Python 3, [Pillow](https://pypi.org/project/pillow/) und Edge oder Chrome):

```bash
pip install pillow
python tools/og/make_og.py              # alle
python tools/og/make_og.py opencue      # nur eine Variante
```

Für eine neue Seite in `og.html` einen Block (`.only-NAME`, `.v-NAME`) ergänzen und den Namen in `make_og.py` unter `VARIANTS` eintragen. Zum Testen der Vorschau eignen sich z. B. der [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) oder der [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/).

## Suchmaschinen

- In der [Google Search Console](https://search.google.com/search-console) unter **Sitemaps** einreichen: `sitemap.xml`, `minecraft-server-utilities/sitemap.xml`, `pyfad/sitemap.xml`, `Latina/sitemap.xml` und `opencue/sitemap.xml`.
- `robots.txt` gilt nur im Stammverzeichnis, deshalb stehen dort auch die Sitemaps der Projektseiten. Die Sitemaps der Projektseiten pflegt das jeweilige Repository; neue Projektseiten dort mit einer weiteren `Sitemap:`-Zeile ergänzen.
- Die Inhaberschaft ist über das `google-site-verification`-Meta-Tag in `index.html` bestätigt — **das Tag nicht entfernen**.
- Beim Ändern von Seiten bitte `<lastmod>` in der Sitemap aktualisieren.
- Hilfsseite zum Beantragen der Indexierung: <https://thecraftedtech.github.io/google-search-console.html>. Sie liest die veröffentlichten Sitemaps und Seiten beim Öffnen und listet Seiten, Bilder und Videos auf.

## Schriften

Plus Jakarta Sans und IBM Plex Mono stehen unter der [SIL Open Font License 1.1](https://openfontlicense.org/) und werden lokal aus `assets/fonts/` geladen.

## Lizenz

Der **Code** dieser Website (HTML, CSS, JavaScript und Skripte, einschließlich des Visitenkarten-Werkzeugs) steht unter der [MIT-Lizenz](LICENSE): Du darfst ihn nutzen, ändern und weitergeben, auch kommerziell, solange der Copyright-Hinweis erhalten bleibt.

**Nicht** unter die MIT-Lizenz fallen, auch wenn sie in diesem Repository liegen:

- der Name „TheCraftedTech“, der bürgerliche Name und die Logos
- Bilder: Screenshots, Icons der Projekte, Vorschaubilder und Kartenbilder (`assets/img/`, `TheCraftedTech-Logo-*`)
- die Texte der Seiten und der fertigen Visitenkarten

Für sie gilt: **alle Rechte vorbehalten**. Wer den Code für eine eigene Seite verwendet, ersetzt sie durch eigene Inhalte.

Fremde Bestandteile behalten ihre eigenen Bedingungen: die Schriften in `assets/fonts/` die SIL Open Font License; Marken und Symbole wie die von Discord und GitHub gehören den jeweiligen Unternehmen.

## Projekte

- **OpenCue** — Open-Source-Lichtstellpult für DMX: <https://github.com/TheCraftedTech/opencue>
- **Latina** (MIT, Inhalte CC BY-SA 4.0) — Latein-Grammatik gemeinsam üben: <https://github.com/TheCraftedTech/Latina>
- **Minecraft Server Utilities** (MIT) — Online-Tools für Minecraft-Server: <https://github.com/TheCraftedTech/minecraft-server-utilities>
- **Pyfad** (MIT) — Python auf Deutsch lernen und nachschlagen: <https://github.com/TheCraftedTech/pyfad>
- **Home TV** — Live-TV für den Fire TV: <https://github.com/TheCraftedTech/HomeTV>

Alle Repositories: <https://github.com/TheCraftedTech?tab=repositories>
