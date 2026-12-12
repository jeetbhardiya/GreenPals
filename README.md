# greenpals.in website

A static website for GreenPals, built on the GreenPals brand kit (logo files, Forest/Leaf/Paper colours, Fraunces and Inter, icons, leaf pattern, voice rules). No framework, no server, no database. It runs on any static host.

## Pages

| Page | File |
| --- | --- |
| Home | index.html |
| Shop | shop.html |
| Starter kit (adopt a pal, ₹999) | adopt.html |
| Refill bundle (₹499) | refills.html |
| How it works (care guide) | how-it-works.html |
| Meet the pals + "Which pal are you?" quiz | pals.html |
| Gifting + team gifting enquiry | gifting.html |
| Find your pal (POT NO. page) | my-pal.html |
| Our story | about.html |
| FAQ | faq.html |
| Contact | contact.html |
| Cart and checkout | cart.html |
| Shipping and returns, Privacy, Terms | shipping.html, privacy.html, terms.html |
| Not found | 404.html |

## Before going live

1. **assets/js/config.js**: add the WhatsApp Business number (country code, no +), confirm the Instagram handle, and optionally a form endpoint (Formspree or a Google Apps Script web app) so sign-ups, contact messages and orders are saved.
2. **Fill every [BRACKET]**: legal entity name, registered address, GSTIN, FSSAI number, grievance officer (privacy), delivery days (shipping) and pads per refill bundle (refills). Have the three policy pages checked by a lawyer.
3. **Confirm the promises** the copy makes: free shipping, 48-hour damage replacement, 7-day returns on unused pals, cancellation before dispatch, refunds within 7 working days, replacement pads that don't sprout in 4 days, care timings (day 7 to 12, 5 to 8 cm) against the supplier's pads.
4. **Characters**: the pal drawings and archetype names are placeholders until the final character art and names are ready. File the design registrations before the site is public (nothing goes public before the filings).
5. **Photos**: swap in real daylight photos of the pals as soon as they exist.

## How ordering works (no payment gateway yet)

The cart lives in the visitor's browser. Checkout collects delivery details and builds an order message, which the customer sends to the GreenPals WhatsApp number in one tap. You confirm the delivery date and reply with a payment link (Razorpay or UPI). When a payment gateway is added, replace the dialog in cart.html and the `openOrderDialog` function in assets/js/site.js.

## POT NO. pages

Each pal's QR code should point to `https://greenpals.in/my-pal.html#0427` (its four-digit number). Pal details come from **assets/data/pots.json**:

```json
{ "0427": { "pal": "pea", "nickname": "Curly", "adopted": "2027-02-14", "sown": "" } }
```

Add a line per pal as orders are made (`pal` is one of sunflower, radish, fenugreek, pea, mustard, amaranth, broccoli). The QR can also carry the details itself: `my-pal.html?pot=0427&pal=pea&name=Curly&adopted=2027-02-14`. Remove the sample 0427 entry before launch.

## Editing

Pages are built from `src/`:

- `src/layout.html`: header, menu and footer shared by every page
- `src/pages/*.html`: the content of each page
- `src/pals.json`: the pals (archetype, crop, catchphrase, care quirk); drawings are generated from it by `src/art.py`
- `assets/css/site.css`, `assets/js/site.js`: styles and behaviour

After editing anything in `src/`, rebuild:

```
python3 src/build.py
```

That rewrites the HTML pages, the pal drawings, `assets/js/pals-data.js`, `sitemap.xml`, `robots.txt` and `site.webmanifest`. Python 3.8 or later, no packages needed.

## Deploying

### GitHub Pages (current preview)

1. In the repo on GitHub: **Settings > Pages > Build and deployment > Source: Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
2. After a minute or two the site is at **https://jeetbhardiya.github.io/GreenPals/**.
3. GitHub Pages from a private repo needs a paid GitHub plan (Pro, Team or Enterprise). On the free plan, either make the repo public or use Netlify or Cloudflare Pages, which deploy private repos for free.

`.nojekyll` tells GitHub Pages to serve the files as they are. The site is public once Pages is on, so two settings in `src/build.py` keep it low-key until launch:

- `ALLOW_INDEXING = False` adds a noindex tag to every page and makes robots.txt block search engines. Set it to `True` at launch (after the design filings) and rebuild.
- `BASE_PATH = "/GreenPals/"` is only used by the 404 page. Change it to `"/"` when greenpals.in points at the site.

### Custom domain (greenpals.in)

Once the domain is registered: in **Settings > Pages > Custom domain** enter `greenpals.in`, add the DNS records GitHub shows (four A records for the apex, or a CNAME for www), tick **Enforce HTTPS**, set `BASE_PATH = "/"`, rebuild and push.

### Other hosts

Any static host works (Netlify, Cloudflare Pages, Vercel or plain hosting): no build command, publish the repo root, and set `404.html` as the not-found page. All links are relative except on the 404 page.

## Brand files used

From the GreenPals brand kit: horizontal logo and reversed version (checksums match the kit), stacked logo with the line (hero only), the mark, the Paper and Forest leaf patterns, the ten starter icons, and Fraunces and Inter (SIL Open Font License, licences in assets/fonts).
