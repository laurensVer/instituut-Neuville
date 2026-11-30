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

Het formulier verstuurt zelf niets. Het zet de aanvraag klaar in WhatsApp of in de
berichten-app (sms) van de bezoeker, die het bericht dan zelf verstuurt. Er worden dus
geen persoonsgegevens op een server opgeslagen. Het telefoonnummer staat bovenaan het
formulierdeel in `js/main.js` (`PHONE_INTL`).

## Online zetten

- **Voorbeeld:** GitHub Pages
- **Definitieve site:** Cloudflare Pages – sleep `index.html`, `css`, `js` en `img`
  in een nieuw project (Workers & Pages › Create application › Drag and drop your files)
  en koppel daarna de eigen domeinnaam via *Custom domains*.
