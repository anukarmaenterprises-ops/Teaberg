/**
 * Centralized Brand Data & Configuration for TeaBerg.
 *
 * Clear separation between:
 *  - VERIFIED PRODUCTION CONTENT (sourced from https://teaberg.in/)
 *  - CONFIGURABLE / PROPOSED FRANCHISE DETAILS (nullable fields render "Contact Franchise Team" or hide gracefully)
 *  - CONCEPTUAL VISUAL ASSETS (flagged with `isConceptualRender: true` until replaced with official brand photography)
 */

export interface BrandImageAsset {
  src: string;
  alt: string;
  caption: string;
  category:
    | 'Storefront'
    | 'Service Counter'
    | 'Food & Chai'
    | 'Tea Craft'
    | 'Café Culture';
  isConceptualRender: boolean;
}

export interface VerifiedMetric {
  id: string;
  label: string;
  value: number | null;
  suffix?: string;
  context: string;
  verified: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  category:
    | 'Signature Chai'
    | 'Coffee'
    | 'Burgers'
    | 'Sandwiches'
    | 'Snacks'
    | 'Coolers'
    | 'Combos';
  description: string;
  priceInr: number | null; // Null displays "In-store pricing" until official menu prices are entered
  dietary: 'Veg' | 'Non-Veg' | null;
  verifiedBestseller: boolean;
  allergens?: string;
  imageKey: keyof typeof BRAND_IMAGES;
}

export interface OutletLocation {
  id: string;
  name: string;
  city: string;
  state: string;
  address: string;
  timings: string;
  phone: string;
  googleMapsUrl: string;
  verified: boolean;
}

export interface FranchiseModel {
  id: string;
  name: string;
  proposedTag: string;
  formatSummary: string;
  idealLocation: string;
  carpetArea: string | null; // Null renders "Contact Franchise Team"
  indicativeInvestment: string | null;
  seatingCapacity: string | null;
  royaltyTerms: string | null;
  operationalRequirements: string;
  keyInclusions: string[];
  imageKey: keyof typeof BRAND_IMAGES;
}

export interface FranchiseTestimonial {
  id: string;
  partnerName: string;
  outletLocation: string;
  quote: string;
  photoSrc?: string;
  videoUrl?: string;
  verifiedApproved: boolean;
}

export interface SupportPillar {
  phase: 'Pre-launch' | 'Launch' | 'Post-launch';
  headline: string;
  summary: string;
  services: {
    title: string;
    detail: string;
    confirmedByBrand: boolean;
  }[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const BRAND_IMAGES: Record<
  | 'storefront'
  | 'chai'
  | 'staffService'
  | 'customerEnjoying'
  | 'chaiBoiling'
  | 'milkPouring'
  | 'teaScoopPan'
  | 'teaGranulesMacro'
  | 'burgerCoffee'
  | 'lifestyle'
  | 'counter',
  BrandImageAsset
> = {
  storefront: {
    src: `${import.meta.env.BASE_URL}assets/aistudio/Edit_storefront_image_format_9bcc134a_b1f8bf20.png`,
    alt: 'Illuminated TeaBerg café storefront at evening featuring warm wood interiors, glowing TeaBerg signage, pendant lights, and guests dining inside',
    caption: 'TeaBerg Café Storefront — Warm evening ambience & signature illuminated frontage',
    category: 'Storefront',
    isConceptualRender: false,
  },
  chai: {
    src: `${import.meta.env.BASE_URL}assets/aistudio/Pouring_tea_into_cup_b404a71f_acccc66c.png`,
    alt: 'Brass kettle pouring freshly brewed steaming masala chai into a signature yellow TeaBerg cup on a café counter',
    caption: 'Signature TeaBerg Masala Chai — Handcrafted and poured piping hot to order',
    category: 'Food & Chai',
    isConceptualRender: false,
  },
  staffService: {
    src: `${import.meta.env.BASE_URL}assets/aistudio/Staff_handing_cup_to_customer_c48161e9_802c2f36.png`,
    alt: 'Smiling TeaBerg barista in branded cap and apron handing a steaming yellow TeaBerg chai cup across the counter to a guest',
    caption: 'Warm Hospitality — TeaBerg-trained counter staff serving guests with care',
    category: 'Service Counter',
    isConceptualRender: false,
  },
  customerEnjoying: {
    src: `${import.meta.env.BASE_URL}assets/aistudio/Customer_enjoying_chai_in_caf__fc453ed8_bf57deee.png`,
    alt: 'Guest savoring the rich aroma of a freshly poured steaming TeaBerg chai cup in warm golden café light',
    caption: 'Everyday Rituals — Unhurried moments over freshly brewed TeaBerg chai',
    category: 'Café Culture',
    isConceptualRender: false,
  },
  chaiBoiling: {
    src: `${import.meta.env.BASE_URL}assets/aistudio/Chai_boiling_in_saucepan_758e9dcc_ae66d587.png`,
    alt: 'Spiced Indian masala chai coming to a rich, aromatic rolling boil with rising steam in a brewing pan',
    caption: 'Slow-Simmered Craft — Rich spice infusions brewed fresh in small batches',
    category: 'Tea Craft',
    isConceptualRender: false,
  },
  milkPouring: {
    src: `${import.meta.env.BASE_URL}assets/aistudio/Milk_pouring_into_tea_f0be37c3_7b136d14.png`,
    alt: 'Fresh creamy milk pouring and swirling into simmering brewed tea decoction inside a steel saucepan',
    caption: 'Balanced Texture — Creamy milk folded into bold, freshly steeped tea',
    category: 'Tea Craft',
    isConceptualRender: false,
  },
  teaScoopPan: {
    src: `${import.meta.env.BASE_URL}assets/aistudio/Tea_granules_falling_into_saucepan_3f7e01b1_01f05661.png`,
    alt: 'Brass scoop measuring loose tea leaves and aromatic spices into a brewing pan with glowing TeaBerg signage behind',
    caption: 'Select Tea Blends — Measured Assam tea leaves and whole spices for every brew',
    category: 'Tea Craft',
    isConceptualRender: false,
  },
  teaGranulesMacro: {
    src: `${import.meta.env.BASE_URL}assets/aistudio/Tea_granules_cascading_from_scoop_1817b662_d16394ec.png`,
    alt: 'Golden backlit close-up of dark aromatic tea granules cascading from a brass scoop',
    caption: 'Ingredient Purity — Rich tea granules selected for body, colour, and aroma',
    category: 'Tea Craft',
    isConceptualRender: false,
  },
  burgerCoffee: {
    src: `${import.meta.env.BASE_URL}src/assets/images/artisan_coffee_burger_1796650181589.jpg`,
    alt: 'Artisanal vegetarian café burger served beside iced cold coffee and seasoned fries on a walnut table',
    caption: 'All-Day Café Bites — Artisanal burgers, thick cold coffee, and seasoned fries',
    category: 'Food & Chai',
    isConceptualRender: true,
  },
  lifestyle: {
    src: `${import.meta.env.BASE_URL}src/assets/images/cafe_lifestyle_experience_1796650182552.jpg`,
    alt: 'Friends conversing warmly over cups of chai and iced coffee inside a sunlit forest green café',
    caption: 'Café Conversations — Welcoming neighbourhood spaces built for community',
    category: 'Café Culture',
    isConceptualRender: true,
  },
  counter: {
    src: `${import.meta.env.BASE_URL}src/assets/images/cafe_counter_barista_1796650184900.jpg`,
    alt: 'Modern café service bar featuring fluted forest green timber paneling, limestone counter, brass tea kettles, and espresso equipment',
    caption: 'Architectural Counter Direction — Forest green millwork & brass brewing bar',
    category: 'Service Counter',
    isConceptualRender: true,
  },
};

export const BRAND_CONFIG = {
  brandName: 'TeaBerg',
  legalEntityName: 'TeaBerg Café',
  websiteUrl: 'https://teaberg.in',
  tagline: 'Good Chai. Good Bites. Good Vibes.',
  verifiedContact: {
    phoneDisplay: '+91 79875 70840',
    phoneHref: 'tel:+917987570840',
    whatsappNumber: '917987570840', // Verified official contact number from teaberg.in
    email: 'teabergofficial@gmail.com',
    headquartersAddress:
      'Near Monk Library, Sundaram Complex, Tower Square, Indore, Madhya Pradesh, India',
  },
  socialLinks: {
    // Configure official profile handles here when verified; null links are omitted cleanly
    instagram: null as string | null,
    facebook: null as string | null,
    linkedin: null as string | null,
    youtube: null as string | null,
  },
  orderingLinks: {
    // Configure official store links when live; null omits fake ordering flows
    swiggy: null as string | null,
    zomato: null as string | null,
  },
  brochure: {
    title: 'TeaBerg Franchise Prospectus',
    subtitle: 'Brand Overview, Proposed Formats & Partnership Process',
    pdfUrl: null as string | null, // Set official PDF URL when available to enable instant download
    editionNote: 'Available directly via the TeaBerg Franchise Desk',
  },
  // Verified brand metrics ONLY. Unverified figures remain null and are hidden in the UI.
  verifiedMetrics: [
    {
      id: 'listed-outlets',
      label: 'Listed Operational Outlets',
      value: 3,
      suffix: '',
      context: 'Verified locations published on teaberg.in',
      verified: true,
    },
    {
      id: 'cities-served',
      label: 'Cities in Madhya Pradesh',
      value: 2,
      suffix: '',
      context: 'Indore & Khargone operational footprint',
      verified: true,
    },
    {
      id: 'menu-categories',
      label: 'Curated Menu Categories',
      value: 7,
      suffix: '',
      context: 'Chai, coffee, burgers, sandwiches, snacks & coolers',
      verified: true,
    },
    {
      id: 'years-experience',
      label: 'Years of Experience',
      value: null,
      context: 'Pending brand verification',
      verified: false,
    },
    {
      id: 'franchise-partners',
      label: 'Franchise Partners',
      value: null,
      context: 'Pending brand verification',
      verified: false,
    },
  ] as VerifiedMetric[],
};

export const BRAND_HIGHLIGHTS = [
  {
    number: '01',
    title: 'Freshly Brewed',
    description:
      'Every cup of chai and filter coffee is prepared to order with balanced spice blends and attentive brewing.',
  },
  {
    number: '02',
    title: 'Crafted with Care',
    description:
      'Consistent café recipes pairing classic Indian comfort bites with contemporary kitchen execution.',
  },
  {
    number: '03',
    title: 'Great Flavours',
    description:
      'An all-day menu spanning aromatic teas, cold coffees, bun maska, burgers, grilled sandwiches, and coolers.',
  },
  {
    number: '04',
    title: 'Memorable Experiences',
    description:
      'Warm hospitality and inviting café spaces designed for conversations, study sessions, and evening catch-ups.',
  },
];

export const VERIFIED_OUTLETS: OutletLocation[] = [
  {
    id: 'indore-tower-square',
    name: 'TeaBerg — Tower Square',
    city: 'Indore',
    state: 'Madhya Pradesh',
    address:
      'Near Monk Library, Sundaram Complex, Tower Square / Bhawarkua Main Road (Opposite Burger King), Ashok Nagar, Indore, Madhya Pradesh',
    timings: '10:00 AM – 11:30 PM',
    phone: '+91 79875 70840',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=TeaBerg+Tower+Square+Sundaram+Complex+Indore+Madhya+Pradesh',
    verified: true,
  },
  {
    id: 'indore-geeta-bhavan',
    name: 'TeaBerg — Geeta Bhavan',
    city: 'Indore',
    state: 'Madhya Pradesh',
    address:
      'Seth Apartment, 7A/1, Near Geeta Bhavan, Kailash Park Colony, Indore, Madhya Pradesh',
    timings: '09:30 AM – 11:30 PM',
    phone: '+91 79875 70840',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=TeaBerg+Seth+Apartment+Geeta+Bhavan+Indore+Madhya+Pradesh',
    verified: true,
  },
  {
    id: 'khargone-bistan-road',
    name: 'TeaBerg — Khargone',
    city: 'Khargone',
    state: 'Madhya Pradesh',
    address: 'Bistan Road, Khargone, Madhya Pradesh',
    timings: '09:30 AM – 10:30 PM',
    phone: '+91 79875 70840',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=TeaBerg+Bistan+Road+Khargone+Madhya+Pradesh',
    verified: true,
  },
];

export const MENU_CATEGORIES = [
  'All',
  'Signature Chai',
  'Coffee',
  'Burgers',
  'Sandwiches',
  'Snacks',
  'Coolers',
  'Combos',
] as const;

export type MenuCategoryFilter = (typeof MENU_CATEGORIES)[number];

/**
 * Menu catalogue based on verified offerings listed on teaberg.in.
 * Prices are left configurable (`priceInr: null`) until official outlet pricing is confirmed.
 * `verifiedBestseller` remains false until explicitly designated by TeaBerg management.
 */
export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'masala-chai',
    name: 'Signature Masala Chai',
    category: 'Signature Chai',
    description:
      'Full-bodied Indian tea simmered slowly with freshly crushed whole spices and rich milk.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains dairy',
    imageKey: 'chai',
  },
  {
    id: 'adrak-elaichi-chai',
    name: 'Ginger & Elaichi Chai',
    category: 'Signature Chai',
    description:
      'Aromatic house-brewed tea infused with warming ginger root and fragrant green cardamom pods.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains dairy',
    imageKey: 'chaiBoiling',
  },
  {
    id: 'rose-chocolate-chai',
    name: 'Rose & Chocolate Infused Chai',
    category: 'Signature Chai',
    description:
      'Distinctive café tea infusions blending floral rose petals or subtle cocoa notes with steamed milk.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains dairy',
    imageKey: 'teaScoopPan',
  },
  {
    id: 'kesar-badam-milk',
    name: 'Kesar Badam Milk & Herbal Teas',
    category: 'Signature Chai',
    description:
      'Saffron-almond warm milk alongside soothing Lemon Honey, Black Tea, and Green Tea infusions.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains dairy and tree nuts (in Kesar Badam)',
    imageKey: 'milkPouring',
  },
  {
    id: 'south-indian-filter-coffee',
    name: 'Classic South Indian Filter Coffee',
    category: 'Coffee',
    description:
      'Traditional slow-dripped decoction folded into frothed milk for a bold, velvety finish.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains dairy',
    imageKey: 'milkPouring',
  },
  {
    id: 'thick-cold-coffee',
    name: 'Thick Cold Coffee & Flavoured Brews',
    category: 'Coffee',
    description:
      'Chilled blended coffee served rich and creamy, available in Caramel, Vanilla, Hazelnut, and Chocolate.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains dairy',
    imageKey: 'burgerCoffee',
  },
  {
    id: 'hot-chocolate-coffee',
    name: 'Hot Chocolate & Café Mocha',
    category: 'Coffee',
    description:
      'Rich cocoa paired with espresso notes and velvety steamed milk for unhurried café evenings.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains dairy',
    imageKey: 'counter',
  },
  {
    id: 'crispy-aloo-tikki-burger',
    name: 'Aloo Tikki Café Burger',
    category: 'Burgers',
    description:
      'Golden spiced potato patty layered with crisp lettuce, fresh tomato, house dressing, and toasted bun.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains gluten',
    imageKey: 'burgerCoffee',
  },
  {
    id: 'veggie-cheese-burger',
    name: 'Veggie & Melted Cheese Burger',
    category: 'Burgers',
    description:
      'Hearty garden vegetable patty topped with melted cheese slice, crunchy greens, and signature café sauce.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains gluten and dairy',
    imageKey: 'burgerCoffee',
  },
  {
    id: 'bombay-kaccha-sandwich',
    name: 'Bombay Masala & Club Sandwich',
    category: 'Sandwiches',
    description:
      'Layered vegetable club and spiced potato masala sandwiches prepared with house chutney and crisp toast.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains gluten and dairy',
    imageKey: 'lifestyle',
  },
  {
    id: 'tandoori-cheese-corn-sandwich',
    name: 'Cheese Corn & Tandoori Sandwich',
    category: 'Sandwiches',
    description:
      'Sweet corn, smoky tandoori seasoning, and gooey cheese grilled golden between artisan bread slices.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains gluten and dairy',
    imageKey: 'lifestyle',
  },
  {
    id: 'special-bun-maska',
    name: 'Special Bun Maska & Toast',
    category: 'Snacks',
    description:
      'Soft bakery bun generously slathered with butter, also served in Chocolate, Jam, and Nutella Toast variants.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains gluten, dairy, and nuts (Nutella variant)',
    imageKey: 'chai',
  },
  {
    id: 'cafe-maggi-momos',
    name: 'Café Maggi, Momos & Baked Samosa',
    category: 'Snacks',
    description:
      'Double Masala and Cheese Maggi, Veg & Paneer Momos, Baked Samosas, Peri-Peri Fries, and Crispy Corn.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains gluten and dairy (varies by item)',
    imageKey: 'burgerCoffee',
  },
  {
    id: 'pasta-pizzas',
    name: 'Artisan Pizzas & Café Pastas',
    category: 'Snacks',
    description:
      'Margherita, Corn Exotic, and Tandoori Paneer pizzas alongside Red, White, and Mix Sauce pastas.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains gluten and dairy',
    imageKey: 'lifestyle',
  },
  {
    id: 'virgin-watermelon-mojito',
    name: 'Virgin & Watermelon Mojito',
    category: 'Coolers',
    description:
      'Muddled mint, bright citrus, and chilled fizz alongside Blue Curacao coolers and tangy Jamun Shots.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    imageKey: 'lifestyle',
  },
  {
    id: 'thick-milkshakes',
    name: 'Signature Milkshakes',
    category: 'Coolers',
    description:
      'Indulgent blended shakes crafted with Oreo, KitKat, Nutella, Brownie, Strawberry, and Black Currant.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains dairy, gluten, and nuts (varies by flavour)',
    imageKey: 'burgerCoffee',
  },
  {
    id: 'chai-bun-maska-pairing',
    name: 'Chai & Bun Maska Pairing',
    category: 'Combos',
    description:
      'Our classic café pairing combining freshly brewed house chai with warm toasted bun maska. Ask in-store for seasonal combo availability.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains gluten and dairy',
    imageKey: 'chai',
  },
  {
    id: 'burger-cold-coffee-pairing',
    name: 'Burger, Fries & Cold Coffee Pairing',
    category: 'Combos',
    description:
      'A complete café meal pairing a freshly grilled burger with seasoned fries and chilled coffee. Check with your nearest outlet for current combos.',
    priceInr: null,
    dietary: 'Veg',
    verifiedBestseller: false,
    allergens: 'Contains gluten and dairy',
    imageKey: 'burgerCoffee',
  },
];

export const FRANCHISE_WHY_PILLARS = [
  {
    number: '01',
    title: 'Recognizable Café Concept',
    description:
      'A cohesive Indian café identity built around everyday tea culture, modern snacks, and welcoming hospitality.',
  },
  {
    number: '02',
    title: 'Diverse Food & Beverage Menu',
    description:
      'Multi-daypart appeal across morning chai, midday coffee and sandwiches, evening snacks, and chilled beverages.',
  },
  {
    number: '03',
    title: 'Operational Guidance',
    description:
      'Structured store opening workflows, recipe standards, and counter operations designed for consistent execution.',
  },
  {
    number: '04',
    title: 'Structured Team Training',
    description:
      'Hands-on guidance for kitchen preparation, beverage brewing standards, hygiene, and guest hospitality.',
  },
  {
    number: '05',
    title: 'Brand & Marketing Support',
    description:
      'Centralized brand identity guidelines, launch communication templates, and promotional coordination.',
  },
  {
    number: '06',
    title: 'Customer-Focused Experience',
    description:
      'Accessible menu design and thoughtful ambience built to encourage repeat neighbourhood visits.',
  },
  {
    number: '07',
    title: 'Scalable Outlet Formats',
    description:
      'Configurable spatial concepts adaptable to high-street corners, student hubs, business parks, and destination cafés.',
  },
  {
    number: '08',
    title: 'Long-Term Partnership Vision',
    description:
      'Collaborative expansion focused on sustainable operations rather than short-term outlet count.',
  },
];

/**
 * Proposed, configurable franchise formats.
 * Commercial specifications (investment, space, seating, royalty) remain null until officially published,
 * displaying "Contact Franchise Team" instead of fabricated figures.
 */
export const FRANCHISE_MODELS: FranchiseModel[] = [
  {
    id: 'teaberg-express',
    name: 'TeaBerg Express',
    proposedTag: 'Proposed Compact Format',
    formatSummary:
      'A streamlined takeaway and quick-service brewing counter designed for high-footfall commuter corridors and commercial hubs.',
    idealLocation:
      'IT parks, college zones, transit corridors, and dense high-street fronts',
    carpetArea: null,
    indicativeInvestment: null,
    seatingCapacity: null,
    royaltyTerms: null,
    operationalRequirements:
      'Focused beverage & quick-bite kitchen workflow; compact team structure.',
    keyInclusions: [
      'Brand identity & signage guidelines',
      'Core chai, coffee & quick-bite menu blueprint',
      'Counter workflow & equipment guidance',
      'Initial staff training coordination',
    ],
    imageKey: 'staffService',
  },
  {
    id: 'teaberg-cafe',
    name: 'TeaBerg Café',
    proposedTag: 'Proposed Neighbourhood Format',
    formatSummary:
      'Our core dine-in café concept combining comfortable indoor seating with the full TeaBerg beverage and food menu.',
    idealLocation:
      'High-street retail, residential hubs, university districts, and lifestyle plazas',
    carpetArea: null,
    indicativeInvestment: null,
    seatingCapacity: null,
    royaltyTerms: null,
    operationalRequirements:
      'Full beverage bar & café kitchen operations supporting dine-in and takeaway.',
    keyInclusions: [
      'Complete café layout & interior design guidance',
      'Full chai, coffee, burger, sandwich & snack menu',
      'Pre-launch recruitment & training guidance',
      'Launch marketing & operational support',
    ],
    imageKey: 'storefront',
  },
  {
    id: 'teaberg-signature',
    name: 'TeaBerg Signature',
    proposedTag: 'Proposed Flagship Format',
    formatSummary:
      'An expansive destination lounge designed for elevated group gatherings, extended dwell time, and city-level brand presence.',
    idealLocation:
      'Prime commercial avenues, flagship corner properties, and lifestyle destinations',
    carpetArea: null,
    indicativeInvestment: null,
    seatingCapacity: null,
    royaltyTerms: null,
    operationalRequirements:
      'Multi-zone café lounge with dedicated brewing bar, kitchen line, and guest service.',
    keyInclusions: [
      'Bespoke flagship architectural & interior consultation',
      'Full menu plus curated flagship seasonal offerings',
      'Comprehensive pre-opening & grand launch coordination',
      'Ongoing operational review & brand collaboration',
    ],
    imageKey: 'counter',
  },
];

export const FRANCHISE_SUPPORT_ECOSYSTEM: SupportPillar[] = [
  {
    phase: 'Pre-launch',
    headline: 'Foundation, Site Planning & Store Readiness',
    summary:
      'Guidance from initial location discussions through interior planning and kitchen setup coordination.',
    services: [
      {
        title: 'Location Evaluation',
        detail:
          'Collaborative review of proposed catchment visibility, footfall patterns, and accessibility.',
        confirmedByBrand: true,
      },
      {
        title: 'Outlet Planning & Interior Guidance',
        detail:
          'Brand-aligned spatial layout direction covering signage, forest green design cues, and guest flow.',
        confirmedByBrand: true,
      },
      {
        title: 'Equipment & Setup Coordination',
        detail:
          'Specification lists and vendor coordination guidance for brewing and kitchen stations.',
        confirmedByBrand: true,
      },
    ],
  },
  {
    phase: 'Launch',
    headline: 'Training, Playbooks & Opening Momentum',
    summary:
      'Equipping your café team with consistent brewing techniques, kitchen discipline, and launch communication.',
    services: [
      {
        title: 'Product & Operational Training',
        detail:
          'Structured onboarding covering TeaBerg beverage recipes, food preparation, and hygiene practices.',
        confirmedByBrand: true,
      },
      {
        title: 'Staff Recruitment Guidance',
        detail:
          'Role definitions and hiring profiles to help you assemble a reliable café operations team.',
        confirmedByBrand: true,
      },
      {
        title: 'Launch Marketing Assistance',
        detail:
          'Brand-approved creative templates and opening campaign planning for local awareness.',
        confirmedByBrand: true,
      },
    ],
  },
  {
    phase: 'Post-launch',
    headline: 'Sustained Standards & Ongoing Collaboration',
    summary:
      'Continued brand alignment as your outlet establishes daily rhythms and local community loyalty.',
    services: [
      {
        title: 'Operational Support',
        detail:
          'Ongoing channel with the TeaBerg team for operational queries and quality alignment.',
        confirmedByBrand: true,
      },
      {
        title: 'Marketing & Menu Updates',
        detail:
          'Periodic seasonal menu inspirations and brand-wide promotional material alignment.',
        confirmedByBrand: true,
      },
      {
        title: 'Supply Chain Guidance',
        detail:
          'Standardized ingredient sourcing specifications to maintain taste consistency.',
        confirmedByBrand: true,
      },
    ],
  },
];

export const FRANCHISE_JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Submit Your Enquiry',
    description:
      'Share your preferred city, background, and café vision through our structured franchise application.',
  },
  {
    step: '02',
    title: 'Discovery Call',
    description:
      'Connect with the TeaBerg franchise team to discuss the brand ethos, alignment, and mutual expectations.',
  },
  {
    step: '03',
    title: 'Business & Investment Discussion',
    description:
      'Review proposed outlet formats, commercial terms, and current investment requirements directly with our team.',
  },
  {
    step: '04',
    title: 'Location Evaluation',
    description:
      'Assess your proposed property or target locality together for suitability and neighbourhood catchment fit.',
  },
  {
    step: '05',
    title: 'Agreement & Onboarding',
    description:
      'Formalize partnership terms, territory understanding, and onboarding milestones upon mutual approval.',
  },
  {
    step: '06',
    title: 'Outlet Setup & Training',
    description:
      'Execute interior build-out, install kitchen & brewing stations, and complete structured team training.',
  },
  {
    step: '07',
    title: 'Grand Opening',
    description:
      'Open your TeaBerg doors with launch readiness checks, menu rollout, and local hospitality momentum.',
  },
];

export const FRANCHISE_FAQS: FaqItem[] = [
  {
    id: 'faq-investment',
    question: 'What is the investment required to open a TeaBerg franchise?',
    answer:
      'Total investment depends on the outlet format, city tier, carpet area, civil work condition, and equipment scope. Because real estate and build-out costs vary significantly across India, please speak with our Franchise Team for the latest official commercial sheet.',
  },
  {
    id: 'faq-models',
    question: 'What franchise models are available?',
    answer:
      'We evaluate inquiries across compact takeaway/express counters, neighbourhood dine-in cafés, and flagship destination formats (proposed as Express, Café, and Signature). Exact format suitability is finalized during the Business & Investment Discussion.',
  },
  {
    id: 'faq-space',
    question: 'How much space is required for an outlet?',
    answer:
      'Space requirements depend on the selected café format, seating plan, and local municipal guidelines. Our team reviews your available property dimensions during the Location Evaluation stage.',
  },
  {
    id: 'faq-experience',
    question: 'Is prior café or restaurant experience necessary?',
    answer:
      'Prior food and beverage experience is helpful, though passionate entrepreneurs with strong operational commitment and local market familiarity are welcome to apply. We discuss operational involvement during our discovery call.',
  },
  {
    id: 'faq-support',
    question: 'What support does TeaBerg provide to franchise partners?',
    answer:
      'TeaBerg provides brand identity guidelines, store setup guidance, staff training support, operational playbooks, and marketing assistance, with exact deliverables governed by the signed franchise agreement.',
  },
  {
    id: 'faq-timeline',
    question: 'How long does outlet setup take?',
    answer:
      'Setup duration varies depending on property handover condition, interior civil work, local licensing, and equipment delivery. Realistic project milestones are shared after site inspection rather than promising a fixed universal timeline.',
  },
  {
    id: 'faq-training',
    question: 'Is training provided for my café staff?',
    answer:
      'Yes. Structured onboarding and recipe/operational training form part of our launch readiness process to help maintain beverage and food consistency.',
  },
  {
    id: 'faq-location',
    question: 'How are proposed locations evaluated?',
    answer:
      'Our team reviews footfall generators (colleges, offices, high streets, residential clusters), storefront visibility, parking convenience, and site readiness before recommending a site.',
  },
  {
    id: 'faq-territory',
    question: 'Are territories exclusive?',
    answer:
      'Territory scope and protection terms depend on city size, catchment density, and format type, and are addressed formally within the franchise agreement. Please consult our Franchise Team regarding your specific city.',
  },
  {
    id: 'faq-apply',
    question: 'How can I apply for a TeaBerg franchise?',
    answer:
      'Complete the Multi-Step Franchise Application directly on this page, submit a Territory Enquiry for your city, or contact our franchise desk directly at +91 79875 70840 or teabergofficial@gmail.com.',
  },
];

/**
 * Genuine approved partner testimonials.
 * Kept empty until verified partner stories are supplied; UI hides the section cleanly when empty.
 */
export const FRANCHISE_TESTIMONIALS: FranchiseTestimonial[] = [];

/**
 * Configurable budget preference brackets for the application form.
 * Explicitly labeled as applicant-selected planning preferences, not approved minimum investments.
 */
export const CONFIGURABLE_BUDGET_BRACKETS = [
  'Exploring / Under ₹10 Lakhs',
  '₹10 Lakhs – ₹20 Lakhs',
  '₹20 Lakhs – ₹35 Lakhs',
  '₹35 Lakhs – ₹50 Lakhs',
  'Above ₹50 Lakhs',
  'Prefer to discuss with Franchise Team',
];

export const INDIAN_STATES_AND_UTS = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra & Nagar Haveli and Daman & Diu',
  'Delhi (NCT)',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];
