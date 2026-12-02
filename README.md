# TarocchiProiettivi
App e corso di tarocchi proiettivi con il metodo proiettivo di Luciano Maiorano

Sito statico pronto per GitHub Pages.

- `index.html` — l'applicazione (Corso, Laboratorio, Connect).
- `risorse/pdf/` — i tre manuali integrali (metodo, viaggio, iniziare).
- `risorse/carte/` — i 22 Arcani maggiori, Nicolas Conver 1760 (WebP).
- `risorse/copertine/` — copertine dei manuali.
- `risorse/js/` — codice dell'app, pdf.js, Trystero.
- `risorse/dati/` — lezioni, letture, edizioni del Laboratorio e dati del corso.
- `risorse/css/` — tema grafico.

All'avvio `index.html` legge i file di `risorse/`: serve un indirizzo web
(GitHub Pages o un server locale, ad esempio `python3 -m http.server`).
Aperto con doppio clic dal computer il browser blocca la lettura dei file.

Pubblicazione: carica tutto il contenuto della cartella nella radice del repository,
poi Settings → Pages → Deploy from a branch → `main` / `(root)`.
Il file `.nojekyll` evita l'elaborazione Jekyll.
