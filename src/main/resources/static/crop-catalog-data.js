/*
 * Indian crop varieties and market names for discovery and listing guidance.
 * Source references:
 * Vegetables (ICAR, NHB): https://icar.gov.in/en/landmark-varieties
 * https://www.icar.gov.in/sites/default/files/2023-05/Availability%20of%20Vegetable%20Seed%20with%20NHRDF%20in%202023-2024.pdf
 * https://nhb.gov.in/pdf/vegetable/cauliflower/cau013.pdf
 * Fruit (NHB): https://nhb.gov.in/report_files/mango/MANGO.htm
 * https://nhb.gov.in/report_files/banana/BANANA.htm
 * https://nhb.gov.in/report_files/guava/GUAVA.htm
 * https://nhb.gov.in/Horticulture%20Crops/Grape/Grape1.htm
 * https://nhb.gov.in/report_files/pomegranate/POMEGRANATE.htm
 * Grains (ICAR): https://icar.gov.in/en/crop-science/basmati-rice-varieties
 * https://icar.gov.in/en/crop-science/landmark-varieties
 * https://icar.gov.in/sites/default/files/2022-05/cs.pdf
 * Millets (ICAR, IIMR): https://www.icar.gov.in/sites/default/files/inline-files/Crop-Improvement_0.pdf
 * https://www.millets.res.in/annual_report/ar23-24.pdf
 * https://millets.res.in/ra15-16.php
 * Pulses (ICAR-IIPR): https://www.icar-iipr.org.in/varieties/
 * Spices (ICAR-IISR, Spices Board, AICRP): https://spices.res.in/itm-abi/page/spice-varieties
 * https://www.indianspices.com/node/786.html
 * https://aicrps.res.in/sites/default/files/inline-files/GC4%20Bulletin.pdf
 * Grain, pulses and oilseeds (ICAR advisories):
 * https://icar.gov.in/sites/default/files/Circulars/ICAR-En-Kharif-Agro-Advisories-for-Farmers-2025.pdf
 * https://www.icar.gov.in/sites/default/files/2022-09/Rabi-Agro-Advisory-2021-22_0.pdf
 * Leafy greens (TNAU): https://www.agritech.tnau.ac.in/horticulture/pdf/tech_bulletin/national/Checklist-of-Commercial-Varieties-of-Vegetables.pdf
 * https://agritech.tnau.ac.in/horticulture/horti_Landscaping_types%20of%20garden.html
 */

window.KhetCropCatalogGroups = [
    {
        id: "vegetables",
        label: "Vegetables",
        hindi: "सब्ज़ियाँ",
        icon: "🥕",
        crops: [
            {
                name: "Tomato", hindi: "टमाटर", icon: "🍅", aliases: ["Tamatar", "Tomatoes"],
                varieties: ["Arka Rakshak", "PKM-1", "Megha Tomato-3"]
            },
            {
                name: "Potato", hindi: "आलू", icon: "🥔", aliases: ["Aloo", "Potatoes"],
                varieties: ["Kufri Jyoti", "Kufri Pukhraj", "Kufri Chipsona-4"]
            },
            {
                name: "Onion", hindi: "प्याज़", icon: "🧅", aliases: ["Pyaz", "Pyaaz", "Onions"],
                varieties: ["Bhima Super", "Bhima Shakti", "Agrifound Dark Red"]
            },
            {
                name: "Okra", hindi: "भिंडी", icon: "🌿", aliases: ["Bhindi", "Lady's finger", "Ladyfinger"],
                varieties: ["Arka Anamika", "Pusa Bhindi-5", "Kashi Prakram"]
            },
            {
                name: "Cauliflower", hindi: "फूलगोभी", icon: "🥦", aliases: ["Gobhi", "Phool Gobhi"],
                varieties: ["Pusa Deepali", "Pant Gobhi-3", "Pusa Snowball-1"]
            }
        ]
    },
    {
        id: "fruits",
        label: "Fruits",
        hindi: "फल",
        icon: "🍎",
        crops: [
            {
                name: "Mango", hindi: "आम", icon: "🥭", aliases: ["Aam", "Mangoes"],
                varieties: ["Alphonso", "Kesar", "Dashehari", "Langra", "Amrapali"]
            },
            {
                name: "Banana", hindi: "केला", icon: "🍌", aliases: ["Kela", "Bananas"],
                varieties: ["Grand Naine", "Robusta", "Poovan"]
            },
            {
                name: "Guava", hindi: "अमरूद", icon: "🍈", aliases: ["Amrood", "Amrud"],
                varieties: ["Allahabad Safeda", "Lucknow-49 (Sardar)", "Arka Mridula"]
            },
            {
                name: "Grape", hindi: "अंगूर", icon: "🍇", aliases: ["Grapes", "Angoor", "Angur"],
                varieties: ["Thompson Seedless", "Flame Seedless", "Sonaka"]
            },
            {
                name: "Pomegranate", hindi: "अनार", icon: "🍂", aliases: ["Anar", "Pomegranates"],
                varieties: ["Ganesh", "Mridula", "Arakta"]
            }
        ]
    },
    {
        id: "grains",
        label: "Grains",
        hindi: "अनाज",
        icon: "🌾",
        crops: [
            {
                name: "Rice", hindi: "चावल", icon: "🍚", aliases: ["Chawal", "Paddy", "Dhan", "धान"],
                varieties: ["Pusa Basmati 1121", "Pusa Basmati 1509", "Pusa Basmati 1718", "Jaya"]
            },
            {
                name: "Wheat", hindi: "गेहूँ", icon: "🌾", aliases: ["Gehun", "Gehu", "गेहूं"],
                varieties: ["HD 2967", "DBW 187", "LOK 1"]
            },
            {
                name: "Maize", hindi: "मक्का", icon: "🌽", aliases: ["Makka", "Makki", "Corn"],
                varieties: ["HQPM-1", "HQPM-5", "Vivek 27"]
            },
            {
                name: "Barley", hindi: "जौ", icon: "🌾", aliases: ["Jau"],
                varieties: ["RD 2552", "BH 646", "DWRUB 52"]
            }
        ]
    },
    {
        id: "millets",
        label: "Millets",
        hindi: "श्री अन्न",
        icon: "🌿",
        crops: [
            {
                name: "Pearl millet", hindi: "बाजरा", icon: "🌾", aliases: ["Bajra", "Bajri"],
                varieties: ["HHB 216", "RHB 173", "Pusa Composite 612"]
            },
            {
                name: "Finger millet", hindi: "रागी", icon: "🌾", aliases: ["Ragi", "Mandua", "मंडुआ"],
                varieties: ["GPU 66", "GPU 67", "KMR 301"]
            },
            {
                name: "Sorghum", hindi: "ज्वार", icon: "🌾", aliases: ["Jowar", "Jwar"],
                varieties: ["M 35-1 (Maldandi)", "CSV 29R", "Phule Revati"]
            },
            {
                name: "Foxtail millet", hindi: "कंगनी", icon: "🌾", aliases: ["Kangni", "Kakun", "Kangani"],
                varieties: ["SIA 3085", "SIA 3156", "HMT 100-1"]
            }
        ]
    },
    {
        id: "pulses",
        label: "Pulses",
        hindi: "दालें",
        icon: "🫘",
        crops: [
            {
                name: "Chickpea", hindi: "चना", icon: "🫘", aliases: ["Chana", "Gram", "Garbanzo", "Kabuli chana"],
                varieties: ["Pusa Parvati (BG 3062)", "Phule Vikram", "JGK 1"]
            },
            {
                name: "Pigeon pea", hindi: "अरहर", icon: "🫘", aliases: ["Arhar", "Tur", "Toor", "तूर"],
                varieties: ["UPAS 120", "Bahar", "Asha"]
            },
            {
                name: "Mung bean", hindi: "मूँग", icon: "🌱", aliases: ["Moong", "Mungbean", "Green gram", "मूंग"],
                varieties: ["SML 668", "Samrat", "Virat"]
            },
            {
                name: "Lentil", hindi: "मसूर", icon: "🫘", aliases: ["Masoor", "Lentils"],
                varieties: ["L 4076", "DPL 62 (Sheri)", "IPL 316"]
            }
        ]
    },
    {
        id: "spices",
        label: "Spices",
        hindi: "मसाले",
        icon: "🌶️",
        crops: [
            {
                name: "Turmeric", hindi: "हल्दी", icon: "🟠", aliases: ["Haldi"],
                varieties: ["Salem", "Erode", "Lakadong", "IISR Pragati"]
            },
            {
                name: "Dry chilli", hindi: "सूखी लाल मिर्च", icon: "🌶️", aliases: ["Chili", "Chilli", "Lal mirch", "Red Chilli"],
                varieties: ["Byadgi", "Guntur Sannam", "Kashmiri"]
            },
            {
                name: "Cumin", hindi: "जीरा", icon: "🌿", aliases: ["Jeera", "Zeera", "Cumin seed"],
                varieties: ["GC-4", "RZ-19", "RZ-209"]
            },
            {
                name: "Black pepper", hindi: "काली मिर्च", icon: "⚫", aliases: ["Kali mirch", "Peppercorn"],
                varieties: ["Panniyur 1", "IISR Thevam", "Sreekara"]
            }
        ]
    },
    {
        id: "oilseeds",
        label: "Oilseeds",
        hindi: "तिलहन",
        icon: "🌻",
        crops: [
            {
                name: "Mustard", hindi: "सरसों", icon: "🌼", aliases: ["Sarson", "Rai", "Mustard seed"],
                varieties: ["Pusa Bold", "Varuna", "Giriraj (DRMRIJ-31)"]
            },
            {
                name: "Groundnut", hindi: "मूँगफली", icon: "🥜", aliases: ["Moongfali", "Mungfali", "Peanut", "मूंगफली"],
                varieties: ["JL 24", "TG 37A", "Girnar 2"]
            },
            {
                name: "Sesame", hindi: "तिल", icon: "🌱", aliases: ["Til", "Sesame seeds"],
                varieties: ["RT 351", "Krishna", "Shekhar"]
            },
            {
                name: "Soybean", hindi: "सोयाबीन", icon: "🫘", aliases: ["Soya", "Soyabean", "Soy bean"],
                varieties: ["JS 335", "JS 20-98", "NRC 127"]
            }
        ]
    },
    {
        id: "greens",
        label: "Leafy greens",
        hindi: "पत्तेदार सब्ज़ियाँ",
        icon: "🥬",
        crops: [
            {
                name: "Palak", hindi: "पालक", icon: "🥬", aliases: ["Spinach", "Leaf beet"],
                varieties: ["Pusa Bharati", "Pusa Jyoti", "Pusa Harit"]
            },
            {
                name: "Fenugreek leaves", hindi: "मेथी", icon: "🌿", aliases: ["Methi", "Fenugreek"],
                varieties: ["Pusa Early Bunching", "Pusa Kasuri", "CO 1"]
            },
            {
                name: "Amaranth leaves", hindi: "चौलाई", icon: "🍃", aliases: ["Chaulai", "Amaranth", "Amaranthus"],
                varieties: ["Pusa Lal Chaulai", "Pusa Kirti", "Pusa Kiran"]
            },
            {
                name: "Coriander leaves", hindi: "हरा धनिया", icon: "🌿", aliases: ["Dhania", "Dhaniya", "Cilantro", "Coriander"],
                varieties: ["CO 1", "CO 3", "CO (CR) 4"]
            }
        ]
    }
];
