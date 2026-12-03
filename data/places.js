// Edit this file to add or change places.
// days = recommended trip length, rd = road condition (good|fair|rough), t = type
const P=[
{n:"Sigiriya Rock",e:"🦁",t:"Culture",days:2,d:[175,90,230],rd:"good",rn:"Smooth A-roads; last 10km narrow",best:"Jan–Sep",bg:"#f59e0b"},
{n:"Kandy & Temple of the Tooth",e:"🛕",t:"Culture",days:1,d:[115,0,100],rd:"fair",rn:"Busy; slow in Kadugannawa pass",best:"Dec–Apr",bg:"#a855f7"},
{n:"Ella & Nine Arches Bridge",e:"🚂",t:"Hills",days:2,d:[200,140,130],rd:"fair",rn:"Many hairpin bends; rain slows travel",best:"Jan–Mar",bg:"#10b981"},
{n:"Nuwara Eliya",e:"🍃",t:"Hills",days:2,d:[180,80,100],rd:"fair",rn:"Winding tea-country roads; evening mist",best:"Mar–May",bg:"#22c55e"},
{n:"Horton Plains & World's End",e:"⛰️",t:"Hills",days:2,d:[200,100,100],rd:"rough",rn:"Last stretch narrow & patchy; leave before 6am",best:"Jan–Mar",bg:"#0ea5e9"},
{n:"Sinharaja Rainforest",e:"🌳",t:"Nature",days:1,d:[140,190,75],rd:"fair",rn:"Narrow village roads; leeches in wet season",best:"Jan–Apr",bg:"#16a34a"},
{n:"Adam's Peak (Sri Pada)",e:"🌄",t:"Nature",days:1,d:[130,130,70],rd:"fair",rn:"Road to Dalhousie narrow; night climb",best:"Dec–May",bg:"#f97316"},
{n:"Galle Fort",e:"🏰",t:"Beach",days:1,d:[125,200,130],rd:"good",rn:"Southern Expressway, fast & smooth",best:"Dec–Apr",bg:"#06b6d4"},
{n:"Mirissa Beach & Whales",e:"🐋",t:"Beach",days:2,d:[150,230,150],rd:"good",rn:"Expressway then coastal road",best:"Nov–Apr",bg:"#3b82f6"},
{n:"Yala National Park",e:"🐆",t:"Wildlife",days:2,d:[300,270,170],rd:"fair",rn:"Good main roads; park tracks dusty",best:"Feb–Jul",bg:"#ca8a04"},
{n:"Trincomalee & Nilaveli",e:"🏝️",t:"Beach",days:3,d:[260,140,320],rd:"good",rn:"Long but well-paved A6/A12",best:"May–Sep",bg:"#0891b2"},
{n:"Arugam Bay",e:"🏄",t:"Beach",days:3,d:[320,240,240],rd:"fair",rn:"Some broken sections near Moneragala",best:"May–Sep",bg:"#e11d48"}];

// Coordinates [lat,lng] in the same order as the places above
const PC=[[7.957,80.76],[7.294,80.641],[6.867,81.046],[6.97,80.783],[6.802,80.805],[6.4,80.4],[6.809,80.499],[6.027,80.217],[5.948,80.459],[6.372,81.517],[8.571,81.233],[6.84,81.836]];
const PD=[["A 5th-century rock fortress rising about 200 m above the jungle, famous for its frescoes, mirror wall and the lion-paw gateway.",["Climb the rock at sunrise","Frescoes and mirror wall","Pidurangala Rock for the best view of Sigiriya"]],
["Sri Lanka's hill capital, built around a lake and home to the Temple of the Tooth Relic.",["Temple of the Tooth","Royal Botanical Gardens, Peradeniya","Evening cultural dance show"]],
["A relaxed hill village with big views, tea estates and one of the most photographed railway bridges in Asia.",["Nine Arches Bridge","Little Adam's Peak","Ella Rock sunrise hike"]],
["Known as 'Little England', a cool tea-country town with gardens, a lake and colonial buildings.",["Gregory Lake","Pedro Tea Estate","Victoria Park"]],
["A high plateau of grassland and cloud forest ending in a 870 m cliff known as World's End.",["World's End and Baker's Falls loop (9 km)","Wildlife such as sambar deer","Very early start for clear views"]],
["A UNESCO rainforest reserve rich in endemic birds, butterflies and amphibians.",["Guided forest walks","Bird watching","Waterfall swims in dry season"]],
["A sacred 2,243 m mountain with a pilgrimage trail of about 5,500 steps, best climbed at night for sunrise.",["Night climb for sunrise","Shadow of the peak at dawn","Tea and rest stops on the way"]],
["A UNESCO World Heritage fort with Dutch-era streets, a lighthouse, cafes and ramparts over the sea.",["Walk the ramparts at sunset","Galle Lighthouse","Boutique shops and cafes"]],
["A crescent beach town known for whale watching, surfing and relaxed seafood dinners.",["Blue whale season Nov to Apr","Coconut Tree Hill","Parrot Rock"]],
["Sri Lanka's most famous safari park, with one of the world's highest leopard densities.",["Morning jeep safari","Elephants and crocodiles","Book a licensed jeep"]],
["A deep natural harbour with golden beaches, warm calm water and snorkelling around Pigeon Island.",["Nilaveli Beach","Pigeon Island snorkelling","Koneswaram Temple"]],
["A surf-famous bay on the east coast with a laid-back vibe, lagoons and nearby wildlife.",["Surf point breaks","Elephant Rock sunsets","Kumana National Park"]]];
