export type Trek = { nights?: number | null;
  slug: string;
  name: string;
  region: string;
  state: string;
  difficulty: "Easy" | "Easy–Moderate" | "Moderate" | "Difficult" | "Challenging";
  duration: number;
  altitude: string;
  months: string[];
  season: string;
  price: number;
  image: string;
  location: string;
  summary: string;
};

const images = [
  "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1605640840605-14ac1855827b?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1486911278844-a81c5267e227?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1483347756197-71ef80e95f73?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1491147334573-44cbb4602074?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1400&q=85",
  "https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=1400&q=85",
] as const;

export const treks: Trek[] = [
  { slug: "kedarkantha", name: "Kedarkantha", region: "Garhwal Himalaya", state: "Uttarakhand", difficulty: "Easy–Moderate", duration: 6, altitude: "12,500 ft", months: ["Jan", "Feb", "Mar", "Apr", "Nov", "Dec"], season: "Winter", price: 8999, image: images[0], location: "Sankri, Uttarakhand", summary: "A classic winter summit with snow forests, wide ridgelines and unforgettable sunrise views." },
  { slug: "hampta-pass", name: "Hampta Pass", region: "Pir Panjal", state: "Himachal Pradesh", difficulty: "Moderate", duration: 5, altitude: "14,100 ft", months: ["Jun", "Jul", "Aug", "Sep"], season: "Summer", price: 10999, image: images[1], location: "Manali, Himachal", summary: "Cross from the lush Kullu valley into the stark, dramatic landscapes of Lahaul." },
  { slug: "valley-of-flowers", name: "Valley of Flowers", region: "Garhwal Himalaya", state: "Uttarakhand", difficulty: "Easy–Moderate", duration: 6, altitude: "14,100 ft", months: ["Jul", "Aug", "Sep"], season: "Monsoon", price: 11999, image: images[2], location: "Govindghat, Uttarakhand", summary: "Walk through a legendary UNESCO valley alive with rare alpine blooms and waterfalls." },
  { slug: "kashmir-great-lakes", name: "Kashmir Great Lakes", region: "Kashmir Himalaya", state: "Kashmir", difficulty: "Moderate", duration: 7, altitude: "13,800 ft", months: ["Jul", "Aug", "Sep"], season: "Summer", price: 17999, image: images[3], location: "Sonamarg, Kashmir", summary: "Seven days of jewel-blue lakes, high passes and sweeping meadows in the Kashmir Himalaya." },
  { slug: "sandakphu", name: "Sandakphu", region: "Singalila Ridge", state: "Sikkim", difficulty: "Moderate", duration: 7, altitude: "11,930 ft", months: ["Mar", "Apr", "May", "Oct", "Nov"], season: "Spring", price: 13999, image: images[4], location: "Manebhanjan, Sikkim", summary: "See four of the world's five highest peaks from the beautiful Singalila ridge." },
  { slug: "rajmachi", name: "Rajmachi", region: "Sahyadri", state: "Maharashtra", difficulty: "Easy", duration: 2, altitude: "2,710 ft", months: ["Jun", "Jul", "Aug", "Sep", "Oct"], season: "Monsoon", price: 2999, image: images[5], location: "Lonavala, Maharashtra", summary: "A green monsoon escape through forest trails to historic twin hill forts." },
  { slug: "roopkund", name: "Roopkund", region: "Garhwal Himalaya", state: "Uttarakhand", difficulty: "Difficult", duration: 8, altitude: "15,750 ft", months: ["May", "Jun", "Sep", "Oct"], season: "Autumn", price: 16499, image: images[6], location: "Lohajung, Uttarakhand", summary: "A demanding high-altitude journey through oak forest and vast alpine meadows." },
  { slug: "chadar", name: "Chadar Trek", region: "Zanskar", state: "Kashmir", difficulty: "Challenging", duration: 9, altitude: "11,150 ft", months: ["Jan", "Feb"], season: "Winter", price: 24999, image: images[7], location: "Leh, Ladakh", summary: "Walk the frozen Zanskar river on one of India's most extraordinary winter expeditions." },
  { slug: "brahmatal", name: "Brahmatal", region: "Garhwal Himalaya", state: "Uttarakhand", difficulty: "Moderate", duration: 6, altitude: "12,250 ft", months: ["Jan", "Feb", "Mar", "Nov", "Dec"], season: "Winter", price: 9499, image: images[8], location: "Lohajung, Uttarakhand", summary: "Snow camps, frozen lakes and close-up views of Trishul and Nanda Ghunti." },
  { slug: "dayara-bugyal", name: "Dayara Bugyal", region: "Garhwal Himalaya", state: "Uttarakhand", difficulty: "Easy–Moderate", duration: 4, altitude: "11,950 ft", months: ["Mar", "Apr", "May", "Oct", "Nov", "Dec"], season: "Spring", price: 7499, image: images[9], location: "Raithal, Uttarakhand", summary: "Gentle forest trails open into one of India's most beautiful rolling alpine meadows." },
  { slug: "triund", name: "Triund", region: "Dhauladhar", state: "Himachal Pradesh", difficulty: "Easy", duration: 2, altitude: "9,350 ft", months: ["Mar", "Apr", "May", "Jun", "Sep", "Oct", "Nov"], season: "Spring", price: 3499, image: images[10], location: "McLeod Ganj, Himachal", summary: "A rewarding weekend climb to grand Dhauladhar views above Dharamshala." },
  { slug: "har-ki-dun", name: "Har Ki Dun", region: "Garhwal Himalaya", state: "Uttarakhand", difficulty: "Moderate", duration: 7, altitude: "11,700 ft", months: ["Apr", "May", "Jun", "Sep", "Oct", "Nov"], season: "Autumn", price: 12999, image: images[11], location: "Sankri, Uttarakhand", summary: "An ancient trail through wooden villages into a cradle-shaped Himalayan valley." },
];

const dateLabel = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" });
export function getUpcoming(now = new Date()) {
const today = new Date(now);
today.setHours(0, 0, 0, 0);
return ([
  ["kedarkantha", 0, 18], ["brahmatal", 0, 25], ["chadar", 1, 2], ["sandakphu", 2, 14],
  ["dayara-bugyal", 3, 3], ["har-ki-dun", 3, 11], ["hampta-pass", 5, 6], ["kashmir-great-lakes", 6, 18],
] as const).map(([slug, month, day], id) => {
  const trek = treks.find(t => t.slug === slug)!;
  const startDate = new Date(today.getFullYear(), month, day);
  if (startDate < today) startDate.setFullYear(startDate.getFullYear() + 1);
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + trek.duration - 1);
  return { ...trek, month, startDate, start: dateLabel.format(startDate), end: dateLabel.format(endDate), id };
}).sort((a, b) => +a.startDate - +b.startDate);
}

type Stop = [place: string, elevation: number, km: number, hours: string, note: string];
const routes: Record<string, Stop[]> = {
  kedarkantha: [["Sankri",6400,0,"Travel day","Meet the team and fit your winter gear."],["Juda Ka Talab",9100,4,"4 hr","Climb through pine forest to the lake camp."],["Base camp",11250,3,"3 hr","Cross open snow slopes and practise footwork."],["Hargaon via Kedarkantha summit",8900,8,"7 hr","Start before dawn and reach 12,500 ft before descending."],["Sankri",6400,6,"4 hr","Follow the forest trail back to the village."],["Dehradun",2100,0,"Travel day","Leave after breakfast for the return drive."]],
  "hampta-pass": [["Jobra",9800,2,"2 hr","Drive from Manali and walk into the valley."],["Balu Ka Ghera",11900,9,"5 hr","Follow the Rani Nallah through the meadow."],["Shea Goru via Hampta Pass",12900,7,"8 hr","Cross the 14,100 ft pass into the Lahaul valley."],["Chatru",11000,6,"5 hr","Descend to the Chandra River and camp near the roadhead."],["Manali",6700,0,"Travel day","Return by road, conditions permitting."]],
  "valley-of-flowers": [["Govindghat",6000,0,"Travel day","Meet your guide and check park access."],["Ghangaria",10000,10,"6 hr","Follow the Pushpawati valley from Pulna."],["Ghangaria via Valley of Flowers",10000,8,"6 hr","Explore alpine flowers from the marked trail."],["Ghangaria via Hemkund Sahib",10000,12,"8 hr","Climb to the shrine at about 14,100 ft and return to camp."],["Govindghat",6000,10,"5 hr","Descend toward Pulna for the short transfer."],["Rishikesh",1120,0,"Travel day","Take the road back through the Garhwal valleys."]],
  "kashmir-great-lakes": [["Shitkadi",7800,0,"Travel day","Reach the trailhead near Sonamarg."],["Nichnai",11500,11,"7 hr","Climb through birch forest to the alpine camp."],["Vishansar",12000,12,"7 hr","Cross Nichnai Pass and descend toward the lake."],["Gadsar",12200,13,"8 hr","Pass Kishansar and climb to the route’s high point at 13,800 ft."],["Satsar",12000,12,"6 hr","Traverse meadows and the Satsar lake basin."],["Gangabal",11500,10,"7 hr","Cross the ridge for a view of Harmukh above Gangabal."],["Naranag",7450,12,"6 hr","Make the long descent to the roadhead."]],
  sandakphu: [["Manebhanjan",7050,0,"Travel day","Meet the team and review border permits."],["Tumling",9700,10,"6 hr","Climb through the lower Singalila forest."],["Kalipokhri",10400,12,"6 hr","Follow the ridge past forest checkpoints."],["Sandakphu",11930,6,"4 hr","Climb to the panorama of the Everest and Kangchenjunga ranges."],["Sabargram",11600,14,"7 hr","Traverse the open ridge with the peaks to the north."],["Gorkhey",7800,12,"6 hr","Descend through forest to the riverside village."],["Sepi",6200,15,"6 hr","Follow the village trail to the road."]],
  rajmachi: [["Udhewadi",2300,12,"5 hr","Walk from the Lonavala side to the village below the forts."],["Kondivade via Shrivardhan Fort",650,9,"5 hr","Take in the 2,710 ft fort viewpoint before descending."]],
  roopkund: [["Lohajung",7650,0,"Travel day","Meet the guide and confirm current access restrictions."],["Didna",8050,7,"4 hr","Cross the valley to the village."],["Ali Bugyal",11300,10,"7 hr","Climb from oak forest onto the meadow."],["Patar Nachauni",12700,8,"5 hr","Traverse the Bedni meadows on permitted trails."],["Bhagwabasa",14100,5,"5 hr","Ascend toward the high camp only if permitted and conditions allow."],["Patar Nachauni via upper trail",12700,9,"7 hr","Illustrative high-point day up to 15,750 ft; Roopkund access is not assumed."],["Wan",8000,14,"7 hr","Descend by forest trails toward the road."],["Lohajung",7650,0,"Travel day","Return from Wan by road."]],
  chadar: [["Leh",11500,0,"Travel day","Rest after arrival at altitude."],["Leh",11500,1,"1 hr","Take a short acclimatisation walk."],["Leh",11500,0,"Rest day","Allow time for local checks, permits and an ice briefing."],["Shingra Koma",10500,2,"2 hr","Drive to the accessible roadhead and test the ice with your guide."],["Tibb Cave",10900,14,"7 hr","Follow the approved river route in a small group."],["Nerak",11150,11,"6 hr","Visit the frozen waterfall if ice conditions permit."],["Tibb Cave",10900,11,"6 hr","Retrace the river section using the safest line."],["Shingra Koma",10500,14,"7 hr","Return to the roadhead."],["Leh",11500,0,"Travel day","Return by road; this mock itinerary depends on stable river ice."]],
  brahmatal: [["Lohajung",7650,0,"Travel day","Check cold-weather gear at base."],["Bekaltal",9700,6,"5 hr","Climb through oak and rhododendron forest."],["Brahmatal camp",10500,7,"5 hr","Cross the ridge toward the lake basin."],["Khabekhal via Brahmatal ridge",9600,7,"6 hr","Reach the 12,250 ft viewpoint for views of Trishul."],["Lohajung",7650,6,"4 hr","Descend on the village trail."],["Rishikesh",1120,0,"Travel day","Return by road."]],
  "dayara-bugyal": [["Raithal",7400,0,"Travel day","Meet the team in the village."],["Gui",9500,5,"4 hr","Climb through oak forest to camp."],["Gui via Dayara Bugyal",9500,9,"6 hr","Explore the rolling meadow and its 11,950 ft high point."],["Raithal",7400,5,"3 hr","Descend for your onward drive."]],
  triund: [["Triund",9350,8,"5 hr","Climb from Dharamkot to the Dhauladhar viewpoint and stay at the approved campsite."],["McLeod Ganj",6830,8,"4 hr","Return by the forest trail after sunrise."]],
  "har-ki-dun": [["Sankri",6400,0,"Travel day","Meet your local leader in Sankri."],["Seema",8200,12,"6 hr","Drive to Taluka and follow the Supin River."],["Boslo",10100,8,"5 hr","Climb past farms and forest to camp."],["Boslo via Har Ki Dun",10100,11,"7 hr","Walk into the 11,700 ft valley beneath Swargarohini."],["Osla",8500,9,"5 hr","Descend to the traditional wooden village."],["Sankri via Taluka",6400,12,"6 hr","Follow the valley trail and transfer back by road."],["Dehradun",2100,0,"Travel day","Leave the mountains by road after breakfast."]],
};

const startElevations: Record<string, number> = { triund: 6900, rajmachi: 2050, "hampta-pass": 6700 };

export function itinerary(trek: Trek) {
  const stops = routes[trek.slug] ?? [];
  const base = trek.slug === "triund" ? "Dharamkot" : trek.slug === "rajmachi" ? "Lonavala" : trek.slug === "hampta-pass" ? "Manali" : "Arrival";
  return stops.map(([place, elevation, km, time, text], i) => {
    const previous = stops[i - 1];
    const start = previous?.[1] ?? (startElevations[trek.slug] ?? elevation);
    return { title: place, route: `${previous?.[0] ?? base} → ${place}`, text, distance: km ? `${km} km` : "Road / rest", time, altitude: `${start.toLocaleString("en-IN")} → ${elevation.toLocaleString("en-IN")} ft` };
  });
}

export const gallery = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  image: images[i % images.length]!,
  category: ["Landscapes", "Snow Peaks", "Trails", "Campsites", "Rivers & Lakes", "Trekking Groups", "Sunrise & Sunset"][i % 7]!,
  trek: treks[i % treks.length]!.name,
  caption: `${treks[i % treks.length]!.name} — a moment from the trail`,
}));
