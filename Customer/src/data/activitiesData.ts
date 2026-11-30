export type ActivityCategory =
  | 'All'
  | 'Painting & Fabric'
  | 'Clay & Pottery'
  | 'Craft & DIY'
  | 'Kids Friendly';

export type ActivityItem = {
  id: string;
  name: string;
  tagline: string;
  category: 'Painting & Fabric' | 'Clay & Pottery' | 'Craft & DIY' | 'Kids Friendly';
  pricePerHead: number;
  duration: string;
  ageGroup: string;
  badge?: string;
  included: string[];
  takeaway: string;
  description: string;
  images: string[];
  highlights: string[];
};

export const ACTIVITIES_LIST: ActivityItem[] = [
  {
    id: 'face-painting',
    name: 'Face Painting',
    tagline: 'Vibrant artistic face art, glitter designs & whimsical motifs',
    category: 'Kids Friendly',
    pricePerHead: 249,
    duration: '20–30 mins',
    ageGroup: 'Kids 3+ & Adults',
    badge: 'Kids Favorite',
    included: [
      '100% Non-toxic, organic & hypoallergenic face paints (FDA-compliant)',
      'Custom artistic designs (Superheroes, Floral, Animals, Fantasy glitter)',
      'Chunky cosmetic body glitters and sparkling gems',
      'Professional sanitized cosmetic brushes & disposable blending sponges',
      'Dedicated artist station with mirrors & photo lighting',
      'Gentle skin wipes & easy wash-off removal guide',
    ],
    takeaway: 'Instant artistic transformation & picture-perfect memories for parties & events',
    description:
      'Transform into your favorite superhero, fairy, or magical creature with our professional face painting! Our skilled artists use only premium, dermatologist-tested, hypoallergenic water-based colors that wash off effortlessly with water and mild soap.',
    images: [
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=800&q=80',
    ],
    highlights: ['Skin-Safe Pigments', 'Cosmetic Glitter', 'Instant Dry'],
  },
  {
    id: 'tote-bag-painting',
    name: 'Tote Bag Painting',
    tagline: 'Design, paint & style your own eco-friendly wearable canvas bag',
    category: 'Painting & Fabric',
    pricePerHead: 399,
    duration: '60–75 mins',
    ageGroup: 'All Ages (Kids 5+ & Adults)',
    badge: 'Trending',
    included: [
      '1 Premium heavy-gauge natural cotton canvas tote bag (14x16 inch)',
      'Full palette of permanent fabric acrylic colors (12 vibrant shades)',
      'Curated stencil collection (botanicals, geometric, quotes & anime)',
      'Fabric markers, fine detail brushes & flat wash brushes',
      'Protective cardboard liners & waterproof artist apron',
      'Thermal heat-set fixative treatment so your bag is 100% washable',
    ],
    takeaway: 'A custom, stylish & fully washable tote bag crafted by you to carry everywhere!',
    description:
      'Express your unique aesthetic on a durable cotton tote bag. Whether you love minimalist floral line art, bold typography, or colorful abstract patterns, our textile artists guide you step-by-step from sketching to permanent heat setting.',
    images: [
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
    ],
    highlights: ['100% Cotton Tote', 'Wash-Proof Colors', 'Beginner Friendly'],
  },
  {
    id: 'pottery-clay-modeling',
    name: 'Pottery & Clay Modeling',
    tagline: 'Feel the earth move on an authentic motorized wheel with clay shaping',
    category: 'Clay & Pottery',
    pricePerHead: 599,
    duration: '60 mins',
    ageGroup: 'All Ages (Kids 6+ & Adults)',
    badge: 'Most Popular',
    included: [
      'Hands-on motorized electric pottery wheel session',
      '1 kg high-grade natural terracotta sculpting clay',
      'Pottery tool set (loop tools, wire cutters, wooden ribs, sponge)',
      '1-on-1 step-by-step coaching by resident master potter',
      'Clay centering, pulling, shaping & rim finishing techniques',
      'Creation of up to 2 clay vessels (pots, planters, or bowls)',
      'Safe sun-drying setup & protective takeaway box',
    ],
    takeaway: 'Handcrafted clay pottery vessels shaped by your hands to cherish at home',
    description:
      'Experience the calming and deeply therapeutic art of wheel throwing and hand-sculpting. Under the gentle guidance of our master potter, learn centering, opening, pulling walls, and sculpting beautiful organic ceramic creations.',
    images: [
      'https://images.unsplash.com/photo-1565192647048-f997ded87958?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1499783300057-475a43b27b6a?auto=format&fit=crop&w=800&q=80',
    ],
    highlights: ['Electric Wheel', '1-on-1 Guidance', 'Take Home 2 Pots'],
  },
  {
    id: 'canvas-acrylic-painting',
    name: 'Canvas & Acrylic Painting',
    tagline: 'Paint your masterpiece on genuine stretched canvas with studio easels',
    category: 'Painting & Fabric',
    pricePerHead: 499,
    duration: '75–90 mins',
    ageGroup: 'All Ages (Beginners Welcome)',
    badge: 'Classic',
    included: [
      '1 Stretched cotton artist canvas board (8x10 or 10x12 inch)',
      'Complete studio acrylic paint palette (12 rich pigment shades)',
      'Tabletop wooden artist easel setup',
      'Set of synthetic artist brushes (fan, filbert, round, flat)',
      'Protective studio apron, water jars, mixing palettes & paper towels',
      'Resident artist mentoring on layering, blending, and texture',
      'Protective protective framing border / backing hook',
    ],
    takeaway: 'A gallery-ready stretched canvas painting ready to hang on your wall',
    description:
      'Unwind with music and colors at our studio easel! Pick from dozens of reference themes—seascapes, starry nights, modern abstracts, or whimsical florals. Our resident artists help you mix colors, master brushwork, and produce stunning wall art.',
    images: [
      'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
    ],
    highlights: ['Stretched Canvas', 'Tabletop Easel', 'No Prior Exp Needed'],
  },
  {
    id: 'fluid-art-acrylic-pouring',
    name: 'Fluid Art (Acrylic Pouring)',
    tagline: 'Mesmerizing cell patterns, dynamic swirls & vibrant color cascades',
    category: 'Painting & Fabric',
    pricePerHead: 549,
    duration: '45–60 mins',
    ageGroup: 'Ages 7+ & Adults',
    badge: 'Hypnotic & Fun',
    included: [
      '1 Heavy-density stretched wooden art panel or canvas',
      'High-flow fluid acrylic paints in vibrant complementary tones',
      'Pouring mediums, silicone cell-activator oils & floetrol',
      'Mixing cups, pouring strainers, pipettes & heat torch assist',
      'Flip cup, dirty pour & Dutch pour technique demonstrations',
      'Protective nitrile gloves, studio apron & drip basin',
      'Curing tray for safe 24-hr drying and transport',
    ],
    takeaway: 'One-of-a-kind fluid art canvas with organic cellular patterns and gloss finish',
    description:
      'Zero painting skills required! Fluid acrylic pouring is pure joyful magic. Layer your paints with silicone oil, tilt and torch the canvas to watch breathtaking cells and marble swirls come alive before your eyes.',
    images: [
      'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
    ],
    highlights: ['Cell Magic', 'Marble Effect', 'Zero Stress'],
  },
  {
    id: 'resin-art-coasters',
    name: 'Resin Art Coasters',
    tagline: 'Create crystal-clear, glass-like luxury resin coasters with gold flakes',
    category: 'Craft & DIY',
    pricePerHead: 649,
    duration: '60 mins',
    ageGroup: 'Teens & Adults (12+)',
    badge: 'Luxury Craft',
    included: [
      'Set of 2 high-grade silicone coaster molds (Geode or Hexagon)',
      'Crystal-clear 2:1 epoxy resin & hardener kit',
      'Metallic mica powders, alcohol inks & vibrant dye drops',
      '24k metallic gold leaf foil, silver flakes & dried real botanicals',
      'Protective silicone mat, heat gun support for bubbles, nitrile gloves',
      'Safety mask, mixing cups, stirring sticks & precision tweezers',
      'Polished demolding and packaging kit',
    ],
    takeaway: 'Set of 2 glossy, heat-resistant designer resin coasters for your coffee table',
    description:
      'Immerse yourself in modern resin craft! Learn proper ratio mixing, color swirling, bubble popping with heat, and embedding gold foils and real dried flowers for a stunning geode look.',
    images: [
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1499783300057-475a43b27b6a?auto=format&fit=crop&w=800&q=80',
    ],
    highlights: ['Crystal Resin', 'Gold Leaf Inclusions', 'Set of 2 Coasters'],
  },
  {
    id: 'mirror-mosaic-art',
    name: 'Mirror Mosaic Art',
    tagline: 'Bohemian geometric handcrafted mirror with mosaic glass tiles',
    category: 'Craft & DIY',
    pricePerHead: 499,
    duration: '75–90 mins',
    ageGroup: 'Ages 8+ & Adults',
    badge: 'Home Decor',
    included: [
      '1 Round/Octagonal high-density engineered wood base with center mirror',
      'Assortment of handcrafted stained glass mosaic tiles, beads & mirror chips',
      'Strong water-resistant craft adhesive & tile grout mix',
      'Application spatulas, sponge smoothers & safety goggles',
      'Pre-designed pattern templates or freehand layout guidance',
      'Wall hanging hook hardware pre-installed',
    ],
    takeaway: 'A dazzling mosaic mirror piece ready to reflect light on your bedroom or living wall',
    description:
      'Piece together glistening shards of glass and mirror tiles to craft an enchanting bohemian wall mirror. Learn geometric balancing, adhesive application, and grouting for a professional finish.',
    images: [
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80',
    ],
    highlights: ['Real Glass Tiles', 'Center Mirror', 'Ready to Hang'],
  },
  {
    id: 'glass-bottle-art-decoupage',
    name: 'Glass Bottle Art & Decoupage',
    tagline: 'Upcycle glass bottles into warm glowing fairy lamp centerpieces',
    category: 'Craft & DIY',
    pricePerHead: 349,
    duration: '60 mins',
    ageGroup: 'All Ages',
    badge: 'Eco Friendly',
    included: [
      '1 Aesthetic upcycled glass bottle or vintage apothecary jar',
      'Decoupage printed designer napkins, rice papers & vintage botanical prints',
      'Mod Podge gloss sealer & specialized transfer medium',
      'Acrylic primer, pastel base paints & sponge stippling dabbers',
      'Jute twine, satin ribbons, wooden beads & charms',
      '1 Warm-white LED fairy light cork string with batteries included!',
    ],
    takeaway: 'An illuminated, vintage night lamp that glows with cozy warmth at home',
    description:
      'Transform clean upcycled glass bottles into breathtaking rustic lamps. Combine decoupage layering with rustic twine and delicate acrylic touches, then pop in the included cork fairy lights to light up your night!',
    images: [
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&w=800&q=80',
    ],
    highlights: ['Fairy Lights Included', 'Eco Upcycling', 'Cozy Home Decor'],
  },
  {
    id: 'textured-knife-painting',
    name: 'Textured Knife Painting',
    tagline: 'Sculpt 3D architectural textures & petals using artist palette knives',
    category: 'Painting & Fabric',
    pricePerHead: 599,
    duration: '75–90 mins',
    ageGroup: 'Teens & Adults (10+)',
    badge: 'Artistic & Modern',
    included: [
      '1 Heavy-duty stretched canvas (8x10 or 10x12 inch)',
      'Modeling paste & heavy structure gel for dramatic 3D relief',
      'Set of stainless steel offset palette knives (various shapes)',
      'Rich artist acrylic pigments & gold foil accent leafing',
      'Easel, palette board, protective apron and drying guide',
      'Mentorship on knife angles, impasto strokes & sculptural roses',
    ],
    takeaway: 'Modern 3D textured artwork with palpable depth and tactile beauty',
    description:
      'Ditch conventional brushes and paint like a sculptor! Using flexible palette knives and thick modeling paste, sculpt raised mountain ridges, tactile floral petals, and textured abstracts that catch the eye and shadows.',
    images: [
      'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80',
    ],
    highlights: ['3D Modeling Paste', 'Palette Knife Set', 'Tactile Impasto'],
  },
  {
    id: 'tie-dye-tshirt',
    name: 'Tie-Dye T-Shirt Workshop',
    tagline: 'Vibrant spiral swirls & bullseye patterns on pure cotton t-shirts',
    category: 'Kids Friendly',
    pricePerHead: 449,
    duration: '60 mins',
    ageGroup: 'All Ages (Kids & Adults)',
    badge: 'Fun for Groups',
    included: [
      '1 Pure 100% combed cotton white unisex t-shirt (all sizes XS to XXL)',
      'Professional fiber-reactive dyes in 8 electric colors',
      'Dye squirt bottles, rubber banding tools & twist forks',
      'Soda ash soaking treatment to ensure colors stay radiant wash after wash',
      'Protective aprons, disposable gloves & sealable curing bag',
      'Detailed home rinse and aftercare instruction card',
    ],
    takeaway: 'A custom wearable tie-dye statement t-shirt personalized by you',
    description:
      'The classic color explosion! Master folding, twisting, and tying patterns—from rainbow spirals and ice-dye bursts to mandala bullseyes. Take home your vibrant creation in a sealed curing bag ready to rinse and wear with pride.',
    images: [
      'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
    ],
    highlights: ['Pure Cotton Tee', 'Permanent Dyes', 'Swirls & Bullseye'],
  },
];

export const ACTIVITY_CATEGORIES: ActivityCategory[] = [
  'All',
  'Painting & Fabric',
  'Clay & Pottery',
  'Craft & DIY',
  'Kids Friendly',
];

export function getActivityWhatsAppUrl(
  activity: ActivityItem,
  guestCount = 1,
  preferredDate?: string
) {
  const phone = '918073988123';
  const priceTotal = activity.pricePerHead * guestCount;
  const text = `🎨 *WooWoo Art House - Activity Booking Enquiry*
━━━━━━━━━━━━━━━━━━━━
• *Activity:* ${activity.name}
• *Price per head:* ₹${activity.pricePerHead}
• *Guests:* ${guestCount} Person${guestCount > 1 ? 's' : ''} (Approx: ₹${priceTotal})
${preferredDate ? `• *Preferred Date:* ${preferredDate}\n` : ''}• *Duration:* ${activity.duration}
• *Includes:* ${activity.included.slice(0, 3).join(', ')}

Hi! I'd like to book / inquire about available slots for this activity at WooWoo Art House. Please let me know how to proceed!`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
