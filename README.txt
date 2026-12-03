LankaWay - static website
UPLOAD: upload everything in this folder (keep the folders) to public_html / www / htdocs.
No database or server code needed.

FILES
index.html      page structure (home, finder, blog, about)
css/style.css   all styling
js/app.js       logic (filters, cost calculation, routing, hero slider)
data/places.js  places, road info, descriptions, coordinates  <- add places here
data/towns.js   starting towns with coordinates               <- add towns here
data/blog.js    blog posts                                    <- add posts here

ADD A PLACE: add one object to P and matching entries (same position) to PD and PC in data/places.js.

images/hero-1..4.svg  hero background pictures. To use real photos, add hero-1.jpg ... hero-4.jpg
                      to the images folder (1920x1080 recommended). They load on top of the SVGs automatically.
TRIP BUILDER: saved in the visitor's own browser (localStorage), no server needed.
