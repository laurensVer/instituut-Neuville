# Instituut Neuville – website

Website van Instituut Neuville (Beauty & Relax), Eernegemsestraat 154, 8211 Aartrijke.

Een eenvoudige statische website: gewone HTML, CSS en JavaScript, zonder database of server.

## Inhoud

```
index.html     de volledige pagina
css/style.css  vormgeving
js/main.js     menu, prijstabs, fotogalerij en afsprakenformulier
img/           logo en foto's
```

## Lokaal bekijken

Open `index.html` in een browser, of start een kleine webserver in deze map:

```
python3 -m http.server 8000
```

en surf naar http://localhost:8000.

## Afsprakenformulier

Het formulier heeft drie manieren om een aanvraag te versturen:

- **Via de website** – de aanvraag komt rechtstreeks als e-mail bij de zaakvoerder toe,
  via [Web3Forms](https://web3forms.com) (gratis, 250 aanvragen per maand). Daarvoor moet
  bovenaan het formulierdeel in `js/main.js` de toegangssleutel ingevuld worden
  (`WEB3FORMS_KEY`). Zolang die leeg is, opent de knop het e-mailprogramma van de bezoeker.
- **Via WhatsApp** – de aanvraag staat klaar in WhatsApp; de bezoeker verstuurt ze zelf.
- **Via sms** – idem in de berichten-app (enkel zichtbaar op gsm/tablet).

Op een computer is "Verstuur via de website" de hoofdknop, op een gsm WhatsApp.
Telefoonnummer en e-mailadres staan bovenaan het formulierdeel in `js/main.js`.

## Online zetten

- **Voorbeeld:** GitHub Pages
- **Definitieve site:** Cloudflare Pages – sleep `index.html`, `css`, `js` en `img`
  in een nieuw project (Workers & Pages › Create application › Drag and drop your files)
  en koppel daarna de eigen domeinnaam via *Custom domains*.
