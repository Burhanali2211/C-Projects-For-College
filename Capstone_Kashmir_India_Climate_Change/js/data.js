/**
 * ClimateWatch - Kashmir & India Climate Data + Historical Kashmir Weather Dataset
 * Works 100% Offline
 */

const WEATHER_SVGS = {
  sun: `<svg viewBox="0 0 64 64" width="56" height="56" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="32" cy="32" r="14" fill="#F59E0B"/>
    <g stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round">
      <line x1="32" y1="6" x2="32" y2="12"/><line x1="32" y1="52" x2="32" y2="58"/>
      <line x1="6" y1="32" x2="12" y2="32"/><line x1="52" y1="32" x2="58" y2="32"/>
      <line x1="13.6" y1="13.6" x2="17.8" y2="17.8"/><line x1="46.2" y1="46.2" x2="50.4" y2="50.4"/>
      <line x1="50.4" y1="13.6" x2="46.2" y2="17.8"/><line x1="17.8" y1="46.2" x2="13.6" y2="50.4"/>
    </g>
  </svg>`,
  partly_cloudy: `<svg viewBox="0 0 64 64" width="56" height="56" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="24" cy="24" r="11" fill="#F59E0B"/>
    <path d="M22 46H46C50.4 46 54 42.4 54 38C54 33.9 50.9 30.5 46.9 30.1C45.4 24.3 40.2 20 34 20C26.8 20 21 25.8 21 33C21 33.4 21 33.7 21.1 34.1C17.6 34.8 15 37.9 15 41.5C15 44 17.1 46 22 46Z" fill="#94A3B8"/>
  </svg>`,
  cloud: `<svg viewBox="0 0 64 64" width="56" height="56" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 46H48C52.4 46 56 42.4 56 38C56 33.8 52.8 30.4 48.7 30C47.2 23.7 41.5 19 34.7 19C26.8 19 20.4 25.4 20.4 33.3C20.4 33.7 20.4 34 20.5 34.4C16.8 35.1 14 38.4 14 42.3C14 44.4 15.8 46 18 46Z" fill="#64748B"/>
  </svg>`,
  rain: `<svg viewBox="0 0 64 64" width="56" height="56" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 39H48C52.4 39 56 35.4 56 31C56 26.8 52.8 23.4 48.7 23C47.2 16.7 41.5 12 34.7 12C26.8 12 20.4 18.4 20.4 26.3C20.4 26.7 20.4 27 20.5 27.4C16.8 28.1 14 31.4 14 35.3C14 37.4 15.8 39 18 39Z" fill="#64748B"/>
    <g stroke="#0284C7" stroke-width="3" stroke-linecap="round">
      <line x1="23" y1="45" x2="20" y2="54"/><line x1="33" y1="45" x2="30" y2="54"/><line x1="43" y1="45" x2="40" y2="54"/>
    </g>
  </svg>`,
  snow: `<svg viewBox="0 0 64 64" width="56" height="56" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 38H48C52.4 38 56 34.4 56 30C56 25.8 52.8 22.4 48.7 22C47.2 15.7 41.5 11 34.7 11C26.8 11 20.4 17.4 20.4 25.3C20.4 25.7 20.4 26 20.5 26.4C16.8 27.1 14 30.4 14 34.3C14 36.4 15.8 38 18 38Z" fill="#94A3B8"/>
    <circle cx="23" cy="48" r="2.8" fill="#0EA5E9"/><circle cx="33" cy="52" r="2.8" fill="#0EA5E9"/><circle cx="43" cy="48" r="2.8" fill="#0EA5E9"/>
  </svg>`
};

const KASHMIR_ZONES = [
  { id: "srinagar", name: "Srinagar / Central Valley (1,585m)", tempOffset: 0, precipBonus: 0 },
  { id: "gulmarg", name: "Gulmarg / Pahalgam Hills (2,650m)", tempOffset: -6, precipBonus: 20 },
  { id: "shopian", name: "Shopian / Pulwama Orchards (1,650m)", tempOffset: -1, precipBonus: 5 },
  { id: "baramulla", name: "Baramulla / Kupwara North (1,600m)", tempOffset: -1, precipBonus: 10 },
  { id: "anantnag", name: "Anantnag / Kokernag South (1,620m)", tempOffset: -1, precipBonus: 8 }
];

const KASHMIR_WEATHER_HISTORY = [
  { month: 0, name: "January", localSeason: "Chilla-i-Kalan", avgHigh: 7, avgLow: -2, oldHigh: 5.7, oldLow: -3.3, humidity: 82, windKmh: 9, sunrise: "7:32 AM", sunset: "5:40 PM", rainChance: 55, isSnowMonth: true, shiftFrom1980s: "+1.3°C", icon: "snow", condition: "Very Cold & Snow Chance", advice: "Wear warm woollens, protect water pipes from freezing, and shake heavy snow off apple branches." },
  { month: 1, name: "February", localSeason: "Chilla-Khurd / Late Winter", avgHigh: 10, avgLow: 0, oldHigh: 8.6, oldLow: -1.4, humidity: 78, windKmh: 11, sunrise: "7:10 AM", sunset: "6:08 PM", rainChance: 60, isSnowMonth: true, shiftFrom1980s: "+1.4°C", icon: "snow", condition: "Cold with Rain / Wet Snow", advice: "Good time for orchard pruning. Watch out for slippery icy roads in the morning." },
  { month: 2, name: "March", localSeason: "Early Sonth (Spring)", avgHigh: 15, avgLow: 4, oldHigh: 13.5, oldLow: 2.5, humidity: 72, windKmh: 12, sunrise: "6:38 AM", sunset: "6:32 PM", rainChance: 65, isSnowMonth: false, shiftFrom1980s: "+1.5°C", icon: "rain", condition: "Cool & Spring Showers", advice: "Almond trees bloom now. Watch out for sudden frost nights and heavy spring rain." },
  { month: 3, name: "April", localSeason: "Sonth / Bahar (Spring)", avgHigh: 20, avgLow: 8, oldHigh: 18.8, oldLow: 6.8, humidity: 66, windKmh: 11, sunrise: "5:58 AM", sunset: "6:56 PM", rainChance: 55, isSnowMonth: false, shiftFrom1980s: "+1.2°C", icon: "rain", condition: "Pleasant with Afternoon Rain", advice: "Apple flowers open. Carry an umbrella and watch for sudden hailstorms (Gagray)." },
  { month: 4, name: "May", localSeason: "Late Sonth", avgHigh: 24, avgLow: 11, oldHigh: 22.9, oldLow: 9.9, humidity: 60, windKmh: 10, sunrise: "5:28 AM", sunset: "7:20 PM", rainChance: 40, isSnowMonth: false, shiftFrom1980s: "+1.1°C", icon: "partly_cloudy", condition: "Mild & Mostly Sunny", advice: "Great outdoor weather. Farmers sow Rice seed beds and pick early cherries." },
  { month: 5, name: "June", localSeason: "Grishim (Summer)", avgHigh: 29, avgLow: 15, oldHigh: 27.7, oldLow: 13.7, humidity: 55, windKmh: 9, sunrise: "5:18 AM", sunset: "7:40 PM", rainChance: 25, isSnowMonth: false, shiftFrom1980s: "+1.3°C", icon: "sun", condition: "Warm & Sunny", advice: "Stay hydrated in the afternoon. Peak time for planting Rice seedlings in Gurti fields." },
  { month: 6, name: "July", localSeason: "Wahrat (Warm Rainy)", avgHigh: 31, avgLow: 18, oldHigh: 30.0, oldLow: 17.0, humidity: 68, windKmh: 8, sunrise: "5:29 AM", sunset: "7:38 PM", rainChance: 45, isSnowMonth: false, shiftFrom1980s: "+1.0°C", icon: "partly_cloudy", condition: "Warm & Humid with Showers", advice: "Warmest month in Kashmir. Watch Jhelum river levels if heavy mountain rain occurs." },
  { month: 7, name: "August", localSeason: "Wahrat", avgHigh: 30, avgLow: 17, oldHigh: 28.9, oldLow: 15.9, humidity: 70, windKmh: 8, sunrise: "5:50 AM", sunset: "7:14 PM", rainChance: 40, isSnowMonth: false, shiftFrom1980s: "+1.1°C", icon: "partly_cloudy", condition: "Warm with Passing Clouds", advice: "Good time to prepare dry Wudar land for Saffron bulbs and pick early Gala apples." },
  { month: 8, name: "September", localSeason: "Harud (Autumn)", avgHigh: 26, avgLow: 12, oldHigh: 24.8, oldLow: 10.8, humidity: 62, windKmh: 8, sunrise: "6:12 AM", sunset: "6:34 PM", rainChance: 25, isSnowMonth: false, shiftFrom1980s: "+1.2°C", icon: "sun", condition: "Clear Sunny Days, Cool Nights", advice: "Best dry weather for harvesting Apples, Rice, and Walnuts." },
  { month: 9, name: "October", localSeason: "Harud (Autumn)", avgHigh: 21, avgLow: 6, oldHigh: 19.7, oldLow: 4.7, humidity: 58, windKmh: 7, sunrise: "6:34 AM", sunset: "5:54 PM", rainChance: 20, isSnowMonth: false, shiftFrom1980s: "+1.3°C", icon: "sun", condition: "Crisp Autumn Sunshine", advice: "Pampore Saffron flowers bloom now. Pack apples and clean fallen orchard leaves." },
  { month: 10, name: "November", localSeason: "Wandeh (Early Winter)", avgHigh: 14, avgLow: 1, oldHigh: 12.9, oldLow: -0.1, humidity: 68, windKmh: 7, sunrise: "7:00 AM", sunset: "5:25 PM", rainChance: 30, isSnowMonth: false, shiftFrom1980s: "+1.1°C", icon: "cloud", condition: "Chilly Mornings & Fog", advice: "Put on warm Pherans and sweaters. Dig Lotus Stem (Nadru) and prepare for frost." },
  { month: 11, name: "December", localSeason: "Wandeh / Chilla-i-Kalan", avgHigh: 9, avgLow: -1, oldHigh: 7.8, oldLow: -2.2, humidity: 78, windKmh: 8, sunrise: "7:26 AM", sunset: "5:22 PM", rainChance: 45, isSnowMonth: true, shiftFrom1980s: "+1.2°C", icon: "snow", condition: "Freezing Nights & Snow Chance", advice: "Chilla-i-Kalan starts Dec 21. Keep rooms warm safely and wrap young trees." }
];

const KASHMIR_BEFORE_NOW = [
  {
    topic: "Winter Snow (Chilla-i-Kalan)",
    image: "images/hero-kashmir-farm.jpg",
    before: "Heavy snowfall from late December to January. Snow stayed on mountains for weeks, slowly filling rivers in summer.",
    now: "Many winters now have dry weeks or light snow that melts fast, causing dry springs and low river water."
  },
  {
    topic: "Kolahoi & Valley Glaciers",
    image: "images/crop-paddy.jpg",
    before: "Thick ice sheets on Kolahoi and other peaks stayed strong all year and fed the Jhelum and Lidder rivers.",
    now: "Warmer summers and less winter snow are making glaciers shrink faster every decade."
  },
  {
    topic: "Apple & Almond Farming",
    image: "images/crop-almond.jpg",
    before: "Cold winters gave fruit trees long rest. Flowers opened at the right time in spring (April).",
    now: "Warmer winters make trees wake up too early in March. Sudden cold nights or hailstorms then damage the flowers."
  },
  {
    topic: "Saffron (Pampore)",
    image: "images/crop-saffron.jpg",
    before: "Timely autumn rain helped purple Saffron flowers bloom well in October and November.",
    now: "Long dry spells in autumn reduce Saffron flower growth and force farmers to water fields."
  },
  {
    topic: "Dal & Wular Lakes",
    image: "images/crop-nadru.jpg",
    before: "Deep, clean lakes held plenty of floodwater and kept valley weather cool.",
    now: "Warm water, weeds, mud, and waste are shrinking the lakes and raising flood risk during heavy rain."
  },
  {
    topic: "Sudden Rain & Floods",
    image: "images/crop-mustard.jpg",
    before: "Steady, gentle rain spread out over spring and summer.",
    now: "Sudden heavy cloudbursts dump days of rain in a few hours, causing flash floods like 2014."
  }
];

const INDIA_REGIONS = [
  {
    id: "himalayas",
    name: "Himalayas & North India (Kashmir, Himachal, Delhi, Punjab)",
    mainProblem: "Melting Glaciers & Extreme Heatwaves",
    summary: "Mountain states face faster glacier melting, landslides, and less winter snow. Nearby plains like Delhi and Punjab face 45°C+ summer heatwaves.",
    impacts: [
      "Less summer water in rivers fed by mountain snow.",
      "Dangerous summer heatwaves that hurt wheat crops and outdoor workers.",
      "Unseasonal hailstorms in spring that damage fruit orchards."
    ]
  },
  {
    id: "coastal",
    name: "Coastal India (Mumbai, Chennai, Kolkata, Odisha)",
    mainProblem: "Rising Sea Levels & Stronger Cyclones",
    summary: "Warmer ocean water creates stronger cyclones and slowly raises sea levels along India's coastline.",
    impacts: [
      "Heavy city flooding during monsoon rains in Mumbai and Chennai.",
      "Salty seawater entering coastal farm soil and drinking water wells.",
      "Strong cyclones hitting coastal villages in Odisha and West Bengal."
    ]
  },
  {
    id: "central_west",
    name: "Central & West India (Rajasthan, Maharashtra, MP)",
    mainProblem: "Droughts & Water Shortage",
    summary: "Long dry months without rain dry up village ponds and underground water, making farming hard.",
    impacts: [
      "Crop failure when monsoon rains arrive late or stop early.",
      "Dry wells and drinking water shortage in summer.",
      "Higher electricity use for cooling and water pumps."
    ]
  },
  {
    id: "northeast",
    name: "East & Northeast India (Assam, Bihar, Sikkim)",
    mainProblem: "Heavy Monsoon Rain & River Floods",
    summary: "Very heavy rain in a short time overflows rivers like the Brahmaputra and Ganga, flooding villages.",
    impacts: [
      "Annual floods washing away homes, roads, and rice fields.",
      "Landslides in hilly areas during heavy rain.",
      "Spread of water-borne sicknesses after floods."
    ]
  }
];

const CLIMATE_SOLUTIONS = [
  {
    title: "1. Save & Plant Local Trees (Chinar, Deodar, Willow)",
    where: "Kashmir & India",
    icon: "fa-tree",
    detail: "Trees absorb warming gases, cool down streets, and hold mountain soil together to stop landslides."
  },
  {
    title: "2. Use Solar Power on Roofs",
    where: "Homes, Schools & Farms",
    icon: "fa-solar-panel",
    detail: "Using solar panels for home lights and water heaters cuts down coal burning and saves electricity bills."
  },
  {
    title: "3. Protect Dal, Wular & Village Ponds",
    where: "Kashmir Valley",
    icon: "fa-water",
    detail: "Lakes and wetlands act like giant sponges that soak up extra rainwater and stop floods."
  },
  {
    title: "4. Save Rainwater",
    where: "Every Home & School",
    icon: "fa-cloud-rain",
    detail: "Collecting clean rainwater from roofs into tanks helps during dry summer months."
  },
  {
    title: "5. Stop Burning Leaves & Plastic",
    where: "Daily Life",
    icon: "fa-recycle",
    detail: "Never burn dry leaves or plastic waste — turn dry garden leaves into natural compost instead."
  },
  {
    title: "6. Walk, Cycle, or Share Rides",
    where: "Cities & Towns",
    icon: "fa-bus",
    detail: "Using buses or walking for short trips cuts down petrol and diesel smoke."
  }
];


const KASHMIR_SOILS = [
  {
    id: "karewa",
    localName: "Wudar / Karewa Soil",
    englishName: "High Flat Dry Land",
    districts: ["Pulwama (Pampore)", "Budgam", "Shopian", "Baramulla (Pattan)"],
    drainage: "Water drains away fast",
    description: "High flat land common in Pampore and Budgam. Rainwater sinks down fast, so the top soil stays dry and airy.",
    bestCrops: ["Saffron (Kong)", "Almond (Badam)", "Apple (Tsoonth)", "Walnut (Doon)", "Mustard"],
    avoidCrops: ["Rice (Shali)", "Lotus Stem (Nadru)"],
    whyAvoid: "Rice needs standing water, which dries up fast on high Wudar land. Nadru needs a lake.",
    climateRisk: "Dry autumns make Wudar soil too dry for Saffron flowering unless watered carefully."
  },
  {
    id: "gurti",
    localName: "Gurti Soil",
    englishName: "Low Heavy Clay Land",
    districts: ["Anantnag", "Kulgam", "Srinagar Lowlands", "Bandipora"],
    drainage: "Holds water like a bowl",
    description: "Low flat land near rivers. Sticky clay holds water on top for many days, making it the best land for Rice.",
    bestCrops: ["Rice (Shali)", "Mustard (Tilgogul)"],
    avoidCrops: ["Saffron (Kong)", "Almond (Badam)", "Cherry"],
    whyAvoid: "Standing water in winter rots Saffron bulbs and Almond/Cherry tree roots.",
    climateRisk: "Heavy sudden rain fills Gurti lowlands quickly, raising flood risk near the Jhelum."
  },
  {
    id: "bahil",
    localName: "Bahil Soil",
    englishName: "Rich Soft Loam (Best All-Round Soil)",
    districts: ["Baramulla (Sopore)", "Srinagar Outskirts", "Pulwama", "Ganderbal"],
    drainage: "Balanced (Not too wet, not too dry)",
    description: "The richest farming soil in Kashmir. Soft, full of earthworms, and great for almost every fruit and vegetable.",
    bestCrops: ["Apple (Tsoonth)", "Cherry (Gilaas)", "Walnut", "Haakh", "Mustard"],
    avoidCrops: ["Lotus Stem (Nadru)"],
    whyAvoid: "Only underwater lake plants like Nadru cannot grow on dry land.",
    climateRisk: "Warm wet spring weather increases Apple Scab fungus on trees grown in rich Bahil orchards."
  },
  {
    id: "sekot",
    localName: "Sekot Soil",
    englishName: "Light Sandy Soil Near Streams",
    districts: ["Ganderbal (Sindh)", "Anantnag (Lidder)", "Budgam", "Kupwara"],
    drainage: "Dries out very fast",
    description: "Light sandy soil near mountain streams. Warms up fast in spring, but water runs through it quickly.",
    bestCrops: ["Cherry (Gilaas)", "Walnut (Doon)", "Haakh"],
    avoidCrops: ["Rice (Shali)", "Saffron (Kong)"],
    whyAvoid: "Water runs straight through the sand, so Rice fields dry up.",
    climateRisk: "Dry summer heat dries out Sekot soil fast, stressing young fruit tree roots."
  },
  {
    id: "surzamin",
    localName: "Surzamin / Nambal Soil",
    englishName: "Wet Lake & Marsh Land",
    districts: ["Srinagar (Dal & Anchar)", "Bandipora (Wular)", "Ganderbal"],
    drainage: "Always wet or underwater",
    description: "Dark, wet, soft soil around Kashmir's lakes. Full of natural plant food and grows fresh green vegetables fast.",
    bestCrops: ["Kashmiri Haakh", "Lotus Stem (Nadru)", "Turnip", "Radish"],
    avoidCrops: ["Apple", "Almond", "Walnut", "Saffron"],
    whyAvoid: "Fruit trees and Saffron bulbs rot and die because the ground stays too wet all year.",
    climateRisk: "Lake pollution and warm stagnant water hurt Nadru and vegetable quality."
  },
  {
    id: "dandoor",
    localName: "Dandoor / Kandi Soil",
    englishName: "Stony Hill Slope Land",
    districts: ["Kupwara", "Baramulla (Uri)", "Shopian Foothills"],
    drainage: "Rainwater runs downhill fast",
    description: "Sloping hillside land around the valley. Heavy rain can wash away top soil if trees are cut.",
    bestCrops: ["Walnut (Doon)", "Almond", "Apple"],
    avoidCrops: ["Rice (Shali)", "Saffron"],
    whyAvoid: "You cannot hold standing water for Rice on a steep slope.",
    climateRisk: "Cutting hill trees + sudden heavy rain causes landslides and washes away top soil."
  }
];

const KASHMIR_DISTRICTS = [
  { name: "Srinagar", tagline: "Dal Lake & Vegetable Belt", soils: ["Surzamin (Lake Peat)", "Bahil (Loam)", "Sekot (Harwan)"], crops: ["Haakh", "Nadru (Lotus Stem)", "Cherry", "Turnip"], market: "Parimpora Mandi", climateNote: "Urban heat, Dal Lake shrinking, and low-lying flood risk in Rajbagh." },
  { name: "Pulwama", tagline: "Saffron Capital & Apple Belt", soils: ["Wudar / Karewa (Pampore)", "Gurti", "Bahil"], crops: ["Saffron (Kong)", "Apple", "Almond", "Mustard", "Rice"], market: "Pachhar Fruit Mandi", climateNote: "Dry autumns affect Pampore Saffron; hailstorms hurt apple orchards." },
  { name: "Shopian", tagline: "Apple Bowl of Kashmir", soils: ["Karewa Silt Loam", "Bahil", "Mountain Loam"], crops: ["High-Density Apple", "Delicious Apple", "Walnut", "Cherry"], market: "Aglar Fruit Mandi", climateNote: "Warmer winters reduce cold hours needed by apples; spring hail risk." },
  { name: "Baramulla", tagline: "North Kashmir Fruit Hub", soils: ["Bahil (Sopore)", "Karewa (Pattan)", "Sekot"], crops: ["Apple", "Walnut", "Cherry", "Rice", "Maize"], market: "Sopore Fruit Mandi", climateNote: "Jhelum outflow bottleneck near Baramulla slows flood drainage." },
  { name: "Anantnag", tagline: "Rice Bowl & Glacier Streams", soils: ["Gurti (Heavy Clay)", "Bahil", "Sekot (Lidder)"], crops: ["Mushkbudji Rice", "Rice (Shali)", "Apple", "Walnut"], market: "Ashajipora Market", climateNote: "Kolahoi Glacier retreat affects Lidder river water; Sangam flood point." },
  { name: "Budgam", tagline: "Almonds & Vegetable Karewas", soils: ["Wudar / Karewa", "Bahil", "Sekot"], crops: ["Almond (Badam)", "Apple", "Vegetables", "Rice"], market: "Charar-i-Sharief Mandi", climateNote: "March frost nights after warm February days damage early almond blooms." },
  { name: "Kulgam", tagline: "Rice Plains & Orchards", soils: ["Gurti (Heavy Clay)", "Bahil", "Sloped Loam"], crops: ["Rice (Shali)", "Apple", "Pear", "Mustard"], market: "Kulgam Grain & Fruit Market", climateNote: "Heavy rain in Vishaw stream causes sudden local flash floods." },
  { name: "Kupwara", tagline: "Walnut & Forest Capital", soils: ["Dandoor (Hill Slope)", "Sekot", "Bahil"], crops: ["Walnut (Kagzi)", "Maize", "Apple", "Rajma Beans"], market: "Kupwara & Handwara Markets", climateNote: "Forest tree loss on hill slopes increases landslide risk during heavy rain." },
  { name: "Ganderbal", tagline: "Cherry & Grape Belt", soils: ["Sekot (Sindh River)", "Bahil", "Surzamin"], crops: ["Cherry (Makhmali & Mishri)", "Grapes (Repora)", "Apple"], market: "Duderhama Market", climateNote: "Thajiwas glacier melt changes Sindh stream flow; rain cracks ripe cherries." },
  { name: "Bandipora", tagline: "Wular Lake & River Belt", soils: ["Surzamin / Wetland", "Gurti", "Bahil"], crops: ["Rice (Shali)", "Singhara (Water Chestnut)", "Mustard", "Apple"], market: "Sumbal & Bandipora Market", climateNote: "Wular Lake siltation reduces flood holding space and hurts Singhara crops." }
];

const BIOLOGY_MEDICAL_IMPACTS = {
  biological: [
    {
      title: "Plant Life & Crop Biology",
      detail: "Apple and almond trees need 800–1,200 cold winter hours to wake up properly. Warmer winters confuse tree hormones, causing early March flowering that gets killed by spring frost."
    },
    {
      title: "Fungus & Pest Growth",
      detail: "Warm, damp spring weather helps Apple Scab fungus and aphids multiply faster, damaging leaves and reducing photosynthesis (food making in plants)."
    },
    {
      title: "Wildlife & Forest Biology",
      detail: "Kashmir's endangered Hangul deer in Dachigam and migratory birds in Hokersar and Wular wetlands lose food and shelter when forests are cut or lakes dry up."
    },
    {
      title: "Soil Microbes & Earthworms",
      detail: "Healthy Bahil and Wudar soils depend on helpful bacteria and earthworms. Floods, drought, and excess chemical sprays kill these tiny living helpers."
    }
  ],
  medical: [
    {
      title: "Breathing & Lung Health (Asthma / Allergies)",
      detail: "Dry winter air, dust, burning dry leaves, and longer spring pollen seasons trigger asthma, coughing, and allergies in children and elderly people."
    },
    {
      title: "Water-Borne Diseases After Floods",
      detail: "When heavy floods mix sewage into drinking water (like in 2014), germs spread fast, causing diarrhea, typhoid, stomach infections, and skin rashes."
    },
    {
      title: "Heat Stress & Dehydration",
      detail: "Hotter 32°C+ summer afternoons in Kashmir and 45°C+ heatwaves in India cause heat exhaustion, dizziness, high blood pressure stress, and kidney strain for outdoor workers."
    },
    {
      title: "Mental Stress & Livelihood Worry",
      detail: "When sudden hailstorms or floods destroy a family's entire apple or saffron harvest, it causes severe financial stress and anxiety in farming families."
    }
  ]
};
