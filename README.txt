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

ADD PLACES AUTOMATICALLY: open add-place.html from this folder on YOUR computer (do not upload it to the public site).
Type a place name -> it fetches coordinates (OpenStreetMap), description + photo (Wikipedia) and nearby highlights.
Review, click Add, then download the updated data/places.js and replace the old one. Save photos to images/places/ .
Always review: road condition, best months and trip length are guesses.

HOTELS: place pages search OpenStreetMap (free, no key) for hotels within 10 km, cached in the visitor's browser for 24h.
To show your own recommended hotels first (with price/link), fill data/hotels.js.
For earning: replace the Booking.com link in js/app.js (search "booking.com/searchresults") with your affiliate link format once approved.
