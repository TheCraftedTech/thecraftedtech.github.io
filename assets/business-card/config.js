/* =====================================================================
   Einstellungen der digitalen Visitenkarte – nur diese Datei anpassen.
   ===================================================================== */
window.TCT_CARD_CONFIG = {

  publicUrl: 'https://thecraftedtech.github.io/business-card.html',

  // Trage hier Adressen ein, dann zeigen eigene Karten NUR diese an (leer = jede).
  allowedEmails: [],        // z. B. ['kontakt@example.org']
  // Eigene Profilbilder per https-Adresse: '*' = von überall,
  // sonst nur von den genannten Hosts, z. B. ['avatars.githubusercontent.com']
  imageHosts: ['*'],

  /* Fertige Karten:      business-card.html?NAME        (Querformat, 560 × 280)
                         business-card.html?NAME&layout=square  (Quadrat, 360 × 360)
     - feste Karten mit kurzem Link,
     - ihr Inhalt lässt sich per URL nicht verändern (nur layout, width, scale und image).
     Eintrag löschen = Karte gibt es nicht mehr.
     Die Schlüssel entsprechen den URL-Parametern; "fields" sind die Felder der Karte.
     Alle Karten eines Formats sind gleich groß; zu viel Inhalt wird verkleinert.
     Karten mit layout: 'badge' sind schmale Leisten, z. B. für den Footer. Sie haben
     nur dieses eine Format und lassen sich per &theme=light an helle Seiten anpassen.
     Nach Änderungen die Bilder neu erzeugen: python tools/cards/make_cards.py */
  publicCards: {
    profil: {
      label: 'Profil',
      name: 'TheCraftedTech',
      title: 'Open-Source-Projekte',
      footer: '0',
      fields: [
        'website:https://thecraftedtech.github.io/|Website',
        'github:TheCraftedTech|GitHub'
      ]
    },
    opencue: {
      label: 'OpenCue',
      name: 'OpenCue',
      title: 'DMX-Lichtstellpult',
      text: 'Open Source für Windows und Linux',
      avatar: 'opencue-icon.png',
      bg: 'beams',
      footer: '0',
      fields: [
        'link:https://thecraftedtech.github.io/projekte/opencue.html|Projektseite',
        'link:https://thecraftedtech.github.io/opencue/download/|Download',
        'link:https://thecraftedtech.github.io/opencue/demo/|Demo',
        'github:TheCraftedTech/opencue|GitHub'
      ]
    },
    latina: {
      label: 'Latina',
      name: 'Latina',
      title: 'Latein üben',
      text: 'Tafel, Laptop und Tablet',
      avatar: 'latina-icon.png',
      bgcolor: '231512',
      accent: 'e0654f',
      accent2: 'c99a4b',
      bg: 'glow',
      footer: '0',
      fields: [
        'link:https://thecraftedtech.github.io/projekte/latina.html|Projektseite',
        'link:https://thecraftedtech.github.io/Latina/|Latina öffnen',
        'github:TheCraftedTech/Latina|GitHub'
      ]
    },
    serverutilities: {
      label: 'Server Utilities',
      name: 'Server Utilities',
      title: 'Für Minecraft-Server',
      text: 'Open Source, direkt im Browser',
      avatar: 'msu-icon.png',
      accent: '6fcf3f',
      accent2: '459ff3',
      bg: 'grid',
      footer: '0',
      fields: [
        'link:https://thecraftedtech.github.io/projekte/minecraft-server-utilities.html|Projektseite',
        'link:https://thecraftedtech.github.io/minecraft-server-utilities/|Tools öffnen',
        'link:https://thecraftedtech.github.io/minecraft-server-utilities/de/server-properties-editor/|Editor',
        'github:TheCraftedTech/minecraft-server-utilities|GitHub'
      ]
    },
    pyfad: {
      label: 'Pyfad',
      name: 'Pyfad',
      title: 'Python lernen',
      text: 'Lektionen, Aufgaben und Konsole',
      avatar: 'pyfad-icon.png',
      bgcolor: '10232a',
      accent: 'f2c200',
      accent2: '1fa79e',
      bg: 'glow',
      footer: '0',
      fields: [
        'link:https://thecraftedtech.github.io/projekte/pyfad.html|Projektseite',
        'link:https://thecraftedtech.github.io/pyfad/|Pyfad öffnen',
        'link:https://thecraftedtech.github.io/pyfad/konsole/|Konsole',
        'github:TheCraftedTech/pyfad|GitHub'
      ]
    },
    hometv: {
      label: 'Home TV',
      name: 'Home TV',
      title: 'Live-TV für den Fire TV',
      avatar: 'hometv-icon.png',
      bg: 'glow',
      footer: '0',
      fields: [
        'link:https://thecraftedtech.github.io/projekte/hometv.html|Projektseite',
        'github:TheCraftedTech/HomeTV|GitHub'
      ]
    },
    powered: {
      label: 'Footer-Leiste',
      layout: 'badge',
      name: 'TheCraftedTech',
      title: 'Powered by',
      width: '340',
      radius: '12',
      logolink: '1',
      fields: [
        'website:https://thecraftedtech.github.io/|Website',
        'github:TheCraftedTech|GitHub'
      ]
    }
  }
};
