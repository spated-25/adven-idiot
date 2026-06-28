// ===== 7 CONTINENTS =====
export const CONTINENTS = [
  { id: "verdania", name: "Verdania", biome: "tropical_rainforest", color: 0x1b5e20, groundColor: 0x2e7d32, x: 0, z: 0, radius: 90, climate: "Tropical - Hot & Humid, Heavy Rainfall", desc: "Dense tropical rainforests with ancient trees, waterfalls, and hidden caves" },
  { id: "frostheim", name: "Frostheim", biome: "arctic_tundra", color: 0xb0bec5, groundColor: 0xcfd8dc, x: 250, z: 0, radius: 80, climate: "Arctic - Freezing, Snowstorms", desc: "Frozen tundra with ice caves, glaciers, and snow-covered peaks" },
  { id: "sahael", name: "Sahael", biome: "desert", color: 0xf9a825, groundColor: 0xfbc02d, x: -250, z: 0, radius: 85, climate: "Arid - Scorching Days, Cold Nights", desc: "Vast desert with sandstone canyons, oases, and ancient ruins" },
  { id: "oceanis", name: "Oceanis", biome: "ocean_islands", color: 0x0277bd, groundColor: 0x0288d1, x: 0, z: 250, radius: 95, climate: "Maritime - Warm & Breezy", desc: "200+ islands scattered across crystal-clear waters, coral reefs" },
  { id: "stonecrest", name: "Stonecrest", biome: "mountains", color: 0x546e7a, groundColor: 0x607d8b, x: 0, z: -250, radius: 85, climate: "Alpine - Cold, Thin Air, Sudden Storms", desc: "Towering mountain ranges with deep valleys, tunnels, and rivers" },
  { id: "willowmere", name: "Willowmere", biome: "temperate_forest", color: 0x33691e, groundColor: 0x558b2f, x: 200, z: 200, radius: 80, climate: "Temperate - Mild Seasons, Autumn Colors", desc: "Rolling hills, deciduous forests, meadows, and gentle rivers" },
  { id: "embermoor", name: "Embermoor", biome: "volcanic", color: 0x3e2723, groundColor: 0x4e342e, x: -200, z: -200, radius: 75, climate: "Volcanic - Extreme Heat near Vents, Ashy Air", desc: "Active volcanoes, lava rivers, obsidian caves, and hot springs" }
];

// ===== ANIMAL SPECIES DATABASE =====
const SPECIES_TEMPLATES = {
  predator: [
    "Lion", "Tiger", "Wolf", "Jaguar", "Leopard", "Cheetah", "Panther", "Puma", "Lynx", "Hyena",
    "Bear", "Polar Bear", "Wolverine", "Badger", "Fox", "Coyote", "Dingo", "Wild Dog", "Jackal", "Mongoose",
    "Eagle", "Hawk", "Falcon", "Owl", "Vulture", "Osprey", "Kite", "Harrier", "Buzzard", "Condor",
    "Shark", "Orca", "Barracuda", "Pike", "Piranha", "Moray Eel", "Swordfish", "Marlin", "Grouper", "Snapper"
  ],
  reptile: [
    "Cobra", "Python", "Viper", "Anaconda", "Mamba", "Rattlesnake", "Boa", "Adder", "Asp", "Copperhead",
    "Crocodile", "Alligator", "Komodo Dragon", "Monitor Lizard", "Iguana", "Gecko", "Chameleon", "Skink", "Tuatara", "Basilisk",
    "Sea Turtle", "Tortoise", "Box Turtle", "Snapping Turtle", "Softshell Turtle", "Leatherback", "Hawksbill", "Painted Turtle", "Slider", "Terrapin"
  ],
  insect: [
    "Butterfly", "Moth", "Beetle", "Ant", "Bee", "Wasp", "Dragonfly", "Damselfly", "Grasshopper", "Cricket",
    "Mantis", "Cicada", "Firefly", "Ladybug", "Scarab", "Weevil", "Centipede", "Millipede", "Scorpion", "Spider",
    "Caterpillar", "Silkworm", "Flea", "Tick", "Aphid", "Termite", "Earwig", "Silverfish", "Stinkbug", "Hornet"
  ],
  fish: [
    "Salmon", "Trout", "Bass", "Catfish", "Carp", "Tuna", "Cod", "Herring", "Sardine", "Anchovy",
    "Clownfish", "Angelfish", "Surgeonfish", "Pufferfish", "Seahorse", "Manta Ray", "Stingray", "Jellyfish", "Starfish", "Octopus",
    "Dolphin", "Whale", "Seal", "Walrus", "Manatee", "Narwhal", "Beluga", "Dugong", "Otter", "Penguin"
  ],
  bird: [
    "Parrot", "Toucan", "Flamingo", "Pelican", "Heron", "Crane", "Stork", "Ibis", "Spoonbill", "Egret",
    "Peacock", "Pheasant", "Quail", "Grouse", "Turkey", "Robin", "Sparrow", "Finch", "Wren", "Thrush",
    "Woodpecker", "Kingfisher", "Hummingbird", "Swallow", "Martin", "Starling", "Magpie", "Crow", "Raven", "Jay"
  ],
  herbivore: [
    "Elephant", "Giraffe", "Zebra", "Hippo", "Rhino", "Buffalo", "Bison", "Moose", "Elk", "Deer",
    "Gorilla", "Orangutan", "Chimpanzee", "Lemur", "Sloth", "Koala", "Panda", "Kangaroo", "Wallaby", "Wombat",
    "Rabbit", "Hare", "Guinea Pig", "Capybara", "Tapir", "Antelope", "Gazelle", "Impala", "Wildebeest", "Okapi"
  ]
};

// Generate 10000+ species with variants
const PREFIXES = ["Greater", "Lesser", "Golden", "Silver", "Crimson", "Azure", "Shadow", "Storm", "Fire", "Ice", "Thunder", "Mystic", "Ancient", "Giant", "Dwarf", "Spotted", "Striped", "Horned", "Winged", "Crystal"];
const SUFFIXES = ["of the Mountains", "of the Deep", "of the Plains", "of the Forest", "of the Desert", "of the Tundra", "of the Islands", "of the Caves", "of the Rivers", "of the Volcanoes"];
const RARITIES = ["common", "common", "common", "common", "uncommon", "uncommon", "uncommon", "rare", "rare", "legendary"];

export function generateSpeciesForContinent(continentId) {
  const species = [];
  const categories = Object.keys(SPECIES_TEMPLATES);
  const seed = continentId.split("").reduce((a, c) => a + c.charCodeAt(0), 0);

  categories.forEach((cat, ci) => {
    const templates = SPECIES_TEMPLATES[cat];
    templates.forEach((base, ti) => {
      // Generate multiple variants per base species
      const variantCount = 3 + ((seed + ti) % 5);
      for (let v = 0; v < variantCount; v++) {
        const prefixIdx = (seed + ti * 7 + v * 13 + ci * 3) % PREFIXES.length;
        const suffixIdx = (seed + ti * 11 + v * 17 + ci * 5) % SUFFIXES.length;
        const usePrefix = v > 0;
        const useSuffix = v > 1;
        const name = `${usePrefix ? PREFIXES[prefixIdx] + " " : ""}${base}${useSuffix ? " " + SUFFIXES[suffixIdx] : ""}`;
        const rarityIdx = (seed + ti + v * 3) % RARITIES.length;
        species.push({
          id: `${continentId}_${cat}_${ti}_${v}`,
          name,
          category: cat,
          continent: continentId,
          rarity: RARITIES[rarityIdx],
          modelType: base.toLowerCase().replace(/\s+/g, "_"),
          size: 0.5 + ((seed + ti + v) % 10) * 0.15,
          color: getAnimalColor(cat, seed + ti + v)
        });
      }
    });
  });
  return species;
}

function getAnimalColor(category, seed) {
  const palettes = {
    predator: [0xc0a060, 0x8b6914, 0x555555, 0x2d2d2d, 0xd4a574, 0xffa040],
    reptile: [0x2e7d32, 0x4caf50, 0x8bc34a, 0x5d4037, 0x607d8b, 0xcddc39],
    insect: [0xff9800, 0x4caf50, 0x2196f3, 0x9c27b0, 0xf44336, 0xffeb3b],
    fish: [0x2196f3, 0x00bcd4, 0xff9800, 0xf44336, 0x4caf50, 0xe91e63],
    bird: [0xf44336, 0x2196f3, 0x4caf50, 0xff9800, 0x9c27b0, 0xffeb3b],
    herbivore: [0x8d6e63, 0x9e9e9e, 0x795548, 0xbcaaa4, 0x5d4037, 0xd7ccc8]
  };
  const p = palettes[category] || palettes.herbivore;
  return p[seed % p.length];
}

// Animal model shapes for 3D rendering
export const ANIMAL_SHAPES = {
  predator: "quadruped",
  reptile: "low_body",
  insect: "tiny",
  fish: "streamlined",
  bird: "winged",
  herbivore: "quadruped_large"
};

// Terrain feature types
export const TERRAIN_FEATURES = {
  cave: { name: "Cave", color: 0x3e2723 },
  tunnel: { name: "Tunnel", color: 0x4e342e },
  mountain: { name: "Mountain", color: 0x78909c },
  valley: { name: "Valley", color: 0x43a047 },
  waterfall: { name: "Waterfall", color: 0x29b6f6 },
  river: { name: "River", color: 0x0288d1 },
  volcano: { name: "Volcano", color: 0xd84315 },
  glacier: { name: "Glacier", color: 0xb3e5fc },
  oasis: { name: "Oasis", color: 0x00897b },
  reef: { name: "Reef", color: 0xef6c00 }
};

export const CONTINENT_FEATURES = {
  verdania: ["cave", "waterfall", "river", "valley", "tunnel"],
  frostheim: ["glacier", "cave", "mountain", "tunnel", "valley"],
  sahael: ["oasis", "cave", "tunnel", "valley", "mountain"],
  oceanis: ["reef", "cave", "waterfall", "river", "valley"],
  stonecrest: ["mountain", "valley", "tunnel", "cave", "river", "waterfall"],
  willowmere: ["river", "valley", "waterfall", "cave", "tunnel"],
  embermoor: ["volcano", "cave", "tunnel", "mountain", "river"]
};

export const TRAVEL_MODES = [
  { id: "walk", name: "Walk", speed: 1, icon: "🚶", terrain: "land" },
  { id: "horse", name: "Horse", speed: 2.5, icon: "🐴", terrain: "land" },
  { id: "boat", name: "Boat", speed: 2, icon: "⛵", terrain: "water" }
];