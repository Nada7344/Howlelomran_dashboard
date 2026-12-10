// English text for the seeded records, taken from the English on the original static site
// (index.html and Works/works.html). Matched to the Arabic records by slug, section type, and position.
// The backfill in current-content.seed.js fills only EMPTY English fields, so edits made in the dashboard are kept.

export const EN_SETTINGS = Object.freeze({
    companyNameEn: "Hawal Al-Omran Contracting",
    addressEn: "Makkah Al-Mukarramah - Third Ring Road - Al-Khalidiyah - Mashariq Tower - Fifth Floor - Office 504",
    "defaultSeo.titleTemplateEn": "%s | Hawal Al-Omran Contracting",
    // Same wording as the English hero text of the original site.
    "defaultSeo.descriptionEn": "Hawal Al-Omran Contracting — your trusted partner for engineering excellence. We provide integrated construction solutions with the highest quality standards.",
    "defaultSeo.keywordsEn": "Hawal Al-Omran, construction company Makkah, general contracting, foundation works, architectural finishes, infrastructure, steel structures, MEP, Saudi Arabia",
});

// English alt text for the seeded images, keyed by the Arabic alt text they already have.
// The backfill fills the English alt of a Media record or a section image only when it is empty.
export const EN_IMAGE_ALTS = Object.freeze({
    // Services
    "أعمال الأساسات": "Foundation works",
    "التشطيبات المعمارية": "Architectural finishes",
    "البنية التحتية": "Infrastructure works",
    "المباني السكنية": "Residential buildings",
    "المشاريع التجارية": "Commercial projects",
    "الصيانة والترميم": "Maintenance and restoration",
    "الحفريات والردم": "Excavation and backfilling",
    "الهياكل المعدنية": "Steel structures",
    "الأعمال الكهربائية (MEP)": "Electrical works (MEP)",
    "أعمال الخرسانة": "Concrete works",
    "تنسيق الحدائق": "Landscape design",
    "تبليط وفرش الأسفلت": "Asphalt paving and laying",
    // Projects
    "قواعد خرسانية لمجمع سكني": "Concrete foundations for a residential complex",
    "فيلا مودرن - تشطيب سوبر لوكس": "Modern villa - super luxury finish",
    "شبكات صرف صحي ومياه": "Sewage and water networks",
    "مجمع سكني متكامل - تشييد": "Integrated residential complex - construction",
    "برج إداري - واجهات زجاجية": "Office tower - glass facades",
    "مستودع صناعي عالي المساحة": "Large-area industrial warehouse",
    "أعمال حفر وتسوية": "Excavation and leveling works",
    "لوحات توزيع رئيسية": "Main distribution panels",
    "تنسيق حدائق قصر": "Palace garden landscaping",
    // Home page sections
    "صورة عن الشركة": "About the company",
    "السلامة والجودة": "Safety and quality",
    "شعار حول العمران": "Hawal Al-Omran logo",
});

export const EN_CATEGORIES = Object.freeze({
    foundations: "Foundations",
    finishing: "Finishing",
    infrastructure: "Infrastructure",
    residential: "Residential",
    commercial: "Commercial",
    steel: "Steel",
    excavation: "Excavation",
    electrical: "Electrical",
    landscape: "Landscape",
});

export const EN_SERVICES = Object.freeze({
    "foundations": { title: "Foundation Works", description: "Specialized structural foundations and reinforced concrete casting." },
    "finishing": { title: "Architectural Finishes", description: "Premium interior and exterior finishing solutions." },
    "infrastructure": { title: "Infrastructure", description: "Construction of roads, sewage, and water networks." },
    "residential-buildings": { title: "Residential Buildings", description: "Modern villas and residential complexes." },
    "commercial-projects": { title: "Commercial Projects", description: "Office towers and commercial complexes." },
    "maintenance-restoration": { title: "Maintenance & Restoration", description: "Comprehensive maintenance and restoration works." },
    "excavation-backfill": { title: "Excavation & Backfilling", description: "Large mechanical excavation and land leveling." },
    "steel-structures": { title: "Steel Structures", description: "Design and construction of steel structures." },
    "electrical-mep": { title: "Electrical Works (MEP)", description: "Electrical installations and lighting systems." },
    "concrete-works": { title: "Concrete Works", description: "Concrete pouring for columns and ceilings." },
    "landscaping": { title: "Landscape Design", description: "Design of green spaces and irrigation systems." },
    "asphalt-paving": { title: "Asphalt & Paving", description: "Asphalt layers and interlocking pavement." },
});

export const EN_PROJECTS = Object.freeze({
    "foundation-concrete-residential": {
        title: "Concrete Bases for Residential Complex",
        description: "Execution of reinforced bases and foundation transfers using lab-approved concrete to ensure structural load bearing capacity.",
        location: "Riyadh, KSA",
    },
    "villa-finishing-super-lux": {
        title: "Modern Villa - Super Luxury Finish",
        description: "Full application of interior and exterior finishes including gypsum board, Italian paints, and natural marble.",
        location: "Jeddah, KSA",
    },
    "sewage-and-water-networks": {
        title: "Sewage & Water Networks",
        description: "Underground network extension for a new plan including PVC pipes and concrete for inspection chambers.",
        location: "Dammam, KSA",
    },
    "residential-complex-construction": {
        title: "Integrated Residential Complex",
        description: "Full structural execution for 6 duplex villas with services and internal roads.",
        location: "Riyadh, KSA",
    },
    "office-tower-glass-facades": {
        title: "Office Tower - Glass Facades",
        description: "Installation of curtain wall facades and aluminum fittings for a 10-story commercial building.",
        location: "Al Khobar, KSA",
    },
    "industrial-warehouse": {
        title: "High-Capacity Industrial Warehouse",
        description: "Manufacturing and installation of heavy steel structures over 5000 sqm with thermal insulation.",
        location: "Jeddah, KSA",
    },
    "excavation-and-leveling": {
        title: "Excavation & Leveling Works",
        description: "Using heavy equipment to excavate a 10,000 sqm site and leveling the ground for construction start.",
        location: "Riyadh, KSA",
    },
    "main-distribution-boards": {
        title: "Main Distribution Panels",
        description: "Electrical grounding for a commercial complex including installation of MDPs and underground extensions.",
        location: "Jeddah, KSA",
    },
    "palace-gardens-landscape": {
        title: "Palace Garden Landscaping",
        description: "Design and execution of extensive gardens with drip irrigation system and artificial lake creation.",
        location: "Riyadh, KSA",
    },
});

// Home page sections by type. Items and buttons are matched by position, as they are seeded in this order.
export const EN_HOME_SECTIONS = Object.freeze({
    hero: {
        content: "Leading Construction Company in Mecca",
        title: "We Build *The Future* By a Distinguished Engineering Team",
        body: "Hawal Al-Omran Contracting — your trusted partner for engineering excellence. We provide integrated construction solutions with the highest quality standards.",
        buttons: ["Call Us Now", "Our Services"],
        items: [
            { title: "Engineering Vision", body: "Quality . Safety . Commitment" },
            { title: "Precision Design" },
            { title: "Safety Standards" },
            { title: "Distinguished engineering staff" },
        ],
    },
    about: {
        content: "About Us",
        title: "Our Vision *Goes Beyond* Construction",
        body: "Hawal Al-Omran Contracting is not just a construction company, but a strategic partner in the Kingdom's renaissance. We believe every brick we lay is a building block of a bright future.\n\nWe combine the rich heritage of Saudi construction with the latest global technologies, ensuring achievements that touch the sky with unmatched quality.",
        items: [
            { body: "Trust & Safety" },
            { title: "Government Certified License" },
            { title: "Saudi Engineering Staff" },
            { title: "Full Works Warranty" },
            { title: "Strict Schedule Commitment" },
        ],
    },
    article: {
        content: "Articles & Vision",
        title: "Construction: *Building Trust*",
        body: "No society can thrive without a solid foundation of infrastructure and construction. Contracting is not just mortar — it is the engine that drives economic and social development.\n\nIn this context, Hawal Al-Omran Contracting stands out as a role model in the Saudi market, viewing every project as a trust that must be fulfilled with the highest degree of excellence.",
        items: [
            { title: "Trust & Safety Standards", body: "At Hawal Al-Omran, trust is not just a slogan — it is a daily practice. We guarantee the safety of our structures through the use of the finest materials." },
            { body: "Quality Commitment" },
            { title: "Full Transparency in Execution" },
            { title: "International Safety Standards (HSE)" },
            { title: "Certified Engineering Cadres" },
            { title: "Post-Delivery Guarantee" },
        ],
    },
    why: {
        content: "Why Choose Us?",
        title: "Our Quality *Standards* Are Our Foundation",
        body: "In the contracting world, details make the difference. We don't just build — we create added value for every project.",
        items: [
            { title: "World-Class Quality", body: "Materials and specs that accept no competition." },
            { title: "On-Time Delivery", body: "Strict adherence to timelines." },
            { title: "Safety First", body: "Strict application of safety standards." },
            { title: "Competitive Prices", body: "Real value for every riyal." },
        ],
    },
    contact: {
        content: "Contact Us",
        title: "Start Your Project *Now*",
    },
});
