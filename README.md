# Chimney Knights website (chimneyknights.com)

Static site for Chimney Knights LLC, McAlester, OK. Plain HTML/CSS/JS, no build step.

- Copied from the live Netlify deploy on Dec 18, 2026, with Netlify's injected "Powered by Netlify" badge script removed.
- Clean URLs (/services, /contact, /privacy, /terms, /thank-you) are served by the matching folders' index.html, the same way Netlify pretty URLs did. The .html files are kept too, because script.js sends the contact form to /thank-you.html.
- The contact form and chat widget post to the Vander Assist API (api.vanderassist.com). There is no Netlify Forms or Netlify Functions dependency.
