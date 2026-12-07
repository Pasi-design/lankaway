LankaWay - static website (new branded design)

UPLOAD: upload everything in this folder (keep the folders) to public_html / www / htdocs. No server or database needed.
Do NOT upload (they are for you only): dashboard.html, update-site.html, places.txt, js/dash-core.js, js/dashboard*.js, js/route-core.js, backups/.

PAGES (public)
 index.html            Home (new design)
 about.html            About us (new design)
 travel-journeys.html  Travel Journeys: videos and social media (new design)
 find-place.html       Find Place: filters, place pages (find-place.html#place-ella), hotels
 route-budget.html     Route Budget: route choices, scenery, budget, stops on the way
 trip-builder.html     Trip Builder: several places, one combined cost
 blog.html             Blog list and posts (blog.html#blog-ella)
Old links such as index.html#route or index.html#place-ella are redirected automatically.

SHARED CODE (written once, used by every page)
 js/shell.js           menu (header) and footer, menu button, scroll animations. To change a menu link or footer text, edit this one file.
 css/brand.css         colours, fonts, buttons, header, footer (all pages)
 css/marketing.css, css/inner.css   styles shared by Home/About/Journeys, and by About/Journeys
 css/home.css, about.css, journeys.css   styles of one page each
 css/style.css + css/app-brand.css       styles of the four app pages (style.css is also used by the dashboard)
 js/app.js             all app features (one file; each page uses only its own part)

Photos on Home, About and Travel Journeys are links to Unsplash (need internet). The YouTube/Facebook/TikTok links and hello@lankaway.com are placeholders: replace them in the page files.
Fuel and fare settings now appear on Find Place, Route Budget and Trip Builder and are remembered in the visitor's browser.

ADD OR UPDATE PLACES (easy way)
 1. Open places.txt in Notepad. Add one place name per line. Save.
 2. Open update-site.html (double-click, in the unzipped folder, internet needed).
 3. Click "Choose file", select places.txt, press Update. Wait until it says Finished.
    It finds location, description, photo, nearby highlights and hotels by itself.
 4. Click "Download data/places.js" (if the browser warns "could harm your device", choose Keep: it is just your data.
    Or use the "download as places.txt" link and rename the file to places.js) and replace the old data/places.js with it.
 5. Upload the site again.
 Optional extras after | on a line, e.g.  Ritigala | days=2 | road=rough | best=Jan-Mar
 Check road condition and best months of new places, they are guesses unless you set them.

FILES
index.html, css/style.css, js/app.js   the website
data/places.js     places, coordinates, descriptions, saved hotels (made by update-site.html)
data/towns.js      starting towns        data/blog.js   blog posts
data/hotels.js     your own hand-picked hotels shown first (optional)
images/            hero background pictures (add hero-1.jpg..hero-4.jpg for real photos)
Photos of places are linked from Wikipedia/Wikimedia Commons (credit shown on the page).

AFFILIATE links: change the AFF lines near the end of js/app.js.

DASHBOARD (edit places, upload your own images)
 1. Open dashboard.html in Chrome or Edge on your computer (double-click it in the unzipped folder).
 2. Press "Connect site folder" once and choose this folder. Saving then writes files straight into it.
    (Without connecting, Save downloads places.js + images for you to copy into data/ and images/places/.)
 3. Pick a place, edit anything, upload a card image and a hero image (they are resized automatically; use the Focus slider to
    choose which part of a tall photo is kept). A live preview shows how the card and the page will look.
 4. Badges: Fix = has an error and cannot be saved, Review = tick "I have checked this place" when you are happy.
 5. "Check everything" lists all problems. "Save all changes" keeps a dated backup of the old data in the backups folder (last 30).
 Then upload the site.
Places now have a permanent id (for example #place-ella), so editing or deleting a place never breaks other links.
BLOG: posts are in data/blog.js in a block format (paragraph, heading, image, list, quote, tip). The blog editor is the next step.

ROUTE BUDGET (#route page): choose From and To (any town or place) to see the cost for bus, car and bike, then press
"See best stops on the way" to list places near the road, with extra distance, extra cost and visit time. Tick stops to see the new total.
Stops and usual road paths are in data/routes.js (STOPS and ROUTES). Add your own stops there. Locations are approximate.
Pairs with no saved road path use a straight-line estimate; visitors can type the real distance from Google Maps to correct it.

ROUTE CHOICES: for popular pairs the Route Budget page shows 2-3 routes side by side (distance, time, cost, road condition, scenery rating,
why go, watch out, stops on the way) with a Recommended badge based on what matters to the visitor (balanced, fastest, cheapest,
smoothest road, most beautiful). Scenic train options are shown as information cards. Edit or add routes in data/routes.js (ROUTES).
"Check live map routes" asks a free OpenStreetMap routing server for extra alternatives (distance and time only).

AUTOMATIC ROUTES: update-site.html now also fetches real road routes (OpenStreetMap routing, free) for new places to the main towns and to other places,
and saves them in data/routes-auto.js (download BOTH places.js and routes-auto.js and replace them in data/).
Scenery stars on these routes are an ESTIMATE (attractions near the road, hill country, busy towns) and are labelled "estimated".
Routes you wrote by hand in data/routes.js always come first. Press Update again to retry any routes that failed.

ROUTES EDITOR (dashboard.html > Routes tab):
 - Popular routes: edit the route choices (name, distance, speed type, road condition, scenery stars, why go, watch out, road points) with a live preview.
 - Saved real routes: the routes fetched by update-site.html. Correct the scenery stars, road condition and text, then tick "I checked this route"
   (this removes "(estimated)" for visitors). Use "Mark all as checked" for a pair.
 - Stops on the way: edit, add or delete stops (name, type, location, visit time, tip).
 Save all changes writes data/routes.js and data/routes-auto.js (with backups in backups/). Update-site never overwrites routes you already checked.

BLOG EDITOR (dashboard.html > Blog tab):
 - Write a post: title, subtitle, category, date, read time (Auto), emoji and colours, short summary, cover image and hero image (resized for you).
 - Content is built from blocks: paragraph, heading, image (with caption), list, quote, tip box. Move blocks with the arrows. Use **bold** and [link text](#finder) in text.
 - Draft posts are hidden on the site; set the status to Published when ready. A live preview shows the card and the full page.
 - Save all changes writes data/blog.js and the images in images/blog/ (with a backup). Note: draft text is still inside blog.js, so don't put secrets in drafts.
