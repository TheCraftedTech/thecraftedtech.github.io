# TheCraftedTech — Website

Quellcode der persönlichen Webseite von **TheCraftedTech**: ein Profil mit Überblick über meine Open-Source-Projekte, erreichbar unter

**<https://thecraftedtech.github.io/>**

Die Seite ist bewusst schlank: reines HTML, CSS und ein wenig JavaScript — **kein Build-Schritt, keine Frameworks, keine externen Dienste** (auch die Schriften liegen lokal). GitHub Pages liefert den Ordner direkt aus.

## Seiten

| Seite | Datei | Inhalt |
| --- | --- | --- |
| Start | `index.html` | Profil, Projekt-Teaser, Arbeitsweise |
| Projekte | `projekte/index.html` | Übersicht aller Projekte |
| OpenCue | `projekte/opencue.html` | Details zum DMX-Lichtstellpult für Windows |
| Home TV | `projekte/hometv.html` | Details zur Live-TV-App für den Fire TV |
| 404 | `404.html` | Eigene „Nicht gefunden“-Seite |
| Visitenkarte | `business-card.html` | Einbettbare digitale Visitenkarte (siehe unten) |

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
│   ├── fonts/               Plus Jakarta Sans, IBM Plex Mono (lokal eingebunden)
│   └── img/                 Logo, Screenshots, og/ (Vorschaubilder)
├── tools/og/                Vorlage + Skript für die Vorschaubilder
├── 404.html · sitemap.xml · robots.txt
└── README.md
```

## Digitale Visitenkarte

`business-card.html` ist eine eigenständige Datei, die sich per URL-Parametern anpassen und auf anderen Websites per `<iframe>` einbinden lässt.

**Konfigurator mit Vorschau und fertigem Einbett-Code:** <https://thecraftedtech.github.io/business-card.html?builder>

```html
<iframe src="https://thecraftedtech.github.io/business-card.html?layout=row&title=Technische+Betreuung"
        title="Visitenkarte von TheCraftedTech" loading="lazy" allow="clipboard-write"
        referrerpolicy="strict-origin-when-cross-origin"
        style="border:0;width:100%;max-width:644px;height:300px"></iframe>
```

| Parameter | Werte | Standard |
| --- | --- | --- |
| `layout` | `card`, `row`, `badge` | `card` |
| `theme` | `dark`, `light`, `sand` | `dark` |
| `bg` | `grid`, `glow`, `beams`, `logo`, `plain` | `grid` |
| `accent`, `accent2` | Hex-Farbe ohne `#` | `ffa51f`, `3b82ff` |
| `radius` | `0`–`48` (px) | `22` |
| `name`, `title`, `text` | Freitext | `TheCraftedTech`, `Technische Betreuung`, leer |
| `email`, `phone` | Adresse bzw. Nummer | leer |
| `website` | `https`-Adresse | `thecraftedtech.github.io` |
| `github` | Benutzername | `TheCraftedTech` |
| `avatar` | `logo`, `github`, `none`, Dateiname aus `assets/img/`, `https`-URL (nur erlaubte Hosts) | `logo` |
| `vcard` | `1` / `0` – Button „Kontakt speichern“ | `1` |
| `width` | Breite: `480` (px) oder `80%` | je Layout 400 / 640 / 460 px |
| `height` | Höhe: `520` (px) oder `100%`; zu großer Inhalt wird verkleinert | so hoch wie der Inhalt |
| `scale` | Inhaltsgröße in Prozent, `50`–`150` | `100` |
| `logosize` | Bildgröße in px, `24`–`240` | `104` (Badge `46`) |
| `shape` | `rounded`, `circle`, `square` | `rounded` |
| `align` | `center`, `left` | `center` |
| `namestyle` | `white` (einfarbig), `gradient` | `white` |
| `border`, `footer` | `1` / `0` – Rahmen bzw. Link unten | `1` |

Ein leerer Wert blendet das Feld aus (z. B. `&github=`).

### Domains freischalten

Die Karte lässt sich nur auf Domains einbetten, die in `business-card.html` unter `ALLOWED_DOMAINS` stehen. Alle anderen sehen das Sperrbild „Domain nicht freigeschaltet“ mit einem Link zur Website und zu einer vorausgefüllten GitHub-Anfrage.

```js
var ALLOWED_DOMAINS = [
  'thecraftedtech.github.io',
  'example.org',          // genau diese Domain
  '*.example.org',        // alle Subdomains (www, blog, …)
  'localhost', '127.0.0.1'
];
```

- Nie `*.github.io` eintragen – das würde jede fremde GitHub-Seite freischalten.
- `ALLOW_DIRECT = false` sperrt die Karte zusätzlich beim direkten Aufruf (der Konfigurator bleibt erreichbar).
- `ALLOWED_EMAILS` legt optional fest, welche E-Mail-Adressen überhaupt angezeigt werden.
- Die einbettende Seite darf den Referrer nicht unterdrücken (Firefox); der Einbett-Code setzt dafür `referrerpolicy`.
- Das ist ein Schutz im Browser gegen unerwünschtes Einbinden, keine Zugriffskontrolle: Der Quellcode ist öffentlich und kann kopiert werden.

Eine GitHub-README unterstützt keine iframes; dort stattdessen verlinken.

## Lokal ansehen

Die Seiten funktionieren auch direkt per Doppelklick auf `index.html`. Mit einem lokalen Server verhält sich alles wie online:

```bash
python -m http.server 8000
# → http://localhost:8000
```

## Ein neues Projekt hinzufügen

1. `projekte/opencue.html` kopieren, z. B. nach `projekte/neues-projekt.html`, und Texte, Bilder, Titel, Beschreibung sowie die `canonical`-URL anpassen. Das JSON-LD im `<head>` (Name, Lizenz, Download-Link) ebenfalls.
2. In `projekte/index.html` eine Karte (`<a class="p-card …">`) ergänzen, bei Bedarf auch auf der Startseite.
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

- `sitemap.xml` in der [Google Search Console](https://search.google.com/search-console) unter **Sitemaps** einreichen (`sitemap.xml`).
- Die Inhaberschaft ist über das `google-site-verification`-Meta-Tag in `index.html` bestätigt — **das Tag nicht entfernen**.
- Beim Ändern von Seiten bitte `<lastmod>` in der Sitemap aktualisieren.

## Schriften

Plus Jakarta Sans und IBM Plex Mono stehen unter der [SIL Open Font License 1.1](https://openfontlicense.org/) und werden lokal aus `assets/fonts/` geladen.

## Projekte

- **OpenCue** — Open-Source-Lichtstellpult für DMX: <https://github.com/TheCraftedTech/opencue>
- **Home TV** — Live-TV für den Fire TV: <https://github.com/TheCraftedTech/HomeTV>

Alle Repositories: <https://github.com/TheCraftedTech?tab=repositories>
