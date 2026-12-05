// Stops people can visit on the way, and the usual road path between popular towns.
// Locations are approximate (about 1-3 km). Add or fix entries any time.
// STOPS: n=name, t=type, la/lo=location, m=minutes a visit usually takes, note=short tip
const STOPS=[
{n:"Royal Botanical Gardens, Peradeniya",t:"Nature",la:7.2695,lo:80.5957,m:90,note:"Huge garden with orchids and giant trees"},
{n:"Kadugannawa Pass Viewpoint",t:"Viewpoint",la:7.2535,lo:80.5240,m:15,note:"Roadside view over the hills"},
{n:"Pinnawala Elephant Orphanage",t:"Wildlife",la:7.3010,lo:80.3870,m:90,note:"Watch elephants bathe in the river"},
{n:"Ramboda Falls",t:"Falls",la:7.0100,lo:80.6990,m:30,note:"Tall waterfall right by the road"},
{n:"Hanuman Temple, Ramboda",t:"Culture",la:7.0040,lo:80.7010,m:30,note:"Temple with tea-country views"},
{n:"Labookellie Tea Factory",t:"Tea",la:6.9890,lo:80.7270,m:45,note:"Factory tour and fresh tea tasting"},
{n:"Pedro Tea Estate",t:"Tea",la:6.9640,lo:80.7500,m:45,note:"Tea estate tour near Nuwara Eliya"},
{n:"Devon Falls",t:"Falls",la:6.9330,lo:80.6620,m:20,note:"Viewpoint on the Talawakele road"},
{n:"St Clair's Falls",t:"Falls",la:6.9430,lo:80.6580,m:20,note:"Wide waterfall, quick roadside stop"},
{n:"Hakgala Botanical Garden",t:"Nature",la:6.9270,lo:80.8160,m:60,note:"Cool-climate garden below Hakgala rock"},
{n:"Seetha Amman Temple",t:"Culture",la:6.9328,lo:80.8097,m:30,note:"Ramayana-linked temple by a stream"},
{n:"Ambewela Farm",t:"Nature",la:6.8900,lo:80.8000,m:45,note:"Dairy farm with rolling green fields"},
{n:"Lipton's Seat",t:"Viewpoint",la:6.7600,lo:81.0050,m:90,note:"Sunrise view over the south coast"},
{n:"Dambatenne Tea Factory",t:"Tea",la:6.7667,lo:81.0125,m:45,note:"Old tea factory near Haputale"},
{n:"Diyaluma Falls",t:"Falls",la:6.7240,lo:81.0540,m:30,note:"One of the tallest falls in the country"},
{n:"Rawana Falls",t:"Falls",la:6.8390,lo:81.0510,m:20,note:"Wide falls beside the Ella road"},
{n:"Aluvihare Rock Temple",t:"Culture",la:7.5121,lo:80.6174,m:40,note:"Cave temple where the scriptures were written"},
{n:"Matale Spice Gardens",t:"Nature",la:7.4800,lo:80.6250,m:40,note:"Spice garden tours and herbal products"},
{n:"Sri Muthumariamman Temple, Matale",t:"Culture",la:7.4670,lo:80.6230,m:20,note:"Colourful Hindu temple"},
{n:"Dambulla Cave Temple",t:"Culture",la:7.8567,lo:80.6490,m:75,note:"Five cave temples with painted ceilings"},
{n:"Pidurangala Rock",t:"Viewpoint",la:7.9444,lo:80.7500,m:90,note:"Hike with the best view of Sigiriya"},
{n:"Kalutara Bodhiya",t:"Culture",la:6.5846,lo:79.9604,m:20,note:"Hollow stupa by the river mouth"},
{n:"Bentota Beach",t:"Beach",la:6.4220,lo:79.9950,m:60,note:"Wide beach and water sports"},
{n:"Kosgoda Turtle Hatchery",t:"Wildlife",la:6.3450,lo:80.0240,m:40,note:"Sea turtle conservation project"},
{n:"Madu River Boat Safari",t:"Nature",la:6.2830,lo:80.0330,m:60,note:"Mangrove islands by boat"},
{n:"Ambalangoda Mask Museum",t:"Culture",la:6.2380,lo:80.0540,m:30,note:"Traditional carved masks"},
{n:"Hikkaduwa Beach",t:"Beach",la:6.1400,lo:80.1000,m:60,note:"Coral and turtles close to shore"},
{n:"Unawatuna Beach",t:"Beach",la:6.0100,lo:80.2500,m:60,note:"Calm bay, good for swimming"},
{n:"Japanese Peace Pagoda",t:"Viewpoint",la:6.0170,lo:80.2450,m:30,note:"White stupa above Unawatuna"},
{n:"Koggala Stilt Fishermen",t:"Culture",la:5.9830,lo:80.3200,m:30,note:"Best at sunrise"},
{n:"Weligama Beach",t:"Beach",la:5.9730,lo:80.4290,m:45,note:"Surf lessons and Taprobane Island view"},
{n:"Dondra Head Lighthouse",t:"Viewpoint",la:5.9210,lo:80.5920,m:30,note:"Southernmost point of Sri Lanka"},
{n:"Mulkirigala Rock Temple",t:"Culture",la:6.1200,lo:80.7040,m:60,note:"Cave temples on a rock, stairs to climb"},
{n:"Udawalawe National Park",t:"Wildlife",la:6.4500,lo:80.8900,m:180,note:"Reliable elephant sightings"},
{n:"Tissa Wewa",t:"Nature",la:6.2810,lo:81.2880,m:30,note:"Lake with birdlife near Tissamaharama"},
{n:"Kirinda Temple",t:"Culture",la:6.2500,lo:81.3350,m:30,note:"Coastal temple on a rock"},
{n:"Polonnaruwa Ancient City",t:"Culture",la:7.9400,lo:81.0000,m:180,note:"Ruins best seen by bicycle"},
{n:"Minneriya National Park",t:"Wildlife",la:8.0300,lo:80.8800,m:180,note:"Elephant gathering June to October"},
{n:"Mihintale",t:"Culture",la:8.3510,lo:80.5110,m:90,note:"Birthplace of Buddhism in Sri Lanka"},
{n:"Anuradhapura Sacred City",t:"Culture",la:8.3450,lo:80.3950,m:150,note:"Ancient capital with huge stupas"}
];
// ROUTES: route choices between two places. Each choice (opt) has:
//   name, km (real road distance, approximate), mult (speed vs normal: 1 plains, 0.65 hill roads, 1.6 expressway),
//   road (good|fair|rough), scenic (1-5), via (points on the road, used to find stops), good (why go), watch (watch out)
//   mode:"train" = information card only (no cost calculation): add hrs (text), good, watch.
// Distances and times are approximate. Pairs not listed here get a single straight-line estimate.
const ROUTES=[
{a:"Kandy",b:"Nuwara Eliya",opts:[
 {id:"ramboda",name:"Via Gampola, Pussellawa & Ramboda (A5)",km:78,mult:.65,road:"fair",scenic:4,via:[[7.26,80.595],[7.164,80.57],[7.083,80.667],[7.0,80.70]],good:"The shortest hill road, with Ramboda Falls and tea estates on the way.",watch:"Narrow and winding. Slow behind lorries, and foggy in the evening."},
 {id:"hatton",name:"Via Nawalapitiya, Hatton & Talawakele (A7)",km:105,mult:.7,road:"fair",scenic:5,via:[[7.26,80.595],[7.164,80.57],[7.055,80.534],[6.892,80.595],[6.94,80.66],[6.94,80.73]],good:"Longer but the most beautiful: endless tea country, reservoirs, Devon and St Clair's Falls.",watch:"Busy with buses and trucks around Hatton. Allow extra time."},
 {id:"train",mode:"train",name:"Scenic train: Kandy → Nanu Oya",hrs:"about 4–5 hours",scenic:5,good:"One of Sri Lanka's most famous rail journeys, through tea country and tunnels.",watch:"Check the timetable and book seats early. Nanu Oya station is about 8 km from Nuwara Eliya town (tuk-tuk or bus)."}]},
{a:"Colombo",b:"Galle",opts:[
 {id:"expressway",name:"Southern Expressway (E01)",km:125,mult:1.6,road:"good",scenic:2,via:[[6.8445,79.9645],[6.575,80.068],[6.26,80.15],[6.05,80.2]],good:"Fastest and smoothest, usually under 2 hours.",watch:"A toll applies (check the current rate). Few views and few places to stop."},
 {id:"coast",name:"Coastal road via Kalutara, Bentota & Hikkaduwa (A2)",km:120,mult:.65,road:"fair",scenic:5,via:[[6.713,79.907],[6.583,79.96],[6.426,79.995],[6.236,80.054],[6.14,80.1]],good:"Beaches, the Madu River, turtle hatcheries and many stops.",watch:"Slow through busy towns, and heavy traffic at weekends."}]},
{a:"Colombo",b:"Kandy",opts:[
 {id:"a1",name:"Via Kegalle & Kadugannawa (A1)",km:115,mult:.65,road:"fair",scenic:4,via:[[7.143,80.095],[7.225,80.19],[7.252,80.345],[7.252,80.446],[7.254,80.525]],good:"The classic route: Pinnawala elephants, Kadugannawa pass, Peradeniya gardens.",watch:"Heavy traffic and slow lorries on the climb. Allow 3.5 to 4 hours."},
 {id:"kurunegala",name:"Via Kurunegala",km:130,mult:.8,road:"fair",scenic:3,via:[[7.1536,80.0597],[7.4867,80.3625],[7.33,80.62]],good:"A useful alternative when the Kegalle road is jammed. Kurunegala has a big rock to climb.",watch:"Longer in distance and busy through Kurunegala town."}]},
{a:"Nuwara Eliya",b:"Ella",opts:[
 {id:"a5",name:"Via Welimada & Bandarawela",km:55,mult:.7,road:"fair",scenic:4,via:[[6.9,80.91],[6.832,80.991]],good:"Quick and scenic. Hakgala Gardens and Rawana Falls are close to the road.",watch:"Winding with steep sections, and fog is common at high altitude."},
 {id:"train",mode:"train",name:"Scenic train: Nanu Oya → Ella",hrs:"about 3 hours",scenic:5,good:"The famous hill-country line, over viaducts and through tea estates.",watch:"Popular, so book seats ahead. Nanu Oya is about 8 km from Nuwara Eliya town."}]},
{a:"Colombo",b:"Nuwara Eliya",opts:[
 {id:"a7",name:"Via Avissawella, Kitulgala & Hatton (A7)",km:180,mult:.7,road:"fair",scenic:5,via:[[6.953,80.21],[6.99,80.41],[6.892,80.595],[6.94,80.66]],good:"Rainforest, Kitulgala river valley and Hatton tea country.",watch:"A long winding climb. Allow 5 to 6 hours."},
 {id:"kandy",name:"Via Kadugannawa, Peradeniya & Ramboda (A1 + A5)",km:185,mult:.65,road:"fair",scenic:4,via:[[7.143,80.095],[7.225,80.19],[7.252,80.345],[7.252,80.446],[7.254,80.525],[7.26,80.595],[7.164,80.57],[7.083,80.667],[7.0,80.70]],good:"Combines the Pinnawala road and Ramboda Falls without entering Kandy town.",watch:"Traffic on the Kegalle road, then narrow hill road."}]},
{a:"Kandy",b:"Sigiriya Rock",opts:[
 {id:"matale",name:"Via Matale & Dambulla",km:90,mult:.8,road:"good",scenic:3,via:[[7.467,80.623],[7.857,80.652]],good:"Smooth main road with Aluvihare and Dambulla Cave Temple on the way.",watch:"Busy through Matale and Dambulla towns."}]},
{a:"Kandy",b:"Ella",opts:[
 {id:"via-ne",name:"Via Nuwara Eliya & Welimada",km:140,mult:.7,road:"fair",scenic:5,via:[[7.164,80.57],[7.083,80.667],[7.0,80.70],[6.97,80.783],[6.9,80.91],[6.832,80.991]],good:"Tea country, waterfalls and the highest town in Sri Lanka on one drive.",watch:"Long winding road. Start early to avoid afternoon fog."},
 {id:"train",mode:"train",name:"Scenic train: Kandy → Ella",hrs:"about 6–7 hours",scenic:5,good:"Often called one of the most beautiful train rides in the world.",watch:"Book seats ahead and check the timetable. Trains can be late."}]}
];
