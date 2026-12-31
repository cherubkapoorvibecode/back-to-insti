// The parent is the nearest supported campus anchor. Where the exact
// building could not be corroborated we expose a tour, not a new map pin.
// [slug, parent, title, summary, reference(s), room width/depth, evidence]
const catalogue=[
 ['badminton','badminton','Badminton','7 synthetic courts','badminton',65,24,'Seven courts, green flooring and curtains, dark ceiling and warm tiered seating. Court order estimated.'],
 ['basketball','indoor','Indoor basketball','2 courts · Gymkhana','basketball',40,37,'Two courts. Vault ribs, high windows, green finish and red keys from the club photos. Shoot free throws at the outdoor pair.'],
 ['volleyball','indoor','Indoor volleyball','3 courts · Gymkhana','volleyball',40,27,'Three indoor courts. Teal run-off, orange surface and arched steel trusses. The indoor games are separate playing configurations.'],
 ['squash','squash','Squash','3 courts · New SAC','squash',24,18,'Three courts at New SAC with light walls, red markings and pale floors. Fourth court reported in progress, omitted. Rear glass, spacing and approach estimated.'],
 ['tt','new-sac','Table tennis','8 tables · matted hall','tabletennis',30,23,'Eight blue tables, red mat and blue surround. Gymkhana confirmed, New SAC approach follows earlier campus guides.'],
 ['games','new-sac','Board games','New SAC · floor 2','boardgames,chess,rubik',20,17,'Pool, snooker, foosball, chess and carrom. Cubes shown as club equipment. Furniture arrangement estimated.'],
 ['yoga','new-sac','Yoga hall','New SAC · floor 3','yoga',19,18,'Ventilated group space with mats and props. Window count, colours and layout uncertain.'],
 ['indian','indoor','Indian games','Kho-kho · kabaddi · tug of war','indiangames',33,41,'One indoor venue with a pitch and mat. Same room shown in separate practice zones, floor layout estimated.'],
 ['nets','indoor','Cricket nets','4 lanes · opposite H3','cricket',23,37,'Four covered pitches opposite H3. Approach via Indoor Sports Complex. Mesh, run-up and finishes estimated.'],
 ['football6','gymkhana','Six-a-side turf','Short-format football','football,frisbee',32,49,'A separate six-a-side turf is documented. Shown against the same Gymkhana backdrop as field events, not a separate surveyed pitch. Fence and dimensions estimated.'],
 ['indoor-turf','indoor','Indoor turf','Frisbee & conditioning','frisbee,athletics',24,42,'Indoor turf is listed alongside the outdoor one. Long strip lights, beams and training equipment follow athletics photos. Location approximate.'],
 ['athletics','gymkhana','Field events','Jumps & throws','athletics',50,60,'Long and high jump, shot put and javelin are documented. This practice area groups them for viewing. Positions and run-ups unverified. Shown inside the oval for orientation.'],
 ['climb','sac','Bouldering','Near SAC · crash mats','adventureclub',18,15,'The club describes a bouldering wall near SAC. Wall profile, holds, colours and precise SAC entrance uncertain.'],
 ['weights','indoor','Weightlifting','Platforms & machines','weightlifting',22,19,'Plates, bars, platforms, lat pulldown and resistance equipment. Gymkhana approach only. Actual doorway and placement unknown.'],
 ['old-gym','sac','Old SAC gym','Strength training','weightlifting',16,15,'Old SAC gym is referenced by the lifting club. The specific equipment, arrangement and colours are inferred.'],
 ['new-gym','new-sac','New SAC gym','Strength training','weightlifting',21,17,'New SAC gym is referenced by the lifting club. Equipment and room shape estimated.'],
 ['pool-gym','pool','Pool gym','Multi-station & free weights','aquatics',15,14,'The aquatics programme lists machines, dumbbells and free rods. Uses the pool approach.']
]
export const facilities=catalogue.map(([id,parent,name,caption,sources,w,d,note])=>({id,parent,name,caption,sources,w,d,note}))
export const byHall=id=>facilities.find(f=>f.id===id)
export const hallsAt=id=>facilities.filter(f=>f.parent===id)
export const outside=[
 ['pool','Swimming','50 m pool · league','pool','aquatics','The 50 × 25 m and 15 × 10 m pools follow the aquatics listing. Water polo is a use of the pool, not a third pool.'],
 ['pool','Pool deck','Learner pool · water polo','view','aquatics','Deck, equipment and lane positions estimated.'],
 ['courts','Outdoor basketball','Two courts · league','courts','basketball','Mapped paired courts. Basket and free throw positions are a game reconstruction.'],
 ['volleyball','Outdoor volleyball','Two courts · Old SAC','view','volleyball','Two courts in a shared activity area. One footprint is tagged multi-use.'],
 ['tennis','Upper tennis','3 courts · Convo side','view','tennis','Three courts per bank. The club names upper and lower areas. Pairing to mapped banks is inferred.'],
 ['west-tennis','Lower tennis','3 courts · western bank','view','tennis','Closest mapped bank to Staff Hostel. Individual lanes and net positions estimated.'],
 ['football','Football','11-a-side · Gymkhana','view','football,frisbee','Field fitted to mapped grass pitch, with practice players and goal frames.'],
 ['hockey','Hockey','East of the oval','view','hockey,frisbee','Fitted markings and goal positions. Grass colour follows the existing map.'],
 ['cricket','Cricket','Oval · practice wicket','view','cricket','Main ground inside the track. Temporary gear and pitch position estimated.'],
 ['gymkhana','Athletics track','400 m · grass','view','athletics','Lap length set along the modelled centreline. Lane count and alignment are approximate.'],
 ['sprint','Sprint straight','100 m · synthetic','view','athletics','The straight is by football. Position estimated from the ground layout.'],
 ['h3-field','H3 playing fields','Football, courts & cricket','view','football','OSM 1046452703, 1045541882, 1047600392–394. Sports from mapped tags. Small basketball yard shown as practice space.'],
 ['h2-yard','H2 cricket','Hostel ground','view','cricket','OSM 1047600391. Practice strip approximate.'],
 ['sac','Old SAC','SBI side · outdoor courts','view','volleyball,weightlifting','Campus approach. Outdoor courts and activities are inside the wider complex.'],
 ['new-sac','New SAC','Courts, yoga & games','view','squash,boardgames,yoga','Shared approach for indoor activities. No surveyed public floor plans used.'],
 ['indoor','Indoor Sports Complex','Arched halls · H3 side','view','basketball,volleyball','Structure based on the campus project illustrations. Walkthroughs show individual sports configurations.'],
 ['oat','Open Air Theatre','Rehearsal · Old SAC','view','','Cultural venue included for orientation. Theatrical seating, stage and rehearsal are estimated.']
]
export const sportChoices=[...outside.map(a=>a.slice(0,5)),...facilities.map(f=>[f.parent,f.name,f.caption,'hall:'+f.id,f.sources])]
