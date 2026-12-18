# Kumar Gold Works — Website

Static site: HTML5 + CSS3 + Bootstrap 5 + jQuery + GSAP/ScrollTrigger (+ Lenis smooth scroll).
No build step. Upload the whole folder to any web host and open `index.html`.

## Folder layout

```
index.html          All page content and SEO tags
css/style.css       All styles (sections are numbered in the header comment)
js/main.js          Loader, menu, particles, cursor glow, scroll animations
assets/img/         Logo + jewellery illustrations (SVG)
```

## Quick edits

| What | Where |
|---|---|
| Phone numbers | Search `9944994489` / `9944994493` in `index.html` (tel: links, WhatsApp links, JSON-LD) |
| WhatsApp number | `https://wa.me/919944994489` appears 3 times in `index.html`. Change it if the shop's WhatsApp is on the other number |
| Map | The `<iframe>` in the `#visit` section. For an exact pin, open the shop in Google Maps → Share → Embed a map, and paste that `src` |
| Colours & fonts | CSS variables at the top of `css/style.css` (`:root`) |
| Services text | `#services` section in `index.html`. Tamil lines are copied from the shop banner |
| Making steps | `#making` section: six steps, each with its own `assets/img/mk-*.svg` scene |
| Showcase items | `#showcase`: each `<figure class="vault-item">` has `data-name` and `data-ta` for the caption. Add or remove figures and the 3D ring adjusts itself |
| Sacred & Silver | `#sacred`: list items and orbit buttons are linked by `data-i` |

## Replacing the illustrations with real photos

Each jewellery image is a separate SVG in `assets/img/`. To use real shop photography,
drop a photo in that folder (ideally a transparent PNG or WebP, around 1000px wide) and
change the matching `src` in `index.html`. The layout and animations stay the same.

## Notes

- All libraries load from public CDNs (jsDelivr, cdnjs, Google Fonts). If any CDN fails,
  the content remains visible; only the animations are skipped.
- Animations are turned off automatically for visitors who set "reduce motion" on their device.
- On phones, the services section becomes a swipeable row and a Call / WhatsApp / Directions
  bar is pinned to the bottom of the screen.
