// HLPR for Ministries — single source of truth for all landing copy.
// Edit copy here; components are presentational.

// GoHighLevel remains the documented fallback if the on-site checkout must be closed.
export const GHL_CHECKOUT_FALLBACK_URL = "https://links.hlpr.io/preview/tqkUghwJ2z6aVo48DmCL";

// Single editable location for booking and social links.
export const BOOK_CALL_URL =
  "https://links.hlpr.io/widget/bookings/hlpr-founder-strategy-call-1";
export const BOOK_CALL_LABEL = "Book a call with Tim (30 min)";
export const FACEBOOK_URL =
  "https://www.facebook.com/p/HLPR-Solutions-61585121903659/";

export const GROWTH_PRICE_CLARITY =
  "Growth: $228/mo for the first 12 months, then $153/mo automatically. Build included. Live in 14 days. Month-to-month — cancel anytime.";

// The two standing offers. The board wording mirrors the checkout terms — do not broaden it.
export const ZERO_FEE_GIVING = "Zero-fee giving — keep 100% of every gift.";
export const BOARD_VOTE_PROTECTION =
  "Board vote-no protection: add your board vote date at checkout; if your board votes no on or before that date, we refund in full everything paid under that checkout.";
export const OFFERS = [
  { title: "Zero-fee giving", body: "Keep 100% of every gift." },
  {
    title: "Board vote-no protection",
    body: "Add your board vote date at checkout; if your board votes no on or before that date, we refund in full everything paid under that checkout.",
  },
];

// Every claim/checkout button reads this constant. All six live plan variants
// are verified, so public buttons use the on-site, plan-specific checkout.
export const CHECKOUT_URL = "/checkout";

/** Checkout link for one plan's button. On the on-site checkout it preselects that plan. */
export const planCheckoutUrl = (planName: string) =>
  CHECKOUT_URL.startsWith("/") ? `${CHECKOUT_URL}?plan=${planName.toLowerCase()}` : CHECKOUT_URL;

// Secondary "preview hook" — the video page. Never the primary action.
export const PREVIEW_LINK = { href: "/preview", label: "See a preview first" };

export const BUSINESS = {
  name: "HLPR for Ministries",
  shortName: "HLPR",
  tagline: "Church websites that breathe.",
  domain: "ministries.hlpr.io",
  ctaUrl: CHECKOUT_URL,
  ctaLabel: "Claim Growth — $228/mo",
  ctaLabelShort: "Claim your plan",
  riskReversal:
    "Claim your plan and we start building. Your custom site is live in 14 days, then we manage it for you.",
  riskReversalShort:
    "Build included · Live in 14 days · Cancel anytime",
};

export const NAV_LINKS = [
  { label: "Portfolio", href: "/#portfolio" },
  { label: "Pricing", href: "/pricing" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Founder", href: "/#founder" },
  { label: "FAQ", href: "/#faq" },
  { label: "Blog", href: "/blog" },
];

// Shared CTA for every blog post. Edit this once to update all posts.
export const BLOG_CTA = {
  heading: "Ready for a website your ministry is proud of?",
  body: "Claim your plan and we build your custom site, live in 14 days. Build included — no separate build fee.",
  buttonLabel: "Claim Growth — $228/mo",
};

export const MINISTRY_PORTFOLIO = [
  {
    id: "eden-cove",
    name: "Eden Cove",
    niche: "Sacred Farm Retreat",
    tagline: "Come and Rest a While",
    description:
      "A Delaware farm retreat hosting weddings, retreats, & corporate events. Booking flows, activity discovery, & a calm, nature-forward design that mirrors the venue itself.",
  },
  {
    id: "saved-singles",
    name: "Saved Singles Summit",
    niche: "Christian Community",
    tagline: "Presence. Purpose. Passion. Power.",
    description:
      "A ministry empowering Christian singles to live purposefully while waiting on God's timing. Event registration, summit promotion, & community-focused design.",
  },
];

export const HERO = {
  eyebrow: "For pastors, ministry leaders & creator-ministers",
  headline: {
    descriptor: "Custom Church Website Design & Management",
    pre: "A custom website for your church,",
    bold: "live in 14 days.",
  },
  sub: "Custom-designed, built, and managed for your ministry in one monthly plan. Build included — no templates, no separate build fee.",
  trust: ["Build included", "Live in 14 days", "Cancel anytime"],
};

export const VENDOR_PARTNERS = [
  "Google Partner",
  "Meta Business Partner",
  "Klaviyo Master Partner",
  "Stripe Verified",
  "GoHighLevel Certified",
];

export const FOUNDER_STATS = [
  { stat: "$916K+", label: "Google Ads managed" },
  { stat: "$341K+", label: "Meta Ads managed" },
  { stat: "$170K+", label: "Client revenue generated" },
  { stat: "68%", label: "Avg email open rate" },
];

export const PAIN_POINTS = [
  {
    bold: "Your sermon clips do well on Instagram,",
    rest: "but your website looks like nobody's touched it since 2019.",
  },
  {
    bold: "Visitors land on your homepage, can't find what they need in 10 seconds, & bounce —",
    rest: "service times, episode archives, ways to give, ways to get involved.",
  },
  {
    bold: "Your Linktree is doing the work your website should be doing, & failing —",
    rest: "eight links, no story, no path forward, no way for a stranger to become a follower.",
  },
  {
    bold: "You've outgrown the DIY template you started with,",
    rest: "but a real rebuild feels like a four-month project you don't have time for.",
  },
  {
    bold: "Your podcast, YouTube, or social presence is growing fast —",
    rest: "but you have no central home where casual listeners become committed members, supporters, partners.",
  },
];

export const VALUE_PROPS = [
  {
    id: "fourteen-days",
    eyebrow: "Live in 14 days, not 4 months",
    title: "Ship in 14 days, not 4 months",
    body: "Most agencies quote 8-16 weeks for a proper ministry website. We deliver in 14 days from kickoff to live, without cutting corners on design, copy, or technical foundation. Fast enough to capture momentum while it's fresh, slow enough to do it right.",
    bullets: [
      "A preview during the build, so you can tell us what to change",
      "14-day average launch, end to end",
      "No 6-figure quote, no 4-month wait",
    ],
    visual: "calendar",
  },
  {
    id: "custom-design",
    eyebrow: "Custom-designed, not a template",
    title: "Custom-designed for your ministry, not a template",
    body: "Every site we build is designed specifically for your voice, your visuals, your audience, your offer. Whether you're a 2,000-member congregation with a multi-service Sunday or a creator-pastor with a 50K podcast audience and a Patreon community, your site looks and feels uniquely yours, never a stock template a hundred other ministries are also using.",
    bullets: [
      "Designed around your voice, visuals & audience",
      "Works for congregations, podcasts & creator-ministries alike",
      "Zero stock templates, zero recycled layouts",
    ],
    visual: "ministry",
  },
  {
    id: "scales-with-you",
    eyebrow: "Built to scale with how you grow",
    title: "A foundation that grows as your ministry does",
    body: "Your ministry won't look the same in two years. The website shouldn't either. Every site we build is engineered to grow with you — add new services, episodes, courses, products, donation flows, member portals, multi-campus pages, multi-platform integrations — without rebuilding from scratch. Foundation now, expansion forever.",
    bullets: [
      "Add services, episodes, courses & products as you grow",
      "Member portals, donation flows & multi-campus ready",
      "No rebuilds — expand the same foundation forever",
    ],
    visual: "managed",
  },
  {
    id: "kingdom-impact",
    eyebrow: "Kingdom impact, modern mechanics",
    title: "Built for where ministry is actually growing today",
    body: "The most explosive growth in Christian ministry today isn't happening only in megachurch sanctuaries — it's happening in podcasts, social feeds, online communities, and the hybrid spaces where Gen Z is rediscovering faith on their own terms. We build websites that capitalize on that movement without compromising the depth of your message or the integrity of your tradition.",
    bullets: [
      "Mobile-first design built for how Gen Z discovers faith",
      "First-visit conversion paths (visit, give, listen, subscribe)",
      "Bridges physical congregations & digital communities",
    ],
    visual: "ministry",
  },
];

export const DIFFERENTIATOR = {
  heading: "Why HLPR works when other options don't",
  sub: "Most churches end up choosing between three bad doors. Here's what's behind each one, & the door we built for ministry.",
  comparison: [
    {
      title: "Traditional web agencies",
      tone: "negative",
      points: [
        "$10K-25K quotes",
        "3-4 month timelines",
        "No ongoing management included",
        "Built for SaaS startups, not Sundays",
      ],
    },
    {
      title: "DIY website builders",
      tone: "negative",
      points: [
        "Generic, looks like every other small business",
        "No real sermon library or giving workflows",
        "You build it, you fix it, you maintain it",
        "Mobile-broken out of the box",
      ],
    },
    {
      title: "The HLPR for Ministries way",
      tone: "positive",
      points: [
        "Build included in one monthly plan — no separate build fee",
        "Live in 14 days, fully managed after that",
        "Built specifically for ministry workflows",
        "Month-to-month — cancel anytime",
      ],
    },
  ],
};

export const HOW_IT_WORKS = [
  {
    n: "01",
    title: "Claim your plan",
    body: "Pick the plan that fits your ministry and check out. The build is included — no separate build fee. We kick off as soon as your first payment clears.",
    timeframe: "Day 1",
  },
  {
    n: "02",
    title: "We build your custom site",
    body: "We design and build around your ministry's voice, visuals, & audience. You see a preview during the build and tell us what to change.",
    timeframe: "Days 2–13",
  },
  {
    n: "03",
    title: "Live in 14 days",
    body: "Sermon library, plan-a-visit, giving, & all core pages go live within 14 days. Then we handle hosting, updates, & ongoing management — month-to-month, cancel anytime.",
    timeframe: "Day 14",
  },
];

export const FOUNDING_PARTNER = {
  badge: "How we work",
  headline: "You work directly with the founder.",
  body: "Every ministry that claims a plan gets a custom site designed around its voice — with a preview during the build for your feedback and direct text access to me throughout.",
  spots: "",
};

export const FOUNDER_TRACK_RECORD = {
  heading: "The numbers behind the work.",
  sub: "Real results from real client work across the last 5 years — the same systems now serving ministries.",
  cards: [
    {
      icon: "trending-up",
      stat: "$1.2M+",
      context: "In paid traffic managed across Google & Meta — the same playbook now driving Saturday-night searches to ministry sites",
      tag: "Reach",
    },
    {
      icon: "heart-handshake",
      stat: "$170K+",
      context: "In direct client revenue generated through the digital systems we now bring to ministry partners",
      tag: "Growth",
    },
    {
      icon: "mail-open",
      stat: "68%",
      context: "Average email open rate for our clients (industry average: 20%) — the engagement bar we hold ourselves to",
      tag: "Engagement",
    },
    {
      icon: "calendar-check",
      stat: "14 days",
      context: "From kickoff to public launch — average ministry site go-live time, end to end",
      tag: "Speed",
    },
    {
      icon: "users",
      stat: "$0",
      context: "Separate build or setup fees — the build is included in every plan",
      tag: "Build Fees",
    },
    {
      icon: "shield-check",
      stat: "100%",
      context: "Month-to-month. Cancel anytime, and we hand off your code, content, & domain — no hostage situations, no fine print",
      tag: "Stewardship",
    },
  ],
};

export const FOUNDER = {
  name: "Tim Godson",
  title: "Founder, HLPR",
  monogram: "T",
  story: [
    "I've been in God's house for as long as I can remember. From ushering at small congregations to running production at mega-churches with dozens of campuses, I've seen ministry from every angle — & I've seen what a broken website does to a powerful Sunday service.",
    "In 2019, I left the corporate world to build companies full-time. The last 7 years I've spent helping brands craft credible online presence & scale past 7 figures using proven digital marketing systems — the same systems I now bring to ministry.",
    "Today HLPR serves ministries across the full spectrum — established congregations rebuilding their digital front door, podcast pastors needing to legitimize their growing audience, creator-ministers turning a social following into a sustainable community. The mission is the same: help the message reach the souls God's pointing toward it.",
    "In Scripture, the Holy Spirit is called our Helper — the One who walks with us, advocates for us, makes us victorious in the Christian life. That's what HLPR was named for. That's what we're called to be for ministries: a helper, a resource, a trusted hand for the work God has put in front of you.",
    "I'd be honored to build yours.",
  ],
  signature: "Tim Godson",
};

export const PRICING_TIERS = [
  {
    name: "Foundation",
    target: "We run your website.",
    anchorPrice: "",
    price: "$112",
    cadence: "per month for the first 12 months",
    after: "then $60/mo",
    buildNote: "Build included — no separate build fee. Your price automatically drops to $60/mo from month 13.",
    cta: "Claim Foundation — $112/mo",
    savings: "",
    mostPopular: false,
    features: [
      "A custom site built around your ministry, not a template",
      "Mobile-first, because that's where your visitors are",
      "Service times, location, and a plan-your-visit form that reaches your inbox",
      "Zero-fee giving — keep 100% of every gift",
      "Secure hosting, SSL, daily backups, and security patching",
      "Unlimited content updates, done within one business day",
      "Search setup so your ministry is findable by name",
    ],
  },
  {
    name: "Growth",
    target: "We run your website and your social.",
    anchorPrice: "",
    price: "$228",
    cadence: "per month for the first 12 months",
    after: "then $153/mo",
    buildNote: "Build included — no separate build fee. Your price automatically drops to $153/mo from month 13.",
    cta: "Claim Growth — $228/mo",
    savings: "",
    mostPopular: true,
    features: [
      "Everything in Foundation, plus:",
      "12 branded graphics per month, published to Facebook and Instagram",
      "Written and designed for your ministry, captions included",
      "Delivered in one batch for your approval before the month starts",
      "Facebook and Instagram profile setup and upkeep",
      "Auto-reply that texts anyone who comments a keyword on your posts",
      "Priority support, same business day",
    ],
  },
  {
    name: "Established",
    target: "We run your website, your social, and your video.",
    anchorPrice: "",
    price: "$518",
    cadence: "per month for the first 12 months",
    after: "then $363/mo",
    buildNote: "Build included — no separate build fee. Your price automatically drops to $363/mo from month 13.",
    cta: "Claim Established — $518/mo",
    savings: "",
    mostPopular: false,
    features: [
      "Everything in Growth, plus:",
      "4 sermons published to YouTube per month from footage you provide",
      "4 custom thumbnails per month, one per sermon",
      "Titles, descriptions, and tags written for search",
      "YouTube channel setup, branding, and optimization",
      "A live chat assistant on your site, trained on your ministry",
      "Monthly content strategy report",
      "Same-day turnaround and a direct line to the founder",
    ],
  },
];

export const PRICING_TERMS =
  "The build is included in every plan — there is no separate build or setup fee. After 12 monthly payments, your price automatically drops to the lower rate from month 13. Work begins once your first payment clears.";

export const PRICING_CROSSSELL =
  "After your site is live, we also offer email marketing retainers for ministries ready to grow their audience digitally. Ask us about it any time.";

export const PRICING_COMPARISON = [
  {
    name: "DIY website builders",
    eyebrow: "Do it yourself",
    price: "$15–$30/month",
    priceNote: "Typically $200–$500 for year one, including a domain.",
    featured: false,
    details: [
      { label: "Your time", value: "Budget 20–40 hours to learn the tool and build the site." },
      { label: "Design", value: "A template you choose, customize, and maintain yourself." },
      { label: "After launch", value: "You handle updates, hosting settings, and anything that breaks." },
    ],
    bestFor: "Very small churches with a limited budget and someone who has time to own the website.",
  },
  {
    name: "HLPR for Ministries",
    eyebrow: "Done for you",
    price: "$112–$518/month",
    priceNote: "For the first 12 months. From month 13, your price automatically drops to $60–$363/month. Build included — no separate build fee.",
    featured: true,
    details: [
      { label: "Your time", value: "About 2–3 hours total, including feedback on a preview during the build." },
      { label: "Design", value: "Custom for your ministry, live within 14 days of claiming your plan." },
      { label: "After launch", value: "Hosting, security, backups, and content updates are included." },
    ],
    bestFor: "Churches and ministries that want a custom site without adding website work to a staff member or volunteer.",
  },
  {
    name: "Traditional agencies",
    eyebrow: "Large custom project",
    price: "$8,000–$25,000",
    priceNote: "Plus typically $2,000–$5,000 a year for maintenance.",
    featured: false,
    details: [
      { label: "Your time", value: "A longer discovery and approval process, often across several stakeholders." },
      { label: "Design", value: "Custom strategy, design, and development, often over 8–16 weeks." },
      { label: "After launch", value: "Hosting, updates, and support are commonly separate services." },
    ],
    bestFor: "Large or multi-campus churches with broader brand requirements and staff to manage the process.",
  },
];

export const FUD_ITEMS = [
  { icon: "gift", label: "Build included, no build fee" },
  { icon: "message-circle", label: "Direct founder access" },
  { icon: "sparkles", label: "Custom to your ministry" },
  { icon: "unlock", label: "Month-to-month, cancel anytime" },
];

export const FINAL_CTA = {
  headline: "Your ministry's new website, live in 14 days.",
  sub: BUSINESS.riskReversal,
};

export const FAQS = [
  {
    q: "Does this work for non-denominational, mainline, charismatic, or Spanish-language ministries?",
    a: "Yes. We've designed HLPR for Ministries to feel like home for non-denom, evangelical, mainline, charismatic, & Spanish-speaking communities alike. Your site is custom-built to reflect your specific ministry's voice, language, & visual identity, never a one-size-fits-all template.",
  },
  {
    q: "Will my site reflect our doctrine and aesthetic, or will it look like every other ministry site?",
    a: "Your site reflects your ministry — period. Doctrine matters whether you have a building or a podcast feed, and we treat it that way. We start every build by listening: your statement of faith, your traditions, your visual language, the way your community actually talks. A Reformed Baptist site looks Reformed Baptist. A Pentecostal site looks Pentecostal. An Anglican site looks Anglican. A creator-pastor's brand looks like their brand. We never push templates. We never paint your ministry into a generic 'evangelical brand.' If the preview we show you during the build misses your doctrine or aesthetic, we revise it until it doesn't — at no extra cost.",
  },
  {
    q: "Do you build for digital-only ministries — podcasts, online communities, creator-pastors?",
    a: "Absolutely. We build for the full spectrum of modern ministry. Whether your audience meets in a sanctuary, in a podcast feed, in a Discord server, in an Instagram following, or across all of those, your website should be the central home where curiosity becomes commitment. The design, structure, and integrations change based on how your ministry actually operates, but the standard of quality doesn't.",
  },
  {
    q: "I don't have 501(c)(3) status yet. Can you still build for me?",
    a: "Yes. We work with ministries at every formalization stage — from solo preachers building toward 501(c)(3) to fully established multi-campus operations. The legal structure of your ministry doesn't change the quality of website you deserve. If you do plan to formalize down the road, we'll build the site in a way that supports that transition (donation flows, transparent finances, board pages, etc.) without locking you into anything before you're ready.",
  },
  {
    q: "I have a strong social following but no website yet. Where do we start?",
    a: "Start exactly where you are. A growing audience without a real website is leaving impact on the table — every casual listener you can't convert into a follower, supporter, or member is a soul whose engagement plateaus. Claim your plan and we start building a custom site for your ministry right away. You'll see a preview during the build, and your full site is live within 14 days. From Linktree to legitimate, faster than you'd expect.",
  },
  {
    q: "How is this different from a DIY website builder or hiring a freelancer?",
    a: "Website builders hand you a template and a to-do list — you're still the one designing, fixing, and maintaining it. Freelancers disappear after launch. We design custom, build for ministry-specific needs (sermons, episodes, giving, plan-a-visit, member portals), launch in 14 days, & manage everything ongoing for one monthly rate. The build is included — no separate build fee.",
  },
  {
    q: "Can you really launch a full ministry website in 14 days?",
    a: "Yes. Once you claim your plan we kick off right away, show you a preview during the build for your feedback, and have your full site live within 14 days — every page, your sermon library, giving, and plan-a-visit, all hosted and managed. We've built the entire production process around this timeline.",
  },
  {
    q: "How much work is required from our team?",
    a: "Roughly 2-3 hours total across the build. One 20-minute kickoff call, a Google Drive folder of your logo, photos, & service or content info, & a single approval call. We handle copy, design, build, integrations, & launch. You get back to ministry.",
  },
  {
    q: "What if we don't like the design? What if we want to leave later?",
    a: "You see a preview during the build and tell us what to change, so the finished site reflects your feedback. After launch you're month-to-month — no contract, cancel anytime. If you ever want to leave, we hand off your code, content, & domain, & walk your next team through everything. Clean exit, no hostage situations.",
  },
  {
    q: "Who runs HLPR? We've never heard of you.",
    a: "HLPR is led by Tim Godson, who's managed over $1.2M in paid traffic across Google & Meta and generated $170K+ in direct client revenue across the last 5 years. The same systems that grew those businesses now power our ministry sites. You'll work directly with Tim throughout the build — and the ministry sites in our portfolio are the introduction that really matters.",
  },
  {
    q: "How does onboarding work? Who hosts the site? What happens to our existing content?",
    a: "We host everything (hosting included in your monthly fee). After your kickoff call, we migrate any existing sermons, episodes, photos, & content you want to keep, set up your domain (we'll handle the DNS), set up your zero-fee giving (keep 100% of every gift) & connect your CRM tools, & launch. Your old site stays live until your new one is approved & ready to go.",
  },
  {
    q: "What does it cost, and is there a build fee?",
    a: "There is no separate build or setup fee — the build is included in your plan. Foundation is $112/mo for the first 12 months, then $60/mo. Growth is $228/mo for the first 12 months, then $153/mo. Established is $518/mo for the first 12 months, then $363/mo. After 12 monthly payments, your price automatically drops to the lower rate from month 13.",
  },
  {
    q: "What happens after I claim my plan?",
    a: "We kick off as soon as your first payment clears. We design and build your custom site, show you a preview during the build so you can tell us what to change, and launch within 14 days. After that we handle hosting, updates, and ongoing management for you.",
  },
  {
    q: "Do you take a percentage of our online giving?",
    a: "No. Every plan includes zero-fee giving — keep 100% of every gift.",
  },
  {
    q: "What if our board doesn't approve?",
    a: "At checkout, if board approval is pending, check the board-pending box and provide the board vote date (7-45 days from checkout) and a board contact. If the board votes no on or before that board vote date, HLPR cancels and refunds in full all amounts paid under that checkout.",
  },
];

export const VIDEO = {
  id: "yM1bvu2uPrQ",
  title: "If Someone Googles Your Church Tonight, What Do They Find?",
  eyebrow: "Watch this first",
  heading: "If someone googles your church tonight, what do they find?",
  body: "A two-minute look at what a first-time visitor actually sees when they search for your ministry — and the three things that decide whether they stay or keep scrolling.",
  playLabel: "Play video: If Someone Googles Your Church Tonight, What Do They Find?",
  caption: "2 minutes · HLPR Ministries",
  watchUrl: "https://www.youtube.com/watch?v=yM1bvu2uPrQ",
  watchLabel: "Watch on YouTube",
};

// The page behind ministries.hlpr.io/preview — where the VSL link sends people.
// Its steps reuse HOW_IT_WORKS (claim → build → live in 14 days).
export const PREVIEW = {
  eyebrow: "Watch the preview",
  headline: "Watch this before you decide on your church's website.",
  sub: "Two minutes on what a first-time visitor actually sees when they search for your ministry — and how a custom site, built and managed for you, fixes it in 14 days.",
  closingHeadline: "Claim your plan and we start building.",
};
