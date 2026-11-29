import type { StartupInput, ValidationSession } from "@/types/validation";
import { generateAllScenarios } from "@/lib/financial/calculations";
import { calculateValidationScore } from "@/lib/scoring/scoring-engine";

export const EXAMPLE_STARTUP_IDEAS: StartupInput[] = [
  {
    startupName: "KhaanaSave",
    startupIdea: "AI-powered food waste marketplace",
    shortDescription:
      "Connects bakeries, restaurants, and supermarkets with local consumers to sell surplus fresh food at 40-60% off before closing hours using AI demand forecasting.",
    industry: "FoodTech & Sustainability",
    targetAudience: "Urban students, young professionals, and local F&B outlets",
    country: "India",
    city: "Indore",
    businessModel: "Marketplace Commission (18% per rescued order)",
    estimatedInitialInvestment: 18000,
    preferredPricing: 4,
    currentStage: "Prototype",
  },
  {
    startupName: "SocraticAI",
    startupIdea: "Affordable AI tutor for students",
    shortDescription:
      "Multilingual adaptive AI tutor for high-school and college STEM students with step-by-step Socratic guidance, exam prep, and offline-first mobile sync.",
    industry: "EdTech",
    targetAudience: "Tier-2 & Tier-3 high school and undergraduate students",
    country: "India",
    city: "Pune",
    businessModel: "Freemium + Monthly Subscription",
    estimatedInitialInvestment: 15000,
    preferredPricing: 6,
    currentStage: "Idea",
  },
  {
    startupName: "FixLocal",
    startupIdea: "Local home services marketplace",
    shortDescription:
      "Verified hyperlocal marketplace for plumbing, electrical, and appliance repair with transparent upfront pricing and 90-minute SLA guarantees.",
    industry: "Home Services & Logistics",
    targetAudience: "Urban homeowners and apartment complexes",
    country: "United States",
    city: "Austin",
    businessModel: "Booking Commission + Lead Fee",
    estimatedInitialInvestment: 35000,
    preferredPricing: 25,
    currentStage: "MVP",
  },
  {
    startupName: "RoleFit AI",
    startupIdea: "AI resume optimization platform",
    shortDescription:
      "ATS-aware resume tailoring and interview simulation platform that maps candidate experience against live job descriptions without fabricating credentials.",
    industry: "HRTech & Career SaaS",
    targetAudience: "Recent graduates and mid-career tech job seekers",
    country: "United Kingdom",
    city: "London",
    businessModel: "SaaS Subscription",
    estimatedInitialInvestment: 10000,
    preferredPricing: 19,
    currentStage: "Prototype",
  },
  {
    startupName: "NutriBox",
    startupIdea: "Subscription-based healthy meal planning",
    shortDescription:
      "Personalized weekly macro-balanced meal plans with automated local grocery cart generation and budget optimization for busy households.",
    industry: "HealthTech & Consumer",
    targetAudience: "Working professionals and fitness-conscious families",
    country: "Canada",
    city: "Toronto",
    businessModel: "Monthly Subscription",
    estimatedInitialInvestment: 22000,
    preferredPricing: 15,
    currentStage: "Research",
  },
  {
    startupName: "StockPulse",
    startupIdea: "Smart inventory management for small businesses",
    shortDescription:
      "AI-assisted inventory forecasting and WhatsApp reorder alerts for independent pharmacies, kirana stores, and boutique retailers.",
    industry: "RetailTech & B2B SaaS",
    targetAudience: "Independent retail store owners and small pharmacies",
    country: "India",
    city: "Bengaluru",
    businessModel: "B2B SaaS Subscription",
    estimatedInitialInvestment: 25000,
    preferredPricing: 29,
    currentStage: "MVP",
  },
];

export function createDemoSession(): ValidationSession {
  const baseAssumptions = {
    initialInvestment: 18000,
    monthlyOperatingCosts: 2100,
    monthlyMarketingCosts: 950,
    productPrice: 4,
    initialMonthlyCustomers: 420,
    monthlyCustomerGrowthRate: 14,
    monthlyChurnRate: 6,
    variableCostPerCustomer: 0.45,
    revenueModel: "Marketplace Commission" as const,
    commissionRatePercent: 20,
    averageOrderValue: 4.5,
    ordersPerCustomerPerMonth: 2.2,
  };

  const scenarios = generateAllScenarios(baseAssumptions);

  const market = {
    overview:
      "DEMO DATA — NOT LIVE RESEARCH: India generates an estimated 68+ million tonnes of food waste annually, with urban hospitality and bakery outlets in Tier-2 cities like Indore experiencing 12–18% end-of-day perishable surplus. Rising smartphone penetration and Indore's strong street-food and bakery culture create a promising wedge for a surplus food rescue marketplace.",
    targetMarket:
      "Urban college students, young professionals, and budget-conscious households in Indore (population ~3.3M), paired with independent bakeries, cafes, sweet shops (mithai), and QSR outlets.",
    tam: {
      label: "TAM" as const,
      valueUsd: 4200000000,
      displayValue: "$4.20B",
      methodology:
        "Estimated addressable value of recoverable urban commercial food surplus across India's top 40 cities (illustrative top-down estimate).",
      confidence: "estimated" as const,
    },
    sam: {
      label: "SAM" as const,
      valueUsd: 185000000,
      displayValue: "$185M",
      methodology:
        "Tier-2 Indian cities with high student density and organized bakery/QSR clusters (~1.8M active food-delivery users).",
      confidence: "estimated" as const,
    },
    som: {
      label: "SOM" as const,
      valueUsd: 1450000,
      displayValue: "$1.45M",
      methodology:
        "Indore pilot capture of 180 partner outlets averaging 12 rescued bags/day at $4.50 AOV over 24 months.",
      confidence: "hypothesis" as const,
    },
    growthRatePercent: 18.5,
    growthFactors: [
      "High concentration of coaching & university students in Indore (Vijay Nagar, Bhawarkua, Palasia)",
      "Rising food inflation pushing consumers toward discounted quality meals",
      "Growing sustainability awareness among Gen-Z consumers and F&B brands",
      "UPI instant payments enabling frictionless micro-transactions",
    ],
    marketTrends: [
      "Surprise-bag rescue model popularized globally by Too Good To Go",
      "AI-driven dynamic markdowns for perishable retail inventory",
      "Hyperlocal pickup-first models avoiding high last-mile delivery burn",
    ],
    marketOpportunity:
      "Pickup-first surplus rescue avoids the unit-economics trap of Zomato/Swiggy delivery fees while turning perishable write-offs into incremental margin for local bakeries.",
    demandSignals: [
      {
        signal: "Strong student demand for affordable evening meals near Bhawarkua & Vijay Nagar",
        strength: "High" as const,
        confidence: "estimated" as const,
      },
      {
        signal: "Independent bakeries discarding 10–15% of daily baked inventory after 9 PM",
        strength: "High" as const,
        confidence: "hypothesis" as const,
      },
      {
        signal: "Increasing municipal focus on Indore Swachh Survekshan & zero-waste initiatives",
        strength: "Medium" as const,
        confidence: "verified" as const,
      },
    ],
    marketBarriers: [
      "Merchant onboarding inertia and fear of brand dilution from discounting",
      "Food safety and FSSAI compliance perception for end-of-day items",
      "Low average order value requiring high transaction density",
    ],
    confidenceLevel: "Medium" as const,
    confidenceNote:
      "DEMO DATA — NOT LIVE RESEARCH: Illustrative figures for Indore pilot. Run a live validation with Tavily & Groq keys for real-time cited market research.",
    sources: [
      {
        id: "demo_src_1",
        title: "DEMO: Urban Food Waste & Surplus Recovery Overview (Illustrative)",
        url: "https://example.com/demo-food-waste-report",
        domain: "example.com",
        excerpt:
          "Illustrative demo reference summarizing urban commercial food surplus patterns in Tier-2 Indian cities.",
        researchDate: "2026-11-28",
        queryCategory: "market" as const,
        confidence: "estimated" as const,
      },
    ],
    dimensionScoreInput: {
      marketSizeScore: 78,
      growthMomentumScore: 80,
      demandUrgencyScore: 74,
    },
  };

  const competitors = {
    overview:
      "DEMO DATA — NOT LIVE RESEARCH: No dominant dedicated surplus-food marketplace currently owns Indore. Indirect competitors include food delivery aggregators offering late-night discounts and NGO food-redistribution networks.",
    competitors: [
      {
        name: "Zomato / Swiggy (Late-Night Discounts)",
        type: "Indirect" as const,
        description: "Major food delivery platforms offering occasional restaurant-funded promo codes.",
        websiteUrl: null,
        pricingInfo: "18–28% restaurant commission + delivery fee",
        pricingVerified: false,
        features: ["Massive user base", "Logistics fleet", "UPI & card checkout"],
        strengths: ["Ubiquitous brand", "Existing merchant POS integration"],
        weaknesses: ["High delivery fees destroy sub-$4 surplus economics", "Not designed for mystery surplus bags"],
        marketShareEstimate: "High (general delivery)",
        positioningX: 30,
        positioningY: 85,
        sourceUrls: [],
      },
      {
        name: "Plenti / Local Surplus Pilots",
        type: "Direct" as const,
        description: "Emerging Indian surplus food apps operating primarily in metro cities like Mumbai/Bengaluru.",
        websiteUrl: null,
        pricingInfo: "Unavailable (estimated 15–20% commission)",
        pricingVerified: false,
        features: ["Surplus mystery bags", "Self-pickup windows"],
        strengths: ["Focused value proposition", "Zero delivery overhead"],
        weaknesses: ["Minimal presence in Tier-2 cities like Indore", "Limited AI demand forecasting"],
        marketShareEstimate: "Low (<2% in Tier-2)",
        positioningX: 78,
        positioningY: 62,
        sourceUrls: [],
      },
      {
        name: "Direct Walk-In / Closing Discounts",
        type: "Substitute" as const,
        description: "Informal 30–50% off counter markdowns at local bakeries after 9 PM.",
        websiteUrl: null,
        pricingInfo: "0% platform fee",
        pricingVerified: true,
        features: ["Zero tech required", "Immediate cash"],
        strengths: ["No commission", "Simple for staff"],
        weaknesses: ["Zero discovery beyond passersby", "Inconsistent daily availability"],
        marketShareEstimate: "Fragmented majority",
        positioningX: 85,
        positioningY: 22,
        sourceUrls: [],
      },
    ],
    underservedSegments: [
      "Tier-2 university belts (Indore, Pune, Jaipur) ignored by metro-first startups",
      "Mid-tier bakeries and mithai shops needing automated surplus forecasting without delivery fleet costs",
    ],
    differentiationOpportunities: [
      "Pickup-only model with 60-minute evening rescue windows",
      "AI surplus predictor that learns each bakery's daily sell-through by weather and weekday",
      "WhatsApp-first merchant listing in 15 seconds (no complex tablet POS required)",
    ],
    competitiveMoatAssessment:
      "Hyperlocal density and merchant workflow lock-in via WhatsApp/AI forecasting provide moderate defensibility if Indore supply is captured early.",
    sources: [],
    dimensionScoreInput: {
      differentiationScore: 76,
      barrierToEntryScore: 58,
      competitiveIntensityScore: 74,
    },
  };

  const customer = {
    overview:
      "DEMO DATA — NOT LIVE RESEARCH: Two-sided marketplace requiring simultaneous value for budget-sensitive urban students/professionals and margin-sensitive local F&B owners.",
    segments: [
      "College & coaching students in Indore (ages 18–24)",
      "Young salaried professionals & dual-income households (ages 25–35)",
      "Independent bakeries, cafes, and QSR owners",
    ],
    personas: [
      {
        id: "persona_1",
        name: "Aarav Sharma (Hypothetical)",
        segment: "University / Coaching Student",
        ageRange: "19–23",
        occupation: "Engineering Student living in hostel/PG in Bhawarkua, Indore",
        context: "Monthly allowance-constrained, orders food 4–5x/week, active on UPI and Instagram.",
        goals: ["Eat fresh, tasty snacks/meals under ₹150", "Save monthly pocket money"],
        painPoints: [
          "Delivery apps charge ₹40–60 in fees on a ₹150 order",
          "Hostel mess food is repetitive",
        ],
        existingAlternatives: ["Street food stalls", "Zomato coupons", "Skipping dinner"],
        buyingMotivations: ["50% discount on premium bakery items", "Quick walk-in pickup near campus"],
        adoptionBarriers: ["Fear that discounted food might be stale", "Inconvenient pickup times"],
        willingnessToPayUsd: 3.5,
        evidenceType: "hypothesis" as const,
      },
      {
        id: "persona_2",
        name: "Meera Joshi (Hypothetical)",
        segment: "Independent Bakery Owner",
        ageRange: "30–45",
        occupation: "Owner of a neighborhood bakery & cafe in Vijay Nagar, Indore",
        context: "Bakes fresh daily; 10–18% of pastries, breads, and savories remain unsold at 9 PM.",
        goals: ["Recover ingredient cost on unsold items", "Attract new local walk-in customers"],
        painPoints: [
          "Throwing away ₹1,500–₹3,000 of fresh stock daily",
          "Delivery aggregators take 25%+ commission",
        ],
        existingAlternatives: ["Giving to staff", "Discarding at closing"],
        buyingMotivations: ["Zero delivery hassle", "Automated WhatsApp listing", "Incremental revenue"],
        adoptionBarriers: ["Fear regular full-price customers will wait for 9 PM discounts"],
        willingnessToPayUsd: 15,
        evidenceType: "hypothesis" as const,
      },
      {
        id: "persona_3",
        name: "Rohan Verma (Hypothetical)",
        segment: "Young Urban Professional",
        ageRange: "25–32",
        occupation: "Software Analyst in Indore IT Park",
        context: "Values convenience, sustainability, and discovering artisanal cafes.",
        goals: ["Discover quality local bakeries affordably", "Reduce personal food waste footprint"],
        painPoints: ["High evening snack prices", "Lack of curated local discovery"],
        existingAlternatives: ["Swiggy Instamart", "Cafe dine-in"],
        buyingMotivations: ["Curated surprise bags", "Sustainability badge & savings tracker"],
        adoptionBarriers: ["Unpredictable bag contents", "Dietary/veg-only filter reliability"],
        willingnessToPayUsd: 5.5,
        evidenceType: "hypothesis" as const,
      },
    ],
    adoptionBarriers: [
      "Perceived quality/freshness stigma around surplus food",
      "Strict vegetarian vs. non-vegetarian separation requirements in Indore",
      "Two-sided cold-start liquidity risk",
    ],
    willingnessToPaySummary:
      "Students target ₹100–₹180 ($1.20–$2.20) per snack bag; professionals accept ₹250–₹400 ($3–$5) for artisan packs (hypothesis).",
    recommendedInterviewCount: 25,
    interviewQuestions: [
      "How many times a week do you throw away or heavily discount unsold fresh items at closing?",
      "What is your biggest concern about selling surplus items through a mystery-bag app?",
      "Would you pick up a 50%-off bakery bag between 9:00 PM and 10:00 PM if it is within 1 km?",
      "How important is strict 100% vegetarian kitchen certification when ordering surplus food?",
      "Would you prefer a fixed surprise bag or choosing from 2–3 remaining items?",
    ],
    sources: [],
    dimensionScoreInput: {
      painSeverityScore: 76,
      willingnessToPayScore: 70,
      acquisitionEaseScore: 68,
    },
  };

  const financial = {
    overview:
      "DEMO DATA — NOT LIVE RESEARCH: Assumption-based 24-month marketplace model using a 20% commission on $4.50 average order value and self-pickup (zero delivery fleet cost).",
    assumptionsRationale: [
      "Self-pickup eliminates rider payouts, keeping variable cost at ~$0.45/active user (payment gateway + SMS/WhatsApp alerts).",
      "Initial $18,000 seed budget covers 6 months of lean engineering, FSSAI advisory, and campus guerrilla marketing.",
      "Assumes 420 active monthly buyers in Month 1 growing at 14% MoM with 6% monthly churn.",
    ],
    costDrivers: [
      "Hyperlocal merchant onboarding & campus ambassador marketing ($950/mo)",
      "Cloud hosting, LLM forecasting API, & WhatsApp Business API ($350/mo)",
      "Lean 2-person operations & support ($1,750/mo)",
    ],
    unitEconomicsSummary:
      "At $4.50 AOV, 2.2 orders/month, and 20% commission, monthly ARPU is $1.98; after $0.45 variable cost, contribution margin is $1.53/user/month.",
    baseAssumptions,
    scenarios,
    dimensionScoreInput: {
      unitEconomicsScore: 68,
      capitalEfficiencyScore: 74,
      marginPotentialScore: 71,
    },
  };

  const technical = {
    overview:
      "DEMO DATA — NOT LIVE RESEARCH: Moderate-complexity two-sided marketplace with a lightweight AI surplus forecasting module and WhatsApp merchant bot.",
    complexityScore: 5,
    mvpFeasibility: "High" as const,
    estimatedMvpWeeks: 8,
    recommendedStack: [
      { layer: "Frontend / Mobile Web", technology: "Next.js PWA + Tailwind CSS", rationale: "Fast campus adoption without App Store friction" },
      { layer: "Backend & API", technology: "Node.js / Next.js API Routes + PostgreSQL", rationale: "Geospatial queries (PostGIS) for 2km pickup radius" },
      { layer: "Payments", technology: "Razorpay / UPI Intent", rationale: "Zero/low-fee instant Indian UPI checkout" },
      { layer: "Merchant Interface", technology: "WhatsApp Cloud API", rationale: "Merchants post surplus bags in 15 seconds via chat" },
      { layer: "AI Forecasting", technology: "Time-series + LLM demand prompts", rationale: "Predicts daily unsold stock by day-of-week & weather" },
    ],
    mvpArchitecture:
      "Progressive Web App for consumers with geolocation discovery, paired with a WhatsApp-driven merchant listing bot and UPI payment webhook.",
    developmentPhases: [
      { phase: "Phase 1: Core Marketplace", durationWeeks: 4, deliverables: ["Geo-search", "Mystery bag listing", "UPI checkout & pickup QR"] },
      { phase: "Phase 2: WhatsApp Merchant Bot", durationWeeks: 2, deliverables: ["1-tap surplus posting", "Inventory countdown", "Payout ledger"] },
      { phase: "Phase 3: AI Forecasting", durationWeeks: 2, deliverables: ["Historical sell-through model", "Dynamic discount recommendations"] },
    ],
    requiredSkills: ["Full-stack TypeScript", "UPI/Payment Gateway integration", "WhatsApp API", "Basic ML/forecasting"],
    integrations: ["Razorpay UPI", "WhatsApp Business Cloud API", "Google Maps / Mapbox Places"],
    technicalRisks: [
      "Inventory race conditions when 2 users book the last bag simultaneously",
      "WhatsApp template approval delays",
    ],
    scalabilityConsiderations: [
      "City-by-city sharded geospatial indexing scales cleanly across Tier-2 cities",
    ],
    dimensionScoreInput: {
      mvpBuildabilityScore: 84,
      scalabilityScore: 76,
      dependencyRiskScore: 74,
    },
  };

  const risk = {
    overview:
      "DEMO DATA — NOT LIVE RESEARCH: Key risks center on food safety liability, merchant brand-dilution concerns, and low average order value unit economics.",
    disclaimer:
      "Risk assessment is for analytical planning only and does not constitute legal or regulatory advice.",
    risks: [
      {
        id: "risk_1",
        title: "Food Safety & FSSAI Compliance Liability",
        description: "Spoiled or mishandled end-of-day food could cause illness and regulatory penalties.",
        category: "Regulatory" as const,
        probability: 3,
        impact: 5,
        severityScore: 15,
        severityLevel: "High" as const,
        mitigationStrategy: "Onboard only FSSAI-licensed outlets, enforce strict 2-hour pickup windows, and require temperature/freshness checklists.",
      },
      {
        id: "risk_2",
        title: "Low AOV & Thin Commission Margins",
        description: "At $4.50 AOV and 20% commission ($0.90/order), customer support or refund costs can erode margin.",
        category: "Financial" as const,
        probability: 4,
        impact: 4,
        severityScore: 16,
        severityLevel: "Critical" as const,
        mitigationStrategy: "Enforce minimum bag value of ₹149, bundle multiple items, and automate self-service refunds.",
      },
      {
        id: "risk_3",
        title: "Merchant Cannibalization Fear",
        description: "Bakeries may worry full-price evening shoppers will wait for 9 PM app discounts.",
        category: "Operational" as const,
        probability: 4,
        impact: 3,
        severityScore: 12,
        severityLevel: "High" as const,
        mitigationStrategy: "Use randomized 'Mystery Bags' with capped daily quantities and late pickup windows (after 9:15 PM).",
      },
      {
        id: "risk_4",
        title: "Two-Sided Cold Start in Indore",
        description: "Students churn if nearby bags sell out in 2 minutes or if selection is sparse.",
        category: "Market" as const,
        probability: 3,
        impact: 4,
        severityScore: 12,
        severityLevel: "High" as const,
        mitigationStrategy: "Launch hyper-focused in 2 neighborhoods (Vijay Nagar & Bhawarkua) with 25 anchor bakeries before city-wide rollout.",
      },
      {
        id: "risk_5",
        title: "Vegetarian / Dietary Trust",
        description: "Strict dietary preferences in Indore require zero cross-contamination errors in mystery bags.",
        category: "Customer Adoption" as const,
        probability: 3,
        impact: 4,
        severityScore: 12,
        severityLevel: "High" as const,
        mitigationStrategy: "Separate 'Pure Veg' verified badge and mandatory allergen/veg tags on every bag.",
      },
    ],
    criticalRisksCount: 1,
    overallRiskIndex: 54,
    dimensionScoreInput: {
      overallSafetyScore: 62,
    },
  };

  const committee = {
    verdict: "Promising but Needs Validation" as const,
    committeeSummary:
      "DEMO DATA — NOT LIVE RESEARCH: Strong localized problem-solution fit in Indore's dense student corridors, but thin per-order commission dollars ($0.90/order) demand strict pickup-only discipline and high repeat frequency.",
    argumentsInFavor: [
      "Zero delivery fleet cost avoids the cash burn of traditional food delivery startups.",
      "Indore's dense student hubs (Bhawarkua, Vijay Nagar) allow hyperlocal density with <30 initial outlets.",
      "WhatsApp-first merchant onboarding removes hardware barriers.",
    ],
    argumentsAgainst: [
      "Unit economics at $4.50 AOV leave almost zero room for paid customer acquisition or manual support.",
      "Food safety and veg/non-veg tagging errors carry outsized reputational risk.",
    ],
    inconsistenciesFound: [
      "Marketing budget of $950/mo may be tight to acquire 420 M1 customers if organic campus virality lags.",
    ],
    criticalUnresolvedQuestions: [
      "Will Indore bakeries commit to at least 5 surplus bags/night consistently?",
      "What percentage of rescued orders come from repeat weekly users without promo codes?",
    ],
    keyAssumptions: [
      "Consumers are willing to pick up food between 9 PM and 10:30 PM.",
      "20% commission is acceptable to local bakeries when compared to 100% waste write-off.",
    ],
    conditionsForSuccess: [
      "Achieve >35% 30-day buyer retention in Vijay Nagar/Bhawarkua pilot.",
      "Maintain <1.5% food-quality complaint rate.",
    ],
    recommendation:
      "Proceed with a 4-week concierge WhatsApp pilot across 15 bakeries in Bhawarkua before building the full AI forecasting engine.",
    confidenceLevel: "Medium" as const,
  };

  const score = calculateValidationScore({
    market,
    competitors,
    customer,
    financial,
    technical,
    risk,
  });

  const report = {
    executiveSummary:
      "DEMO DATA — NOT LIVE RESEARCH: KhaanaSave addresses commercial food surplus in Indore through a pickup-first, AI-assisted marketplace. With a Validation Score of " +
      score.overallScore +
      "/100 (" +
      score.classification +
      "), the concept shows strong hyperlocal appeal but must validate repeat buyer retention and bakery supply consistency before scaling.",
    businessModelAssessment:
      "A 20% commission on self-pickup mystery bags yields healthy gross margins (~77% after payment gateway costs) because logistics are offloaded to the consumer, though low ticket size requires high order volume.",
    recommendedMvp:
      "Launch a mobile-first PWA + WhatsApp merchant bot covering 15–20 bakeries in Bhawarkua and Vijay Nagar with Pure-Veg filtering and UPI QR pickup verification.",
    swot: {
      strengths: [
        { point: "Asset-light pickup model", evidence: "Eliminates rider delivery costs that make sub-$5 orders unprofitable." },
        { point: "WhatsApp-native merchant workflow", evidence: "Lowers onboarding friction for non-tech-savvy bakery staff." },
      ],
      weaknesses: [
        { point: "Low absolute margin per order (~$0.90)", evidence: "Financial model requires high monthly order density to cover fixed ops." },
        { point: "Two-sided cold-start dependency", evidence: "Requires synchronized supply and evening demand in the same 2km radius." },
      ],
      opportunities: [
        { point: "Underserved Tier-2 Indian student hubs", evidence: "Major surplus apps focus on metros, leaving Indore wide open." },
        { point: "AI sell-through analytics upsell", evidence: "Forecasting data can help bakeries optimize daily baking batches." },
      ],
      threats: [
        { point: "FSSAI food safety incidents", evidence: "A single spoilage incident could trigger regulatory scrutiny." },
        { point: "Aggregator feature copycatting", evidence: "Zomato/Swiggy could launch a 'Surplus Deals' tab." },
      ],
    },
    actionPlan30Days: [
      {
        week: 1 as const,
        theme: "Research and customer discovery",
        tasks: [
          {
            task: "Interview 15 bakery & cafe owners in Vijay Nagar and Bhawarkua",
            priority: "High" as const,
            expectedOutcome: "Validate daily unsold surplus volume and willingness to list",
            metric: "15 completed interviews, >=8 verbal commitments",
            dependency: "None",
          },
          {
            task: "Survey 30 hostel/PG students on evening snack pricing and pickup windows",
            priority: "High" as const,
            expectedOutcome: "Confirm optimal price point (₹120–₹180) and Pure-Veg preference",
            metric: "30 responses",
            dependency: "None",
          },
        ],
      },
      {
        week: 2 as const,
        theme: "Customer interviews and competitor analysis",
        tasks: [
          {
            task: "Map all competing late-night food options within 1.5km of Bhawarkua",
            priority: "Medium" as const,
            expectedOutcome: "Benchmark pricing and closing-hour discounts",
            metric: "20 outlets mapped",
            dependency: "Week 1 discovery",
          },
        ],
      },
      {
        week: 3 as const,
        theme: "MVP planning and prototype",
        tasks: [
          {
            task: "Run a manual WhatsApp group concierge pilot with 5 bakeries",
            priority: "High" as const,
            expectedOutcome: "Test real transactions before writing full app code",
            metric: "50+ rescued bags in 7 days",
            dependency: "5 committed bakeries",
          },
        ],
      },
      {
        week: 4 as const,
        theme: "Testing and validation",
        tasks: [
          {
            task: "Measure repeat purchase rate and food-quality feedback",
            priority: "High" as const,
            expectedOutcome: "Go/No-Go decision for full PWA build",
            metric: ">=30% repeat buyers, <2% complaints",
            dependency: "Week 3 concierge pilot",
          },
        ],
      },
    ],
    roadmap90Days: [
      { phase: "Days 1–30", timeframe: "Validation & Concierge", milestones: ["25 interviews", "50 manual WhatsApp orders", "FSSAI checklist finalized"] },
      { phase: "Days 31–60", timeframe: "PWA + Merchant Bot Launch", milestones: ["25 active Indore outlets", "UPI automated checkout", "500 monthly active buyers"] },
      { phase: "Days 61–90", timeframe: "AI Forecasting & Growth", milestones: ["AI surplus predictor v1", "1,500 monthly orders", "Campus ambassador program"] },
    ],
    experiments: [
      {
        id: "exp_1",
        title: "WhatsApp Mystery-Bag Concierge Pilot",
        objective: "Validate real willingness to pay and pick up surplus bakery bags at 9 PM.",
        hypothesis: "At least 70% of daily surplus bags listed by 5 bakeries will sell out within 45 minutes via a local student WhatsApp group.",
        method: "Create a curated WhatsApp broadcast for 100 Bhawarkua students; collect UPI payments manually and issue pickup codes.",
        targetAudience: "Bhawarkua hostel/PG students",
        duration: "10 days",
        successMetric: ">=70% sell-through rate & >=30% repeat buyers",
        expectedResult: "50–70 bags sold with zero app development cost",
        estimatedCost: "$25",
        status: "Suggested" as const,
      },
      {
        id: "exp_2",
        title: "Landing Page + Waitlist Smoke Test",
        objective: "Measure organic student click-through and sign-up intent.",
        hypothesis: "Campus QR flyers promising '50% off fresh bakery bags nightly' will convert >15% of visitors to waitlist.",
        method: "Single-page Next.js waitlist with neighborhood selector.",
        targetAudience: "Indore college students",
        duration: "7 days",
        successMetric: "150+ waitlist signups",
        expectedResult: "Identifies top 2 high-demand neighborhoods",
        estimatedCost: "$40",
        status: "Suggested" as const,
      },
    ],
  };

  const now = new Date().toISOString();

  return {
    id: "demo_khaanasave_indore",
    schemaVersion: 1,
    isDemo: true,
    createdAt: now,
    updatedAt: now,
    status: "completed",
    input: EXAMPLE_STARTUP_IDEAS[0],
    agentStates: [
      { id: "research", name: "Tavily Web Researcher", role: "Live Web Evidence", stage: 1, status: "completed", durationMs: 1200, logs: [{ timestamp: now, level: "info", message: "DEMO DATA — NOT LIVE RESEARCH: Pre-populated illustrative session." }] },
      { id: "market", name: "Market Research Agent", role: "TAM/SAM/SOM & Trends", stage: 2, status: "completed", durationMs: 1400, logs: [{ timestamp: now, level: "success", message: "Loaded illustrative Indore market sizing." }] },
      { id: "competitor", name: "Competitor Analysis Agent", role: "Competitive Matrix", stage: 2, status: "completed", durationMs: 1300, logs: [{ timestamp: now, level: "success", message: "Loaded illustrative competitor landscape." }] },
      { id: "customer", name: "Customer Research Agent", role: "Personas & Pain Points", stage: 2, status: "completed", durationMs: 1500, logs: [{ timestamp: now, level: "success", message: "Loaded 3 hypothetical personas." }] },
      { id: "financial", name: "Financial Analysis Agent", role: "Unit Economics & Scenarios", stage: 3, status: "completed", durationMs: 1100, logs: [{ timestamp: now, level: "success", message: "Calculated 24-month deterministic projections." }] },
      { id: "technical", name: "Technical Feasibility Agent", role: "Stack & MVP Architecture", stage: 3, status: "completed", durationMs: 1250, logs: [{ timestamp: now, level: "success", message: "Loaded PWA + WhatsApp bot architecture." }] },
      { id: "risk", name: "Risk Analysis Agent", role: "Risk Matrix & Mitigations", stage: 3, status: "completed", durationMs: 1150, logs: [{ timestamp: now, level: "success", message: "Loaded 5 categorized startup risks." }] },
      { id: "committee", name: "Investment Committee Agent", role: "Critical Deliberation", stage: 4, status: "completed", durationMs: 1600, logs: [{ timestamp: now, level: "success", message: "Verdict: Promising but Needs Validation." }] },
      { id: "report", name: "Final Report Generator", role: "SWOT, Plan & Experiments", stage: 5, status: "completed", durationMs: 1400, logs: [{ timestamp: now, level: "success", message: "Compiled full demo validation report." }] },
    ],
    failedAgents: [],
    sources: market.sources,
    market,
    competitors,
    customer,
    financial,
    technical,
    risk,
    committee,
    score,
    report,
  };
}
