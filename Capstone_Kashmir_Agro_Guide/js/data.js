/**
 * KashAgri - Simple Kashmir Farming Data
 * Plain English + Local Kashmiri Names (Easy to read and easy to explain)
 */

const KASHMIR_SOILS = [
  {
    id: "karewa",
    localName: "Wudar / Karewa Soil",
    englishName: "High Flat Dry Land",
    districts: ["Pulwama (Pampore)", "Budgam", "Shopian", "Baramulla (Pattan)"],
    elevation: "High flat land",
    drainage: "Water drains away fast",
    description: "High flat land common in Pampore and Budgam. Rainwater sinks down fast, so the top soil stays dry and airy.",
    idealCrops: ["saffron", "almond", "apple", "walnut", "mustard"],
    worstCrops: ["paddy", "nadru"],
    reasonsToAvoidWorst: "Rice (Shali) needs standing water, which dries up fast here. Water plants like Nadru need a lake.",
    soilCareTip: "Mix in old cow or sheep dung before planting so the dry soil holds enough moisture."
  },
  {
    id: "gurti",
    localName: "Gurti Soil",
    englishName: "Low Heavy Clay Land",
    districts: ["Anantnag", "Kulgam", "Srinagar Lowlands", "Bandipora"],
    elevation: "Low flat valley land",
    drainage: "Holds water like a bowl",
    description: "Low-lying flat land near rivers. The sticky clay holds water on top for many days, making it the best land for rice.",
    idealCrops: ["paddy", "mustard"],
    worstCrops: ["saffron", "almond", "cherry"],
    reasonsToAvoidWorst: "Do NOT plant Saffron or Almonds here. Standing water rots Saffron bulbs and tree roots in winter.",
    soilCareTip: "Dig small water drains around the field edge if you plant winter crops."
  },
  {
    id: "bahil",
    localName: "Bahil Soil",
    englishName: "Rich Soft Loam (Best All-Round Soil)",
    districts: ["Baramulla (Sopore)", "Srinagar Outskirts", "Pulwama", "Ganderbal"],
    elevation: "Mid-level plains",
    drainage: "Balanced (Not too wet, not too dry)",
    description: "The best farming soil in Kashmir. It is soft, rich, and drains extra water while keeping roots moist. Almost every crop grows well here.",
    idealCrops: ["apple", "cherry", "mustard", "haakh", "walnut"],
    worstCrops: ["nadru"],
    reasonsToAvoidWorst: "Only water plants like Lotus Stem (Nadru) cannot grow here because they need a lake.",
    soilCareTip: "Add cow dung or compost once a year to keep the soil soft and rich."
  },
  {
    id: "sekot",
    localName: "Sekot Soil",
    englishName: "Light Sandy Soil Near Streams",
    districts: ["Ganderbal", "Anantnag (Lidder)", "Budgam", "Kupwara"],
    elevation: "Near mountain streams",
    drainage: "Dries out very fast",
    description: "Light sandy soil near streams. It warms up fast in spring so seeds grow early, but water runs through it quickly.",
    idealCrops: ["cherry", "walnut", "haakh"],
    worstCrops: ["paddy", "saffron"],
    reasonsToAvoidWorst: "Water runs straight through the sand, so Rice fields dry up. Saffron also does not grow well in coarse sand.",
    soilCareTip: "Add plenty of cow dung and dry grass around trees to keep the soil moist in summer."
  },
  {
    id: "surzamin",
    localName: "Surzamin / Nambal Soil",
    englishName: "Wet Lake & Marsh Land",
    districts: ["Srinagar (Dal & Anchar)", "Bandipora (Wular)", "Ganderbal"],
    elevation: "Lake level",
    drainage: "Always wet or underwater",
    description: "Dark, wet, soft soil around Kashmir's lakes. It is full of natural plant food and grows green vegetables very fast.",
    idealCrops: ["haakh", "nadru"],
    worstCrops: ["apple", "almond", "walnut", "saffron"],
    reasonsToAvoidWorst: "Fruit trees and Saffron bulbs will rot and die because the ground stays too wet.",
    soilCareTip: "Make raised soil beds (1.5 feet high) above the water level for leafy vegetables."
  },
  {
    id: "dandoor",
    localName: "Dandoor / Kandi Soil",
    englishName: "Stony Hill Slope Land",
    districts: ["Kupwara", "Baramulla (Uri)", "Shopian Foothills"],
    elevation: "Hill slopes",
    drainage: "Rainwater runs downhill fast",
    description: "Sloping hillside land around the valley. Heavy rain can wash away top soil if there are no trees or flat steps.",
    idealCrops: ["walnut", "almond", "apple"],
    worstCrops: ["paddy", "saffron", "nadru"],
    reasonsToAvoidWorst: "You cannot hold standing water for Rice on a slope, and rocky ground is too shallow for Saffron.",
    soilCareTip: "Make flat step-terraces on the slope and plant Walnut trees to hold the soil."
  }
];

const KASHMIR_CROPS = [
  {
    id: "apple",
    name: "Kashmir Apple (Tsoonth)",
    category: "Fruit",
    icon: "fa-apple-whole",
    image: "images/crop-apple.jpg",
    localNames: "Delicious, Maharaji, Kulu, Gala",
    season: "Flowers in Spring (Sonth), Picked in Autumn (Harud)",
    idealSoil: "Bahil (Rich Loam) or Wudar (High Flat Land)",
    unsuitableSoil: "Wet marsh land or heavy wet clay",
    chillHoursNeeded: "Needs long cold winter (800 - 1,200 cold hours)",
    plantingTime: "Dec to March (When trees have no leaves)",
    harvestTime: "Late Aug to Oct",
    seedRateOrSpacing: "Normal trees: 20x20 ft | Small trees: 9x3 ft",
    fertilizerPerTree: "1 big tree: 700g Urea, 1 kg DAP, 750g Potash + 40 kg old cow dung in winter",
    majorThreats: ["Black Leaf Spots (Scab)", "Bark Crust (Scale)", "White Cotton Bugs"],
    keyTips: "Spray winter tree oil before buds open in early spring to kill hidden bug eggs.",
    economics: "Kashmir's biggest income crop, famous in Shopian, Baramulla, and Pulwama."
  },
  {
    id: "saffron",
    name: "Kashmiri Saffron (Kong)",
    category: "Cash Crop",
    icon: "fa-spa",
    image: "images/crop-saffron.jpg",
    localNames: "Kong / Zafran (Pampore)",
    season: "Planted in Aug-Sept; Flowers in late Oct - Nov",
    idealSoil: "Only Wudar / Karewa (High dry flat land)",
    unsuitableSoil: "Low wet clay (Gurti) or marsh land",
    chillHoursNeeded: "Cool winters and sunny autumn mornings",
    plantingTime: "Aug 15 to Sept 15 (Bulbs)",
    harvestTime: "Late Oct to Mid Nov (Pick flowers at sunrise)",
    seedRateOrSpacing: "Plant healthy bulbs in raised beds with side drains",
    fertilizerPerTree: "Per Kanal: 4.5 kg Urea, 8 kg DAP, 5 kg Potash + compost",
    majorThreats: ["Bulb Rot in wet soil", "Field Rats"],
    keyTips: "Wash saffron bulbs in anti-fungus water before planting so they do not rot underground.",
    economics: "World-famous spice from Pampore that sells at very high prices."
  },
  {
    id: "walnut",
    name: "Kashmir Walnut (Doon)",
    category: "Cash Crop",
    icon: "fa-seedling",
    image: "images/crop-walnut.jpg",
    localNames: "Kagzi (Thin shell), Burzul, Wonth",
    season: "New leaves in Spring; Picked in Sept - Oct",
    idealSoil: "Deep Bahil, Sekot, or Dandoor hill slopes",
    unsuitableSoil: "Shallow rocks or standing water",
    chillHoursNeeded: "Needs cold winter (700 - 1,000 cold hours)",
    plantingTime: "Jan to March",
    harvestTime: "Sept to Oct",
    seedRateOrSpacing: "Normal trees: 30x30 ft | Grafted trees: 20x20 ft",
    fertilizerPerTree: "1 big tree: 1.5 kg Urea, 1.2 kg DAP, 1 kg Potash",
    majorThreats: ["Leaf & Husk Spots", "Bark Rot", "Wood Borers"],
    keyTips: "Wash and dry walnuts in the shade after removing the green outer cover so nuts stay bright.",
    economics: "Kupwara, Shopian, and Anantnag supply most of India's walnuts."
  },
  {
    id: "almond",
    name: "Kashmir Almond (Badam)",
    category: "Cash Crop",
    icon: "fa-tree",
    image: "images/crop-almond.jpg",
    localNames: "Makhdoom, Parbat, Waris",
    season: "First tree to bloom in Kashmir (Early March)",
    idealSoil: "High Wudar slopes where water drains fast",
    unsuitableSoil: "Low valley hollows where frost settles",
    chillHoursNeeded: "Needs moderate winter cold (400 - 600 cold hours)",
    plantingTime: "Dec to Feb",
    harvestTime: "Mid Aug to Mid Sept",
    seedRateOrSpacing: "18x18 ft to 20x20 ft",
    fertilizerPerTree: "1 big tree: 500g Urea, 600g DAP, 500g Potash + 25 kg cow dung",
    majorThreats: ["March Frost (kills flowers)", "Leaf Holes", "Gum oozing"],
    keyTips: "Never plant almonds in low frost pockets; one freezing night in March can kill all flowers.",
    economics: "Pulwama and Budgam Karewas are famous for sweet Kashmiri almonds."
  },
  {
    id: "paddy",
    name: "Kashmir Rice / Paddy (Shali)",
    category: "Grain & Oil",
    icon: "fa-bowl-rice",
    image: "images/crop-paddy.jpg",
    localNames: "K-332, Jhelum, Mushkbudji",
    season: "Nursery in May, Planted in June, Cut in Sept-Oct",
    idealSoil: "Gurti (Low heavy clay that holds water)",
    unsuitableSoil: "High dry Wudar land or sandy Sekot soil",
    chillHoursNeeded: "Grows in warm summer using snow-melt water",
    plantingTime: "Seeds in May; Move plants to field in June",
    harvestTime: "Mid Sept to Oct",
    seedRateOrSpacing: "2.5 - 3 kg seeds per Kanal",
    fertilizerPerTree: "Per Kanal: 5.5 kg Urea, 3.5 kg DAP, 2 kg Potash",
    majorThreats: ["Burnt Leaf Disease (Blast)", "Stem Rot"],
    keyTips: "Do not put too much Urea on fragrant Mushkbudji rice, or plants get weak and catch leaf disease.",
    economics: "Kashmir's main daily food grain, especially in Anantnag and Kulgam."
  },
  {
    id: "mustard",
    name: "Kashmir Mustard (Tilgogul)",
    category: "Grain & Oil",
    icon: "fa-sun",
    image: "images/crop-mustard.jpg",
    localNames: "Tilgogul / Sarson",
    season: "Sown in Autumn, Yellow flowers in Spring, Cut in May",
    idealSoil: "Gurti and Bahil fields right after rice harvest",
    unsuitableSoil: "Fields flooded during spring snowmelt",
    chillHoursNeeded: "Survives under winter snow easily",
    plantingTime: "Late Sept to Mid Oct",
    harvestTime: "Late April to Early May",
    seedRateOrSpacing: "500g - 600g seeds per Kanal",
    fertilizerPerTree: "Per Kanal: 3 kg Urea, 3 kg DAP, 1.5 kg Potash + 1 kg Sulfur",
    majorThreats: ["Green Aphids in spring", "White Rust"],
    keyTips: "Adding 1 kg Sulfur per Kanal helps mustard seeds give much more cooking oil.",
    economics: "Gives pure Kashmiri mustard oil and turns the valley bright yellow every April."
  },
  {
    id: "cherry",
    name: "Kashmir Cherry (Gilaas)",
    category: "Fruit",
    icon: "fa-lemon",
    image: "images/crop-cherry.jpg",
    localNames: "Makhmali, Mishri, Double",
    season: "Flowers in April; First fresh fruit ready in May - June",
    idealSoil: "Sekot (Light sandy loam) and sloped Bahil land",
    unsuitableSoil: "Heavy wet Gurti clay",
    chillHoursNeeded: "Needs long cold winter (1,000 - 1,400 cold hours)",
    plantingTime: "Dec to Feb",
    harvestTime: "Mid May to Late June",
    seedRateOrSpacing: "18x18 ft spacing",
    fertilizerPerTree: "1 big tree: 600g Urea, 500g DAP, 500g Potash",
    majorThreats: ["Fruit Cracking from rain", "Birds", "Fruit Rot"],
    keyTips: "Mishri cherries stay firm longer and are best for sending to outside markets.",
    economics: "Kashmir grows most of the cherries sold in India."
  },
  {
    id: "haakh",
    name: "Kashmiri Greens (Haakh)",
    category: "Vegetable",
    icon: "fa-leaf",
    image: "images/crop-haakh.jpg",
    localNames: "Wanz Haakh, Khanyari Haakh",
    season: "Spring to Autumn (and winter under cover)",
    idealSoil: "Surzamin, Bahil, and rich home garden soil",
    unsuitableSoil: "Dry rocky land without water",
    chillHoursNeeded: "Loves cool weather; tastes sweeter after light frost",
    plantingTime: "March to Sept",
    harvestTime: "Pick outer leaves regularly as it grows",
    seedRateOrSpacing: "200g seeds per Kanal",
    fertilizerPerTree: "Per Kanal: 3 kg Urea, 2 kg DAP + plenty of cow dung",
    majorThreats: ["Green Caterpillars", "Aphids in dry summer"],
    keyTips: "Keep the soil damp at all times. Dry soil makes Haakh leaves tough and bitter.",
    economics: "Eaten daily in almost every Kashmiri home."
  },
  {
    id: "nadru",
    name: "Kashmir Lotus Stem (Nadru)",
    category: "Vegetable",
    icon: "fa-water",
    image: "images/crop-nadru.jpg",
    localNames: "Nadru (Dal & Anchar Lake)",
    season: "Grows underwater in summer; dug out in Autumn & Winter",
    idealSoil: "Underwater soft lake mud",
    unsuitableSoil: "All dry land",
    chillHoursNeeded: "Survives under frozen lake water in winter",
    plantingTime: "March to April in shallow lakes",
    harvestTime: "Nov to March (Dug from boats)",
    seedRateOrSpacing: "Root pieces planted 1-2 meters apart in lake mud",
    fertilizerPerTree: "No fertilizer needed; grows on natural lake mud",
    majorThreats: ["Lake weeds", "Dirty water"],
    keyTips: "Clean lake water gives bright white, crunchy Nadru that sells at top prices.",
    economics: "High demand during winter and festivals across Kashmir."
  }
];

const KASHMIR_DISEASES = [
  {
    id: "apple_scab",
    crop: "Apple (Tsoonth)",
    cropId: "apple",
    name: "Apple Scab (Black Spots)",
    kashmiriName: "Khann / Daag",
    dangerLevel: "High Risk",
    seasonActive: "April to July (Rainy weeks)",
    symptoms: [
      "Dark green or black spots on young spring leaves.",
      "Rough brown cracked scabs on the apple skin.",
      "Baby apples twist out of shape and fall off early."
    ],
    favorableConditions: "Long spring rains with mild weather.",
    organicControl: [
      "Rake and bury or compost all fallen leaves in November so the fungus dies.",
      "Trim crowded inner branches so sun and wind dry leaves quickly."
    ],
    chemicalControl: [
      "Spring (Green Tip): Spray Apple Scab medicine (Captan or Mancozeb, 200-300g per 100L water).",
      "Before Flowers Open (Pink Bud): Spray protective fungus medicine.",
      "After Petals Fall: Repeat protective spray every 15 days during rain."
    ]
  },
  {
    id: "san_jose_scale",
    crop: "Apple, Pear, Plum",
    cropId: "apple",
    name: "San Jose Scale (Bark Crust)",
    kashmiriName: "Khor / Chilka Keeda",
    dangerLevel: "High Risk",
    seasonActive: "Hides on bark in winter; active in summer",
    symptoms: [
      "Twigs and trunks look covered in tiny grey ash-like dots.",
      "Bark becomes rough and small branches dry up.",
      "Bright red rings appear around tiny spots on ripe apples."
    ],
    favorableConditions: "Warm dry summers when winter oil spray was skipped.",
    organicControl: [
      "Scrub thick grey crusts off tree trunks in winter with a stiff brush.",
      "Protect helpful ladybird beetles that eat young scale bugs."
    ],
    chemicalControl: [
      "Late Winter (Before buds open): Spray Tree Spray Oil (2 Litres in 100L water).",
      "Cover the whole trunk and branches until dripping."
    ]
  },
  {
    id: "woolly_aphid",
    crop: "Apple",
    cropId: "apple",
    name: "Woolly Aphid (White Cotton Bugs)",
    kashmiriName: "Sufaid Phumph",
    dangerLevel: "Medium Risk",
    seasonActive: "May to October",
    symptoms: [
      "White cotton-like patches stick to cuts and young twigs.",
      "Pressing the white patch leaves a sticky red stain on fingers.",
      "Branches and roots grow hard, swollen knots."
    ],
    favorableConditions: "Shaded, unpruned trees in mild summer weather.",
    organicControl: [
      "Wrap sticky bands around trunks in spring so bugs cannot climb up from the roots."
    ],
    chemicalControl: [
      "Spray bug medicine directly onto the white cotton patches with good pressure."
    ]
  },
  {
    id: "saffron_corm_rot",
    crop: "Saffron (Kong)",
    cropId: "saffron",
    name: "Saffron Bulb Rot",
    kashmiriName: "Kong Gomun",
    dangerLevel: "High Risk",
    seasonActive: "Winter & spring in wet soil",
    symptoms: [
      "Bulbs underground get dark brown soft rotting patches.",
      "Green shoots turn yellow early, dry up, and do not flower.",
      "Bulbs turn soft and mushy with a bad smell."
    ],
    favorableConditions: "Standing water in the field or heavy clay soil.",
    organicControl: [
      "Do not plant Saffron on the same plot for more than 4-5 years in a row.",
      "Keep raised beds with side drains so snowmelt flows away fast."
    ],
    chemicalControl: [
      "Before Planting (Aug-Sept): Dip bulbs for 15 minutes in anti-fungus water before putting them in soil."
    ]
  },
  {
    id: "paddy_blast",
    crop: "Rice / Paddy (Shali)",
    cropId: "paddy",
    name: "Rice Blast (Burnt Leaves)",
    kashmiriName: "Shali Teer",
    dangerLevel: "High Risk",
    seasonActive: "July to August",
    symptoms: [
      "Eye-shaped grey spots with brown edges on rice leaves.",
      "Leaves dry up and look burnt.",
      "The stem below the grain turns black and snaps, leaving empty white grains."
    ],
    favorableConditions: "Using too much Urea fertilizer and cloudy damp weather.",
    organicControl: [
      "Do not overuse Urea; balance it with Potash.",
      "Keep fresh water moving gently instead of letting cold water sit still."
    ],
    chemicalControl: [
      "Spray Rice Blast medicine as soon as eye-shaped spots appear on leaves."
    ]
  },
  {
    id: "walnut_anthracnose",
    crop: "Walnut (Doon)",
    cropId: "walnut",
    name: "Walnut Leaf & Husk Spot",
    kashmiriName: "Doon Daag",
    dangerLevel: "Medium Risk",
    seasonActive: "May to August",
    symptoms: [
      "Dark brown spots with yellow rings on walnut leaves.",
      "Black sunken spots on the green outer shell of young walnuts.",
      "Leaves fall early and nuts inside turn black and shriveled."
    ],
    favorableConditions: "Frequent spring rain in dense walnut trees.",
    organicControl: [
      "Rake and bury fallen diseased leaves in autumn.",
      "Trim dead inner branches so air passes through."
    ],
    chemicalControl: [
      "Spray copper-based fungus medicine when new leaves open in spring."
    ]
  }
];

const APPLE_SPRAY_SCHEDULE = [
  {
    stage: "1. Before Buds Open",
    approxDate: "Late Feb to Mid March",
    kashmiriTime: "Late Winter / Early Sonth",
    targetProblems: "Bark Scale, Red Mite eggs",
    recommendedSpray: "Tree Spray Oil (2 Litres per 100L water)",
    safetyRule: "Do not spray if freezing frost is expected the same night."
  },
  {
    stage: "2. Green Tip",
    approxDate: "Late March to Early April",
    kashmiriTime: "Sonth (3-5mm green leaf tip)",
    targetProblems: "First Apple Scab (Black Spots)",
    recommendedSpray: "Scab Fungus Spray (Captan 200g or Mancozeb 300g per 100L water)",
    safetyRule: "Best sprayed right before spring rain."
  },
  {
    stage: "3. Pink Bud",
    approxDate: "Mid April",
    kashmiriTime: "Sonth (Buds show pink color)",
    targetProblems: "Apple Scab, White Leaf Powder",
    recommendedSpray: "Protective Fungus Spray (per 100L water)",
    safetyRule: "NEVER spray bug-killers now — it kills honeybees!"
  },
  {
    stage: "4. Petal Fall",
    approxDate: "Late April to Early May",
    kashmiriTime: "Bahar (After white petals drop)",
    targetProblems: "Apple Scab, Aphids, Leaf Worms",
    recommendedSpray: "Scab Fungus Spray (Mancozeb 300g per 100L water)",
    safetyRule: "Wait until 80% of white petals have fallen so bees are safe."
  },
  {
    stage: "5. Pea-Size Fruit",
    approxDate: "Mid May to Early June",
    kashmiriTime: "Retkol / Summer",
    targetProblems: "Apple Scab, Fruit Spots",
    recommendedSpray: "Protective Fruit Spray (Captan or Ziram 200g per 100L water)",
    safetyRule: "Spray both top and underside of leaves evenly."
  },
  {
    stage: "6. Summer Cover",
    approxDate: "Late June to Mid July",
    kashmiriTime: "Wahrat (Warm humid weeks)",
    targetProblems: "Leaf Blotch, Red Mites",
    recommendedSpray: "Summer Leaf Spray + Mite spray if leaves look dusty/bronze",
    safetyRule: "Check underside of leaves for tiny red mites first."
  },
  {
    stage: "7. Before Picking",
    approxDate: "Mid Aug to Early Sept",
    kashmiriTime: "Harud (3 weeks before harvest)",
    targetProblems: "Storage rot, late skin spots",
    recommendedSpray: "Light Protective Spray (Ziram or Captan 200g per 100L water)",
    safetyRule: "Stop all sprays at least 21 days before picking apples."
  }
];

const KASHMIR_DISTRICTS = [
  {
    name: "Pulwama",
    titleTag: "Saffron & Apple Belt",
    primarySoils: ["Wudar / Karewa (Pampore)", "Gurti (River plains)", "Bahil"],
    keyCrops: ["Kashmiri Saffron (Kong)", "Apple", "Almond", "Mustard", "Rice (Shali)"],
    majorMandi: "Pachhar Fruit Mandi, Pulwama",
    distinctFact: "Pampore's high dry Wudar land grows most of Kashmir's world-famous Saffron."
  },
  {
    name: "Shopian",
    titleTag: "The Apple Bowl of Kashmir",
    primarySoils: ["Karewa Soil", "Rich Mountain Loam", "Bahil"],
    keyCrops: ["High-Density Apple", "Delicious Apple", "Walnut", "Cherry", "Pear"],
    majorMandi: "Aglar Fruit Mandi, Shopian",
    distinctFact: "Famous for top-quality apples and modern cold storage centers."
  },
  {
    name: "Baramulla",
    titleTag: "North Kashmir Fruit Hub",
    primarySoils: ["Bahil (Sopore / Rafiabad)", "Karewa (Pattan)", "Sekot"],
    keyCrops: ["Apple (Delicious)", "Walnut", "Cherry", "Rice", "Maize"],
    majorMandi: "Sopore Fruit Mandi (One of Asia's largest)",
    distinctFact: "Sopore Mandi sends thousands of trucks of apples across India every autumn."
  },
  {
    name: "Anantnag",
    titleTag: "Rice Bowl & Mushkbudji Belt",
    primarySoils: ["Gurti (Heavy Valley Clay)", "Bahil", "Sekot (Lidder)"],
    keyCrops: ["Mushkbudji Fragrant Rice", "Rice (Shali)", "Apple", "Walnut", "Vegetables"],
    majorMandi: "Ashajipora Fruit Market, Anantnag",
    distinctFact: "Famous for sweet smelling Mushkbudji rice grown in Sagam and Kokernag."
  },
  {
    name: "Budgam",
    titleTag: "Almonds & Vegetable Karewas",
    primarySoils: ["Wudar / Karewa (Chadoora, Beerwah)", "Bahil", "Sekot"],
    keyCrops: ["Almond (Badam)", "Apple", "Fresh Vegetables", "Rice", "Saffron"],
    majorMandi: "Charar-i-Sharief & Budgam Mandi",
    distinctFact: "Known for traditional Kashmiri almonds and early spring vegetables."
  },
  {
    name: "Srinagar",
    titleTag: "Dal Lake & Fresh Vegetable Belt",
    primarySoils: ["Surzamin / Nambal (Lake Soil)", "Bahil", "Sekot (Harwan)"],
    keyCrops: ["Kashmiri Haakh", "Nadru (Lotus Stem)", "Cherry (Harwan)", "Turnip", "Radish"],
    majorMandi: "Parimpora Fruit & Vegetable Mandi, Srinagar",
    distinctFact: "Dal Lake's floating gardens supply fresh greens to Srinagar all year."
  },
  {
    name: "Ganderbal",
    titleTag: "Cherry & Grape Belt",
    primarySoils: ["Sekot (Sandy loam)", "Bahil", "Surzamin"],
    keyCrops: ["Cherry (Makhmali & Mishri)", "Grapes (Repora)", "Apple", "Rice"],
    majorMandi: "Duderhama Market, Ganderbal",
    distinctFact: "Repora village grows sweet late-season grapes famous across Kashmir."
  },
  {
    name: "Kulgam",
    titleTag: "Rice Plains & Orchards",
    primarySoils: ["Gurti (Heavy Clay)", "Bahil Loam", "Sloped Loam"],
    keyCrops: ["Rice (Shali)", "Apple", "Pear", "Mustard", "Pulses"],
    majorMandi: "Kulgam Fruit & Grain Market",
    distinctFact: "Called the 'Rice Basket' for its fertile river-fed fields."
  },
  {
    name: "Kupwara",
    titleTag: "Walnut Capital",
    primarySoils: ["Dandoor (Hill Slope)", "Sekot", "Bahil"],
    keyCrops: ["Walnut (Kagzi & Burzul)", "Maize", "Apple", "Rajma Beans"],
    majorMandi: "Kupwara & Handwara Markets",
    distinctFact: "Top producer of thin-shell Kashmiri walnuts exported worldwide."
  },
  {
    name: "Bandipora",
    titleTag: "Wular Lake & River Belt",
    primarySoils: ["Surzamin / Wetland", "Gurti", "Bahil"],
    keyCrops: ["Rice (Shali)", "Water Chestnuts (Singhara)", "Mustard", "Apple"],
    majorMandi: "Sumbal & Bandipora Market",
    distinctFact: "Wular lake produces huge amounts of Water Chestnuts (Singhara)."
  }
];
