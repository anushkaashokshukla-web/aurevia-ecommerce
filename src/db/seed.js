const { getDb } = require("../config/database");
const { defaultAdmin } = require("../config/env");
const { hashPassword } = require("../utils/password");

const CATEGORIES = [
  {
    name: "Face Wash",
    slug: "face-wash",
    description: "Gentle, pH-balanced cleansers that purify impurities while protecting your natural moisture barrier.",
    image_url: "/assets/images/products/cat-face-wash.jpg"
  },
  {
    name: "Moisturizers",
    slug: "moisturizers",
    description: "Silky creams and cloud-light gels infused with ceramides, hyaluronic acid, and soothing botanicals.",
    image_url: "/assets/images/products/cat-moisturizer.jpg"
  },
  {
    name: "Face Serums",
    slug: "face-serums",
    description: "Targeted active concentrates designed to brighten, hydrate, plump, and renew dull skin.",
    image_url: "/assets/images/products/cat-face-serum.jpg"
  },
  {
    name: "Sunscreens",
    slug: "sunscreens",
    description: "Featherlight, zero white-cast broad-spectrum SPF formulas that wear invisibly under makeup.",
    image_url: "/assets/images/products/cat-sunscreen.jpg"
  },
  {
    name: "Lip Care",
    slug: "lip-care",
    description: "Nourishing peptide balms, tinted oils, and overnight masks for soft, cushioned lips.",
    image_url: "/assets/images/products/cat-lip-care.svg"
  },
  {
    name: "Body Care",
    slug: "body-care",
    description: "Velvety body lotions, rose-sugar polishes, and botanical oils for luminous head-to-toe softness.",
    image_url: "/assets/images/products/cat-body-care.svg"
  }
];

const PRODUCTS = [
  // FACE WASH (3)
  {
    name: "Rosewater Velvet Gel Cleanser",
    slug: "rosewater-velvet-gel-cleanser",
    category_slug: "face-wash",
    price: 22.0,
    compare_at_price: 28.0,
    stock: 48,
    short_description: "A silk-soft daily gel cleanser with damask rosewater and panthenol.",
    description: "Lift away daily impurities, excess sebum, and light makeup without ever stripping your skin. Formulated at a skin-friendly pH of 5.2, our Rosewater Velvet Gel Cleanser blends soothing damask rose hydrosol with amino-acid surfactants for a calm, pillowy finish.",
    ingredients: "Aqua, Rosa Damascena Flower Water, Glycerin, Coco-Glucoside, Sodium Cocoyl Glutamate, Panthenol (Pro-Vitamin B5), Centella Asiatica Extract, Allantoin, Citric Acid, Phenoxyethanol.",
    how_to_use: "Massage 1–2 pumps onto damp skin in gentle circular motions for 45 seconds. Rinse thoroughly with lukewarm water and pat dry.",
    skin_type: "All Skin Types, Sensitive",
    volume: "150 ml",
    image_url: "/assets/images/products/cat-face-wash.jpg",
    image_alt: "AUREVIA Rosewater Velvet Gel Cleanser in a frosted blush pump bottle",
    is_featured: 1,
    meta_title: "Rosewater Velvet Gel Cleanser | Gentle Face Wash — AUREVIA",
    meta_description: "Shop AUREVIA Rosewater Velvet Gel Cleanser, a pH-balanced hydrating face wash with damask rosewater and panthenol for soft, calm skin.",
    meta_keywords: "gentle face wash, rosewater gel cleanser, hydrating cleanser, sensitive skin face wash, AUREVIA"
  },
  {
    name: "Cloud Amino Foaming Wash",
    slug: "cloud-amino-foaming-wash",
    category_slug: "face-wash",
    price: 24.0,
    compare_at_price: null,
    stock: 36,
    short_description: "Airy micro-foam cleanser enriched with oat silk and niacinamide.",
    description: "Designed for combination and blemish-prone skin, Cloud Amino Foaming Wash delivers a weightless lather that clears congested pores while leaving cheeks comfortably hydrated. Powered by 2% niacinamide and colloidal oat extract.",
    ingredients: "Aqua, Sodium Lauroyl Oat Amino Acids, Niacinamide, Glycerin, Camellia Sinensis Leaf Extract, Betaine, Chamomilla Recutita Extract, Sodium PCA, Ethylhexylglycerin.",
    how_to_use: "Dispense one pump onto wet palms, sweep gently across face and neck morning and night, then rinse clean.",
    skin_type: "Combination, Oily",
    volume: "140 ml",
    image_url: "/assets/images/products/cat-face-wash.jpg",
    image_alt: "AUREVIA Cloud Amino Foaming Wash with delicate foam texture",
    is_featured: 0,
    meta_title: "Cloud Amino Foaming Wash | Pore-Refining Cleanser — AUREVIA",
    meta_description: "Discover AUREVIA Cloud Amino Foaming Wash with oat amino acids and niacinamide for clean, balanced, luminous skin.",
    meta_keywords: "foaming face wash, amino acid cleanser, niacinamide face wash, oily skin cleanser"
  },
  {
    name: "Honey Camellia Cream Cleanser",
    slug: "honey-camellia-cream-cleanser",
    category_slug: "face-wash",
    price: 26.0,
    compare_at_price: 30.0,
    stock: 29,
    short_description: "Cushion-rich milk cleanser for dry, delicate, and winter-parched skin.",
    description: "Wrap dry skin in comforting botanical lipids. Our non-foaming Honey Camellia Cream Cleanser melts away sunscreen and dullness while nourishing with golden camellia oil, squalane, and soothing oat beta-glucan.",
    ingredients: "Aqua, Camellia Japonica Seed Oil, Squalane, Cetearyl Alcohol, Glycerin, Beta-Glucan, Mel Extract, Tocopherol, Bisabolol, Potassium Sorbate.",
    how_to_use: "Smooth generously over dry or damp skin. Emulsify with lukewarm water and rinse or wipe with a soft damp cloth.",
    skin_type: "Dry, Sensitive",
    volume: "150 ml",
    image_url: "/assets/images/products/cat-face-wash.jpg",
    image_alt: "AUREVIA Honey Camellia Cream Cleanser for dry sensitive skin",
    is_featured: 0,
    meta_title: "Honey Camellia Cream Cleanser | Dry Skin Wash — AUREVIA",
    meta_description: "Nourish dry skin with AUREVIA Honey Camellia Cream Cleanser featuring squalane, camellia oil, and beta-glucan.",
    meta_keywords: "cream cleanser, dry skin face wash, camellia cleanser, hydrating milk wash"
  },

  // MOISTURIZERS (3)
  {
    name: "Velvet Ceramide Cloud Cream",
    slug: "velvet-ceramide-cloud-cream",
    category_slug: "moisturizers",
    price: 38.0,
    compare_at_price: 45.0,
    stock: 52,
    short_description: "Barrier-restoring whipped cream with 5 ceramides and shea butter.",
    description: "Our signature daily moisturizer melts effortlessly into skin for 72-hour supple hydration. Five skin-identical ceramides work alongside plant squalane and white tea antioxidants to strengthen the moisture barrier and impart a luminous satin finish.",
    ingredients: "Aqua, Squalane, Butyrospermum Parkii (Shea) Butter, Ceramide NP, Ceramide AP, Ceramide EOP, Cholesterol, Sodium Hyaluronate, Panthenol, Camellia Sinensis Extract, Tocopherol.",
    how_to_use: "Apply a pearl-sized amount evenly over face and neck after serums, morning and evening.",
    skin_type: "Normal, Dry, Sensitive",
    volume: "50 ml",
    image_url: "/assets/images/products/cat-moisturizer.jpg",
    image_alt: "AUREVIA Velvet Ceramide Cloud Cream in a rose-gold lid glass jar",
    is_featured: 1,
    meta_title: "Velvet Ceramide Cloud Cream | Barrier Moisturizer — AUREVIA",
    meta_description: "Lock in 72-hour hydration with AUREVIA Velvet Ceramide Cloud Cream, enriched with 5 ceramides and squalane.",
    meta_keywords: "ceramide moisturizer, barrier repair cream, hydrating face cream, dry skin moisturizer"
  },
  {
    name: "Peony Hydra-Dew Gel Cream",
    slug: "peony-hydra-dew-gel-cream",
    category_slug: "moisturizers",
    price: 32.0,
    compare_at_price: null,
    stock: 44,
    short_description: "Cooling oil-free gel moisturizer with peony extract and triple hyaluronic acid.",
    description: "Featherlight hydration that absorbs in seconds without shine. Infused with multi-weight hyaluronic acid, pink peony extract, and electrolyte-rich birch sap to leave skin bouncy, cool, and prepped for SPF or makeup.",
    ingredients: "Aqua, Propanediol, Glycerin, Betula Alba Juice, Paeonia Lactiflora Root Extract, Sodium Hyaluronate, Hydrolyzed Hyaluronic Acid, Niacinamide, Allantoin, Carbomer.",
    how_to_use: "Smooth onto freshly cleansed and serum-prepped skin every morning and night.",
    skin_type: "Oily, Combination, Dehydrated",
    volume: "50 ml",
    image_url: "/assets/images/products/cat-moisturizer.jpg",
    image_alt: "AUREVIA Peony Hydra-Dew Gel Cream for glass skin hydration",
    is_featured: 0,
    meta_title: "Peony Hydra-Dew Gel Cream | Oil-Free Moisturizer — AUREVIA",
    meta_description: "Experience bouncy, shine-free hydration with AUREVIA Peony Hydra-Dew Gel Cream containing hyaluronic acid and pink peony.",
    meta_keywords: "gel moisturizer, oil-free cream, hyaluronic acid moisturizer, combination skin"
  },
  {
    name: "Silk Peptide Night Recovery Balm",
    slug: "silk-peptide-night-recovery-balm",
    category_slug: "moisturizers",
    price: 44.0,
    compare_at_price: 52.0,
    stock: 22,
    short_description: "Overnight firming cocoon packed with copper peptides and bakuchiol.",
    description: "Wake up visibly rested and radiant. This plush overnight cream pairs gentle botanical bakuchiol with collagen-supporting peptides and sweet almond lipids to soften fine lines and deeply comfort skin while you sleep.",
    ingredients: "Aqua, Prunus Amygdalus Dulcis Oil, Glycerin, Caprylic/Capric Triglyceride, Bakuchiol, Palmitoyl Tripeptide-1, Palmitoyl Tetrapeptide-7, Ceramide NP, Rosa Canina Fruit Oil, Tocopherol.",
    how_to_use: "Warm a small scoop between fingertips and press onto face, neck, and décolletage as the final step of your evening ritual.",
    skin_type: "All Skin Types, Mature, Dry",
    volume: "50 ml",
    image_url: "/assets/images/products/cat-moisturizer.jpg",
    image_alt: "AUREVIA Silk Peptide Night Recovery Balm luxury jar",
    is_featured: 0,
    meta_title: "Silk Peptide Night Recovery Balm | Night Cream — AUREVIA",
    meta_description: "Repair and firm skin overnight with AUREVIA Silk Peptide Night Recovery Balm with bakuchiol and peptides.",
    meta_keywords: "night cream, peptide moisturizer, bakuchiol balm, overnight skincare"
  },

  // FACE SERUMS (3)
  {
    name: "Lumi-Glow Vitamin C 15% Serum",
    slug: "lumi-glow-vitamin-c-15-serum",
    category_slug: "face-serums",
    price: 42.0,
    compare_at_price: 49.0,
    stock: 39,
    short_description: "Brightening antioxidant elixir with Vitamin C, ferulic acid, and Vitamin E.",
    description: "Restore unmistakable clarity and morning radiance. Stabilized 15% ethyl ascorbic acid works in synergy with ferulic acid and rosehip extract to visibly brighten uneven tone, soften dark spots, and shield against environmental stressors.",
    ingredients: "Aqua, 3-O-Ethyl Ascorbic Acid (15%), Propanediol, Glycerin, Ferulic Acid, Tocopherol (Vitamin E), Rosa Canina Extract, Sodium Hyaluronate, Panthenol, Xanthan Gum.",
    how_to_use: "Apply 3–4 drops to clean, dry skin every morning before moisturizer and broad-spectrum sunscreen.",
    skin_type: "All Skin Types, Dull Skin",
    volume: "30 ml",
    image_url: "/assets/images/products/cat-face-serum.jpg",
    image_alt: "AUREVIA Lumi-Glow Vitamin C 15% Serum in a rose-gold dropper bottle",
    is_featured: 1,
    meta_title: "Lumi-Glow Vitamin C 15% Serum | Brightening Serum — AUREVIA",
    meta_description: "Boost radiance and fade dark spots with AUREVIA Lumi-Glow Vitamin C 15% Serum with ferulic acid and Vitamin E.",
    meta_keywords: "vitamin c serum, brightening face serum, dark spot serum, antioxidant skincare"
  },
  {
    name: "Hydro-Plump Niacinamide 10% Drops",
    slug: "hydro-plump-niacinamide-10-drops",
    category_slug: "face-serums",
    price: 34.0,
    compare_at_price: null,
    stock: 41,
    short_description: "Pore-smoothing, redness-calming serum with niacinamide and zinc PCA.",
    description: "Balance oil, refine visible pores, and smooth uneven texture with our crystal-clear cushion serum. Buffered with snow mushroom polysaccharides and panthenol so even sensitive complexions enjoy a glassy, calm complexion.",
    ingredients: "Aqua, Niacinamide (10%), Glycerin, Zinc PCA (1%), Tremella Fuciformis Sporocarp Extract, Panthenol, Allantoin, Sodium Hyaluronate, Pentylene Glycol.",
    how_to_use: "Smooth 3 drops over face morning and evening after cleansing. Follow with your favorite AUREVIA moisturizer.",
    skin_type: "Oily, Combination, Blemish-Prone",
    volume: "30 ml",
    image_url: "/assets/images/products/cat-face-serum.jpg",
    image_alt: "AUREVIA Hydro-Plump Niacinamide 10% Drops glass dropper bottle",
    is_featured: 1,
    meta_title: "Hydro-Plump Niacinamide 10% Drops | Pore Serum — AUREVIA",
    meta_description: "Refine pores and calm redness with AUREVIA Hydro-Plump Niacinamide 10% Drops featuring zinc PCA and snow mushroom.",
    meta_keywords: "niacinamide serum, pore minimizing serum, zinc pca serum, glass skin serum"
  },
  {
    name: "Glass Skin Hyaluronic Elixir",
    slug: "glass-skin-hyaluronic-elixir",
    category_slug: "face-serums",
    price: 36.0,
    compare_at_price: 42.0,
    stock: 31,
    short_description: "Five-weight hyaluronic acid & polyglutamic serum for deep bounce.",
    description: "Quench dehydrated skin at every surface layer. Combining five molecular weights of hyaluronic acid with water-locking polyglutamic acid and soothing pink lotus water, this silky drop delivers instant plumpness with zero tackiness.",
    ingredients: "Aqua, Nelumbo Nucifera Flower Water, Glycerin, Sodium Hyaluronate, Hydrolyzed Sodium Hyaluronate, Polyglutamic Acid, Panthenol, Madecassoside, Betaine.",
    how_to_use: "Press 3–4 drops onto slightly damp skin immediately after cleansing, then seal with moisturizer.",
    skin_type: "All Skin Types, Dehydrated",
    volume: "30 ml",
    image_url: "/assets/images/products/cat-face-serum.jpg",
    image_alt: "AUREVIA Glass Skin Hyaluronic Elixir hydrating serum",
    is_featured: 0,
    meta_title: "Glass Skin Hyaluronic Elixir | Hydrating Serum — AUREVIA",
    meta_description: "Deeply hydrate and plump dehydrated skin with AUREVIA Glass Skin Hyaluronic Elixir featuring polyglutamic acid.",
    meta_keywords: "hyaluronic acid serum, hydrating serum, glass skin drops, polyglutamic acid"
  },

  // SUNSCREENS (3)
  {
    name: "Invisible Silk SPF 50+ Fluid",
    slug: "invisible-silk-spf-50-fluid",
    category_slug: "sunscreens",
    price: 29.0,
    compare_at_price: 35.0,
    stock: 60,
    short_description: "Zero white-cast broad-spectrum PA++++ daily sunscreen fluid.",
    description: "Sun protection that feels like luxury skincare. Our Invisible Silk SPF 50+ Fluid glides on weightlessly with a soft velvet-dew finish, zero chalky residue, and zero eye sting—enriched with centella asiatica and vitamin E.",
    ingredients: "Aqua, Ethylhexyl Triazone, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Diethylamino Hydroxybenzoyl Hexyl Benzoate, Dibutyl Adipate, Glycerin, Niacinamide, Centella Asiatica Extract, Tocopherol.",
    how_to_use: "Apply two finger-lengths evenly across face, neck, and ears 15 minutes before sun exposure. Reapply every 2–3 hours outdoors.",
    skin_type: "All Skin Types",
    volume: "50 ml",
    image_url: "/assets/images/products/cat-sunscreen.jpg",
    image_alt: "AUREVIA Invisible Silk SPF 50+ sunscreen tube in soft cream and blush",
    is_featured: 1,
    meta_title: "Invisible Silk SPF 50+ Fluid | Zero White-Cast Sunscreen — AUREVIA",
    meta_description: "Protect your glow daily with AUREVIA Invisible Silk SPF 50+ PA++++ lightweight sunscreen with no white cast.",
    meta_keywords: "spf 50 sunscreen, invisible sunscreen, no white cast spf, daily sunscreen fluid"
  },
  {
    name: "Mineral Rose Tinted SPF 45",
    slug: "mineral-rose-tinted-spf-45",
    category_slug: "sunscreens",
    price: 33.0,
    compare_at_price: null,
    stock: 27,
    short_description: "Gentle non-nano zinc oxide sunscreen with a sheer rosy blur.",
    description: "Ideal for reactive and redness-prone skin, this 100% mineral SPF pairs non-nano zinc oxide with a universal sheer blush-beige tint that softens dullness and evens tone for an effortless no-makeup glow.",
    ingredients: "Zinc Oxide (18%), Aqua, Caprylic/Capric Triglyceride, Squalane, Glycerin, Polyglyceryl-3 Diisostearate, Iron Oxides, Bisabolol, Tocopherol, Rosa Damascena Extract.",
    how_to_use: "Shake well before use. Apply liberally as the final step of your morning skincare routine.",
    skin_type: "Sensitive, Dry, Normal",
    volume: "50 ml",
    image_url: "/assets/images/products/cat-sunscreen.jpg",
    image_alt: "AUREVIA Mineral Rose Tinted SPF 45 sunscreen for sensitive skin",
    is_featured: 0,
    meta_title: "Mineral Rose Tinted SPF 45 | Sensitive Skin Sunscreen — AUREVIA",
    meta_description: "Shield sensitive skin with AUREVIA Mineral Rose Tinted SPF 45 powered by non-nano zinc oxide and a sheer glow tint.",
    meta_keywords: "mineral sunscreen, tinted spf, zinc oxide sunscreen, sensitive skin spf"
  },
  {
    name: "Dew Mist SPF 35 Reapplication Spray",
    slug: "dew-mist-spf-35-reapplication-spray",
    category_slug: "sunscreens",
    price: 26.0,
    compare_at_price: null,
    stock: 34,
    short_description: "Ultra-fine rosewater UV mist designed for effortless reapplication over makeup.",
    description: "Never skip midday sun protection again. Our micro-fine Dew Mist SPF 35 refreshes makeup, cools overheated skin, and tops up UVA/UVB defense with a luminous botanical veil.",
    ingredients: "Aqua, Dicaprylyl Carbonate, Homosalate, Octocrylene, Butyl Methoxydibenzoylmethane, Glycerin, Rosa Damascena Flower Water, Aloe Barbadensis Juice, Tocopherol.",
    how_to_use: "Close eyes and mist generously from 20 cm away over face and neck every 2 hours while outdoors.",
    skin_type: "All Skin Types",
    volume: "75 ml",
    image_url: "/assets/images/products/cat-sunscreen.jpg",
    image_alt: "AUREVIA Dew Mist SPF 35 reapplication sunscreen mist",
    is_featured: 0,
    meta_title: "Dew Mist SPF 35 Spray | Over-Makeup Sunscreen — AUREVIA",
    meta_description: "Easily reapply sun protection over makeup with AUREVIA Dew Mist SPF 35 fine rosewater UV mist.",
    meta_keywords: "sunscreen mist, spf spray over makeup, reapplication sunscreen, hydrating spf"
  },

  // LIP CARE (3)
  {
    name: "Peptide Satin Lip Treatment",
    slug: "peptide-satin-lip-treatment",
    category_slug: "lip-care",
    price: 18.0,
    compare_at_price: 22.0,
    stock: 65,
    short_description: "Plumping glossy lip balm with peptides, shea butter, and rose-hip oil.",
    description: "Cushion dry, flaky lips in mirror-like comfort without stickiness. Formulated with biomimetic peptides, cupuaçu butter, and a delicate whisper of blush rose tint for naturally fuller, healthier-looking lips.",
    ingredients: "Hydrogenated Polyisobutene, Butyrospermum Parkii Butter, Theobroma Grandiflorum Seed Butter, Simmondsia Chinensis Seed Oil, Palmitoyl Tripeptide-1, Tocopherol, Rosa Canina Fruit Oil.",
    how_to_use: "Swipe across bare lips throughout the day or layer softly over your favorite lip liner.",
    skin_type: "All Lip Types",
    volume: "12 ml",
    image_url: "/assets/images/products/cat-lip-care.svg",
    image_alt: "AUREVIA Peptide Satin Lip Treatment glossy blush balm tube",
    is_featured: 1,
    meta_title: "Peptide Satin Lip Treatment | Glossy Peptide Lip Balm — AUREVIA",
    meta_description: "Hydrate and visibly plump lips with AUREVIA Peptide Satin Lip Treatment made with peptides and cupuacu butter.",
    meta_keywords: "peptide lip balm, hydrating lip treatment, rose lip gloss balm, dry lips care"
  },
  {
    name: "Velvet Berry Lip Sleeping Mask",
    slug: "velvet-berry-lip-sleeping-mask",
    category_slug: "lip-care",
    price: 21.0,
    compare_at_price: null,
    stock: 40,
    short_description: "Overnight melting berry-antioxidant mask for silky morning lips.",
    description: "Wake up to soft, smooth, kissable lips. Powered by cranberry, raspberry seed oil, and hyaluronic filling spheres, this cushiony overnight balm seals in moisture all night long.",
    ingredients: "Diisostearyl Malate, Butyrospermum Parkii Butter, Rubus Idaeus Seed Oil, Vaccinium Macrocarpon Seed Oil, Sodium Hyaluronate, Cera Alba (Synthetic), Tocopherol.",
    how_to_use: "Apply a generous coat before bed and wipe away gently with a warm tissue in the morning.",
    skin_type: "Dry, Chapped Lips",
    volume: "18 g",
    image_url: "/assets/images/products/cat-lip-care.svg",
    image_alt: "AUREVIA Velvet Berry Lip Sleeping Mask luxury pastel jar",
    is_featured: 0,
    meta_title: "Velvet Berry Lip Sleeping Mask | Overnight Lip Care — AUREVIA",
    meta_description: "Restore dry lips overnight with AUREVIA Velvet Berry Lip Sleeping Mask enriched with antioxidant berry oils.",
    meta_keywords: "lip sleeping mask, overnight lip balm, berry lip mask, chapped lips"
  },
  {
    name: "Rose Quartz Tinted Lip Oil",
    slug: "rose-quartz-tinted-lip-oil",
    category_slug: "lip-care",
    price: 20.0,
    compare_at_price: null,
    stock: 47,
    short_description: "Sheer petal-pink botanical lip oil with glass-like shine.",
    description: "A weightless fusion of cold-pressed sweet cherry oil, squalane, and vitamin E that drenches lips in lasting softness and a flattering sheer rose-quartz sheen.",
    ingredients: "Squalane, Prunus Avium Seed Oil, Simmondsia Chinensis Seed Oil, Camellia Oleifera Seed Oil, Tocopheryl Acetate, CI 15850, Natural Aroma.",
    how_to_use: "Glide the plush doe-foot applicator across lips whenever you crave instant shine and nourishment.",
    skin_type: "All Lip Types",
    volume: "6 ml",
    image_url: "/assets/images/products/cat-lip-care.svg",
    image_alt: "AUREVIA Rose Quartz Tinted Lip Oil glass bottle with rose-gold cap",
    is_featured: 0,
    meta_title: "Rose Quartz Tinted Lip Oil | Sheer Pink Lip Oil — AUREVIA",
    meta_description: "Add glass-like rose shine and deep moisture with AUREVIA Rose Quartz Tinted Lip Oil infused with squalane.",
    meta_keywords: "tinted lip oil, rose quartz lip oil, hydrating lip gloss, botanical lip oil"
  },

  // BODY CARE (3)
  {
    name: "Cashmere Silk Body Lotion",
    slug: "cashmere-silk-body-lotion",
    category_slug: "body-care",
    price: 30.0,
    compare_at_price: 36.0,
    stock: 38,
    short_description: "Fast-absorbing floral-cream body lotion with niacinamide and shea.",
    description: "Give your body the same elevated skincare you give your face. Our Cashmere Silk Body Lotion blends brightening niacinamide, omega-rich sweet almond oil, and whisper-soft white rose & vanilla notes for 48-hour satin smoothness.",
    ingredients: "Aqua, Glycerin, Butyrospermum Parkii Butter, Prunus Amygdalus Dulcis Oil, Niacinamide, Cetearyl Olivate, Sorbitan Olivate, Panthenol, Tocopherol, Rosa Alba Extract.",
    how_to_use: "Smooth generously onto damp skin immediately after showering to seal in hydration.",
    skin_type: "All Skin Types, Dry",
    volume: "250 ml",
    image_url: "/assets/images/products/cat-body-care.svg",
    image_alt: "AUREVIA Cashmere Silk Body Lotion in minimalist cream pump bottle",
    is_featured: 1,
    meta_title: "Cashmere Silk Body Lotion | Hydrating Body Care — AUREVIA",
    meta_description: "Soften and brighten skin with AUREVIA Cashmere Silk Body Lotion infused with niacinamide, shea butter, and almond oil.",
    meta_keywords: "hydrating body lotion, niacinamide body cream, luxury body care, silky skin lotion"
  },
  {
    name: "Pink Quartz Sugar Body Polish",
    slug: "pink-quartz-sugar-body-polish",
    category_slug: "body-care",
    price: 28.0,
    compare_at_price: null,
    stock: 25,
    short_description: "Fine exfoliating cane sugar & rosehip oil polish for luminous skin.",
    description: "Buff away dull, rough texture with ultra-fine pink sugar crystals suspended in whipped rosehip and jojoba oils. Rinses cleanly to reveal radiant, velvet-soft limbs with no slippery residue.",
    ingredients: "Sucrose, Prunus Amygdalus Dulcis Oil, Butyrospermum Parkii Butter, Rosa Canina Fruit Oil, Simmondsia Chinensis Seed Oil, Tocopherol, Kaolin, Montmorillonite (Pink Clay).",
    how_to_use: "Massage onto damp skin in the shower 2–3 times weekly using circular motions, then rinse thoroughly.",
    skin_type: "Normal, Dry, Dull",
    volume: "220 g",
    image_url: "/assets/images/products/cat-body-care.svg",
    image_alt: "AUREVIA Pink Quartz Sugar Body Polish pastel skincare jar",
    is_featured: 0,
    meta_title: "Pink Quartz Sugar Body Polish | Exfoliating Scrub — AUREVIA",
    meta_description: "Reveal silky glowing skin with AUREVIA Pink Quartz Sugar Body Polish made with fine cane sugar and rosehip oil.",
    meta_keywords: "sugar body scrub, pink clay body polish, exfoliating body care, glowing skin scrub"
  },
  {
    name: "Botanical Glow Dry Body Oil",
    slug: "botanical-glow-dry-body-oil",
    category_slug: "body-care",
    price: 35.0,
    compare_at_price: 42.0,
    stock: 30,
    short_description: "Featherlight shimmering dry oil blend with camellia, rosehip, and squalane.",
    description: "Dress shoulders, collarbones, and legs in a soft sunlit sheen. This fast-absorbing dry oil sinks in effortlessly with zero heaviness while locking in deep botanical nourishment.",
    ingredients: "Caprylic/Capric Triglyceride, Squalane, Camellia Japonica Seed Oil, Rosa Canina Fruit Oil, Prunus Armeniaca Kernel Oil, Tocopherol, Natural Botanical Fragrance.",
    how_to_use: "Mist onto warm skin after bathing or apply a few drops directly to arms and legs for an instant luminous finish.",
    skin_type: "All Skin Types",
    volume: "100 ml",
    image_url: "/assets/images/products/cat-body-care.svg",
    image_alt: "AUREVIA Botanical Glow Dry Body Oil glass bottle with rose-gold pump",
    is_featured: 0,
    meta_title: "Botanical Glow Dry Body Oil | Luminous Body Oil — AUREVIA",
    meta_description: "Nourish and illuminate skin with AUREVIA Botanical Glow Dry Body Oil containing camellia oil and squalane.",
    meta_keywords: "dry body oil, glowing body oil, camellia oil, luxury skincare oil"
  }
];

const BLOGS = [
  {
    title: "Daily Skincare Routine for Healthy Skin",
    slug: "daily-skincare-routine-for-healthy-skin",
    category: "Routine Guides",
    read_time: "6 min read",
    author: "Dr. Meera Nair, Skincare Advisor",
    image_url: "/assets/images/blogs/blog-routine.jpg",
    image_alt: "Minimal morning and evening skincare routine flatlay with pastel pink bottles",
    excerpt: "Consistency beats complexity. Build a calming morning and evening skincare ritual in four simple, dermatologist-inspired steps tailored to lasting radiance.",
    meta_title: "Daily Skincare Routine for Healthy Skin | Morning & Night Guide — AUREVIA",
    meta_description: "Learn the ideal step-by-step morning and night daily skincare routine for healthy, hydrated, glowing skin using gentle cleansers, serums, moisturizers, and SPF.",
    meta_keywords: "daily skincare routine, morning skincare steps, night skincare routine, healthy skin guide, AUREVIA blog",
    content: `
      <p>Great skin is rarely the result of a ten-step miracle product. More often, it is built quietly through a thoughtful, consistent <strong>daily skincare routine</strong> that respects your skin barrier morning and night.</p>
      <h2>Why Consistency Matters More Than Trend-Chasing</h2>
      <p>Your skin renews itself roughly every 28 to 40 days. Switching actives too rapidly can weaken the lipid barrier, leading to redness, dryness, and breakouts. Starting with gentle, well-formulated essentials allows your complexion to calm down and flourish.</p>
      <h2>The Effortless Morning Routine (AM)</h2>
      <p>In the morning, your goal is hydration and defense against UV rays, pollution, and oxidative stress.</p>
      <ul>
        <li><strong>Step 1 — Gentle Cleanse:</strong> Start with a pH-balanced wash like our <a href="/product/rosewater-velvet-gel-cleanser">Rosewater Velvet Gel Cleanser</a> to lift overnight oils without stripping softness.</li>
        <li><strong>Step 2 — Antioxidant Serum:</strong> Press 3–4 drops of <a href="/product/lumi-glow-vitamin-c-15-serum">Lumi-Glow Vitamin C 15% Serum</a> onto dry skin to brighten tone and shield against free radicals.</li>
        <li><strong>Step 3 — Lightweight Moisturizer:</strong> Seal in bounce with <a href="/product/peony-hydra-dew-gel-cream">Peony Hydra-Dew Gel Cream</a> or <a href="/product/velvet-ceramide-cloud-cream">Velvet Ceramide Cloud Cream</a> if your skin feels dry.</li>
        <li><strong>Step 4 — Broad-Spectrum Sunscreen:</strong> Never skip SPF. Apply two finger-lengths of <a href="/product/invisible-silk-spf-50-fluid">Invisible Silk SPF 50+ Fluid</a> as your final step.</li>
      </ul>
      <h2>The Restorative Evening Routine (PM)</h2>
      <p>At night, skin shifts into repair mode. Focus on clearing the day away and replenishing lost lipids.</p>
      <ul>
        <li><strong>Step 1 — Thorough Cleanse:</strong> Massage your cleanser for a full 45 seconds to dissolve sunscreen and daily dust. Dry skin loves <a href="/product/honey-camellia-cream-cleanser">Honey Camellia Cream Cleanser</a>.</li>
        <li><strong>Step 2 — Targeted Treatment:</strong> Alternate soothing <a href="/product/hydro-plump-niacinamide-10-drops">Hydro-Plump Niacinamide 10% Drops</a> with hydrating <a href="/product/glass-skin-hyaluronic-elixir">Glass Skin Hyaluronic Elixir</a>.</li>
        <li><strong>Step 3 — Deep Barrier Cream:</strong> Lock in overnight renewal using <a href="/product/silk-peptide-night-recovery-balm">Silk Peptide Night Recovery Balm</a>.</li>
        <li><strong>Step 4 — Lip Comfort:</strong> Finish with <a href="/product/velvet-berry-lip-sleeping-mask">Velvet Berry Lip Sleeping Mask</a> for pillow-soft lips by morning.</li>
      </ul>
      <h3>Final Thought</h3>
      <p>Treat your skincare routine like five quiet minutes of self-confidence every day. Explore our full curated range in the <a href="/shop">AUREVIA Shop</a> and listen to what your skin asks for across changing seasons.</p>
    `
  },
  {
    title: "How to Choose the Right Face Serum",
    slug: "how-to-choose-the-right-face-serum",
    category: "Ingredient Spotlight",
    read_time: "5 min read",
    author: "AUREVIA Editorial Team",
    image_url: "/assets/images/blogs/blog-serum.jpg",
    image_alt: "Close-up of rose-gold glass dropper dispensing golden hydrating face serum",
    excerpt: "Vitamin C, niacinamide, or hyaluronic acid? Decode concentrated skincare actives so you can confidently match the perfect serum to your skin goals.",
    meta_title: "How to Choose the Right Face Serum for Your Skin Type — AUREVIA",
    meta_description: "Confused by skincare actives? Discover how to choose the right face serum—Vitamin C, Niacinamide, or Hyaluronic Acid—for brightening, pores, and hydration.",
    meta_keywords: "how to choose face serum, vitamin c vs niacinamide, hyaluronic acid serum guide, best serum for glowing skin",
    content: `
      <p>Face serums are the precision workhorses of skincare. Because they contain smaller molecules and higher concentrations of active ingredients than traditional creams, they absorb deeply to address specific goals such as dullness, dehydration, or uneven texture.</p>
      <h2>Step 1: Identify Your Primary Skin Goal</h2>
      <p>Rather than layering five serums at once, select one primary concern per routine for noticeable, irritation-free progress.</p>
      <h3>For Dullness &amp; Uneven Tone: Vitamin C</h3>
      <p>If your complexion looks tired or you want to soften post-blemish marks, reach for stabilized Vitamin C paired with ferulic acid. Our <a href="/product/lumi-glow-vitamin-c-15-serum">Lumi-Glow Vitamin C 15% Serum</a> brightens visibly and doubles as morning environmental protection beneath SPF.</p>
      <h3>For Enlarged Pores, Redness &amp; Oiliness: Niacinamide</h3>
      <p>Vitamin B3 is a universal multitasker. At 10% paired with zinc PCA, <a href="/product/hydro-plump-niacinamide-10-drops">Hydro-Plump Niacinamide 10% Drops</a> regulates excess shine, calms blotchiness, and refines skin texture morning or night.</p>
      <h3>For Tightness, Fine Lines &amp; Dehydration: Hyaluronic Acid</h3>
      <p>Dehydrated skin lacks water—not necessarily oil. Multi-weight hyaluronic acid draws moisture into the epidermis for immediate bounce. Apply <a href="/product/glass-skin-hyaluronic-elixir">Glass Skin Hyaluronic Elixir</a> onto slightly damp skin, then seal it with a ceramide moisturizer.</p>
      <h2>Step 2: Layer From Thinnest to Thickest</h2>
      <p>Always apply water-light serums right after cleansing and before heavier moisturizers or oils. Waiting 30 seconds between layers helps actives settle cleanly without pilling.</p>
      <p>Ready to personalize your glow? Browse our targeted collection of <a href="/shop?category=face-serums">AUREVIA Face Serums</a> crafted without harsh drying alcohols.</p>
    `
  },
  {
    title: "Importance of Sunscreen in Daily Skincare",
    slug: "importance-of-sunscreen-in-daily-skincare",
    category: "Sun Protection",
    read_time: "5 min read",
    author: "Dr. Meera Nair, Skincare Advisor",
    image_url: "/assets/images/blogs/blog-sunscreen.jpg",
    image_alt: "Sun-dappled cream aesthetic showing SPF sunscreen bottle and soft shadow leaves",
    excerpt: "Even on cloudy days and indoors near windows, daily broad-spectrum SPF is the single most effective step for healthy, luminous, youthful-looking skin.",
    meta_title: "Importance of Sunscreen in Daily Skincare | SPF 50+ Guide — AUREVIA",
    meta_description: "Discover why daily broad-spectrum sunscreen is essential for preventing premature aging, hyperpigmentation, and UV damage—even indoors or on cloudy days.",
    meta_keywords: "importance of sunscreen, daily spf skincare, broad spectrum sunscreen, prevent dark spots, uva uvb protection",
    content: `
      <p>If there is one non-negotiable product dermatologists agree upon worldwide, it is <strong>daily sunscreen</strong>. No serum, mask, or luxury cream can outperform consistent UV protection when it comes to preserving smooth, even, radiant skin.</p>
      <h2>Understanding UVA vs. UVB Rays</h2>
      <p>Sunlight reaches your skin through two main types of ultraviolet radiation:</p>
      <ul>
        <li><strong>UVA rays (Aging):</strong> Present from sunrise to sunset all year round, UVA rays penetrate clouds and glass windows, gradually breaking down collagen and deepening pigmentation.</li>
        <li><strong>UVB rays (Burning):</strong> Strongest midday, UVB rays cause visible redness, sunburn, and surface barrier stress.</li>
      </ul>
      <p>Choosing a <em>broad-spectrum SPF 50+ PA++++</em> formula protects you against both.</p>
      <h2>How Much Sunscreen Should You Actually Apply?</h2>
      <p>Most people apply less than half the tested amount needed to achieve the labeled SPF. Use the simple <strong>two-finger rule</strong>: squeeze two thin lines of sunscreen down your index and middle fingers to cover your face, neck, and ears generously.</p>
      <h2>Finding an SPF You Will Love Wearing</h2>
      <p>The best sunscreen is the one you genuinely look forward to using every morning:</p>
      <ul>
        <li>For invisible everyday wear with zero white cast, try <a href="/product/invisible-silk-spf-50-fluid">Invisible Silk SPF 50+ Fluid</a>.</li>
        <li>For reactive or sensitive skin seeking a sheer complexion blur, choose <a href="/product/mineral-rose-tinted-spf-45">Mineral Rose Tinted SPF 45</a>.</li>
        <li>For effortless midday touch-ups right over makeup, spritz <a href="/product/dew-mist-spf-35-reapplication-spray">Dew Mist SPF 35 Reapplication Spray</a>.</li>
      </ul>
      <p>Explore every lightweight texture inside our <a href="/shop?category=sunscreens">Sunscreens collection</a> and turn protection into your favorite morning ritual.</p>
    `
  },
  {
    title: "Tips for Maintaining Healthy and Glowing Skin",
    slug: "tips-for-maintaining-healthy-and-glowing-skin",
    category: "Beauty Wellness",
    read_time: "6 min read",
    author: "AUREVIA Editorial Team",
    image_url: "/assets/images/blogs/blog-glow.jpg",
    image_alt: "Radiant skincare wellness scene with rosewater, soft cream towel, and botanical petals",
    excerpt: "True luminosity begins with barrier care, hydration, mindful rest, and gentle daily habits. Here are seven practical tips for naturally glowing skin.",
    meta_title: "Tips for Maintaining Healthy and Glowing Skin Naturally — AUREVIA",
    meta_description: "Discover 7 science-backed skincare and lifestyle tips for maintaining naturally healthy, hydrated, and glowing skin every day.",
    meta_keywords: "glowing skin tips, healthy skin habits, natural glow skincare, radiant skin routine, barrier care",
    content: `
      <p>A lasting, lit-from-within glow has nothing to do with harsh scrubs or aggressive stripping. It comes from calm, well-hydrated skin cells reflecting light evenly—paired with mindful habits that support your body from the inside out.</p>
      <h2>1. Protect Your Moisture Barrier First</h2>
      <p>Over-exfoliating is the fastest route to dullness and sensitivity. Stick to gentle cleansers and rebuild lipids with ceramides found in our <a href="/product/velvet-ceramide-cloud-cream">Velvet Ceramide Cloud Cream</a>.</p>
      <h2>2. Hydrate in Layers</h2>
      <p>Drink plenty of water throughout the day, and hydrate topically by applying <a href="/product/glass-skin-hyaluronic-elixir">Glass Skin Hyaluronic Elixir</a> onto damp skin before sealing with cream.</p>
      <h2>3. Never Forget Your Lips &amp; Body</h2>
      <p>Glow does not stop at the jawline. Buff away dryness weekly with <a href="/product/pink-quartz-sugar-body-polish">Pink Quartz Sugar Body Polish</a>, nourish limbs with <a href="/product/cashmere-silk-body-lotion">Cashmere Silk Body Lotion</a>, and keep lips glossy with <a href="/product/peptide-satin-lip-treatment">Peptide Satin Lip Treatment</a>.</p>
      <h2>4. Prioritize Restorative Sleep</h2>
      <p>During deep sleep, blood flow to the skin increases and cellular repair peaks. Pairing a clean silk pillowcase with <a href="/product/silk-peptide-night-recovery-balm">Silk Peptide Night Recovery Balm</a> helps you wake up noticeably refreshed.</p>
      <h2>5. Use Lukewarm Water—Never Hot</h2>
      <p>Steaming hot water strips away natural protective oils. Always rinse your face with gentle lukewarm water and pat dry softly with a clean towel.</p>
      <h2>6. Wear Antioxidant Support + SPF Daily</h2>
      <p>Combining <a href="/product/lumi-glow-vitamin-c-15-serum">Lumi-Glow Vitamin C 15% Serum</a> with <a href="/product/invisible-silk-spf-50-fluid">Invisible Silk SPF 50+ Fluid</a> keeps your complexion bright and resilient season after season.</p>
      <h2>7. Keep Your Routine Kind &amp; Consistent</h2>
      <p>Small daily rituals add up to extraordinary confidence. Discover gentle beauty essentials across the <a href="/shop">AUREVIA storefront</a>.</p>
    `
  },
  {
    title: "How to Choose the Right Moisturizer for Your Skin",
    slug: "how-to-choose-the-right-moisturizer-for-your-skin",
    category: "Skincare Basics",
    read_time: "5 min read",
    author: "AUREVIA Editorial Team",
    image_url: "/assets/images/blogs/blog-moisturizer.jpg",
    image_alt: "Whipped cream moisturizer texture beside a minimalist frosted skincare jar",
    excerpt: "Gel-cream, ceramide whip, or rich recovery balm? Find the ideal moisturizer texture for oily, dry, combination, or sensitive skin types.",
    meta_title: "How to Choose the Right Moisturizer for Your Skin Type — AUREVIA",
    meta_description: "Oily, dry, combination, or sensitive? Learn how to choose the perfect moisturizer texture and ingredients to lock in balanced hydration.",
    meta_keywords: "how to choose moisturizer, best moisturizer for dry skin, gel moisturizer for oily skin, ceramide cream guide",
    content: `
      <p>Every skin type—yes, even oily and blemish-prone skin—needs a thoughtfully matched moisturizer. The secret lies in choosing the right balance of <strong>humectants</strong> (water magnets), <strong>emollients</strong> (softeners), and <strong>occlusives</strong> (protective sealants).</p>
      <h2>Moisturizers for Oily &amp; Combination Skin</h2>
      <p>If your T-zone gets shiny by midday, avoid heavy mineral waxes and look for oil-free gel-creams powered by hyaluronic acid, glycerin, and soothing botanicals. Our <a href="/product/peony-hydra-dew-gel-cream">Peony Hydra-Dew Gel Cream</a> absorbs cleanly with a cool, breathable finish.</p>
      <h2>Moisturizers for Dry &amp; Sensitive Skin</h2>
      <p>Tightness, flaking, or redness signal that your barrier craves replenishing ceramides and fatty acids. Choose a cushiony cream such as <a href="/product/velvet-ceramide-cloud-cream">Velvet Ceramide Cloud Cream</a>, packed with 5 skin-identical ceramides and gentle plant squalane.</p>
      <h2>Moisturizers for Overnight Repair &amp; Mature Skin</h2>
      <p>As cell turnover naturally slows, evening hydration becomes even more rewarding. Layer <a href="/product/silk-peptide-night-recovery-balm">Silk Peptide Night Recovery Balm</a>—enriched with peptides and botanical bakuchiol—as the final cocooning step before bed.</p>
      <h2>Bonus Tip: Adjust With the Seasons</h2>
      <p>Many people thrive on a lightweight gel moisturizer in humid summers and a richer ceramide cream in crisp winter air. Check out our complete <a href="/shop?category=moisturizers">Moisturizers collection</a> to find your seasonal match.</p>
    `
  }
];

function seedDatabase() {
  const db = getDb();

  const insertAdmin = db.prepare(`
    INSERT INTO admins (name, email, password_hash, role)
    VALUES (?, ?, ?, 'superadmin')
    ON CONFLICT(email) DO NOTHING
  `);
  insertAdmin.run(
    defaultAdmin.name,
    defaultAdmin.email,
    hashPassword(defaultAdmin.password)
  );

  const insertCategory = db.prepare(`
    INSERT INTO categories (name, slug, description, image_url)
    VALUES (@name, @slug, @description, @image_url)
    ON CONFLICT(slug) DO NOTHING
  `);

  const categoryTx = db.transaction((items) => {
    for (const c of items) insertCategory.run(c);
  });
  categoryTx(CATEGORIES);

  const categoryRows = db.prepare("SELECT id, slug FROM categories").all();
  const categoryMap = Object.fromEntries(categoryRows.map((c) => [c.slug, c.id]));

  const insertProduct = db.prepare(`
    INSERT INTO products (
      name, slug, category_id, price, compare_at_price, stock,
      short_description, description, ingredients, how_to_use,
      skin_type, volume, image_url, image_alt, is_featured, is_active,
      meta_title, meta_description, meta_keywords
    ) VALUES (
      @name, @slug, @category_id, @price, @compare_at_price, @stock,
      @short_description, @description, @ingredients, @how_to_use,
      @skin_type, @volume, @image_url, @image_alt, @is_featured, 1,
      @meta_title, @meta_description, @meta_keywords
    )
    ON CONFLICT(slug) DO NOTHING
  `);

  const productTx = db.transaction((items) => {
    for (const p of items) {
      const category_id = categoryMap[p.category_slug];
      if (!category_id) continue;
      insertProduct.run({ ...p, category_id });
    }
  });
  productTx(PRODUCTS);

  const insertBlog = db.prepare(`
    INSERT INTO blogs (
      title, slug, excerpt, content, author, category, read_time,
      image_url, image_alt, meta_title, meta_description, meta_keywords, is_published
    ) VALUES (
      @title, @slug, @excerpt, @content, @author, @category, @read_time,
      @image_url, @image_alt, @meta_title, @meta_description, @meta_keywords, 1
    )
    ON CONFLICT(slug) DO NOTHING
  `);

  const blogTx = db.transaction((items) => {
    for (const b of items) insertBlog.run(b);
  });
  blogTx(BLOGS);

  console.log("[AUREVIA Seed] Database initialized and seeded successfully.");
}

module.exports = { seedDatabase };
