const IMG_TOWER = [
  "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1496307653780-42ee777d4833?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1200&q=80",
];

const IMG_LIVING = [
  "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
];

const IMG_PEOPLE = [
  "https://images.unsplash.com/photo-1609220136736-443140cffec6?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1611095973763-414019e72400?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=1200&q=80",
];

const STATS = [
  { num: 15, suffix: "Mn+", label: "Area developed 15 million + sq.ft." },
  { num: 18, suffix: "+ Years", label: "In real estate, creating places people value." },
  { num: 3, suffix: " Cities", label: "Kolkata, Indore and Bhopal." },
  { num: 17, suffix: "+", label: "Projects" },
];

const TRUST = [
  {
    icon: "shield-check", no: "01", title: "Project details you can verify",
    body: "Plans, specifications, approvals and RERA information, where applicable, should be easy to review before a site visit."
  },
  {
    icon: "ruler", no: "02", title: "Specifications stated clearly",
    body: "Materials, fittings and finishes should be presented in plain language and matched to approved project documents."
  },
  {
    icon: "handshake", no: "03", title: "Support after possession",
    body: "A handover is not the end of the relationship. Buyers should know whom to contact and how support is handled."
  },
  {
    icon: "calendar-check", no: "04", title: "Updates through construction",
    body: "Milestones and material changes should be communicated clearly, without making buyers chase information."
  },
  {
    icon: "map-pin", no: "05", title: "Locations chosen for daily life",
    body: "Projects should explain real connectivity to work, education, healthcare and essential services."
  },
];

const QUOTES = [
  {
    text: "What they showed us in the model home is what we live in today. Nothing was quietly swapped, nothing was oversold.",
    name: "Sandip & Rituparna Ghosh", project: "Active Acres, Kolkata"
  },
  {
    text: "When a question came up two years after handover, the same person who sold us the home picked up the call. That is rare.",
    name: "Dr. Meera Iyer", project: "Oscar Billionaires, Indore"
  },
  {
    text: "Nothing was oversold. What they showed us in the specification is exactly what we live in now.",
    name: "Arvind Khandelwal", project: "Ruchi Lifescapes, Bhopal"
  },
];

const AWARDS = [
  { name: "Property Show Award by CREDAI", year: "" },
  { name: "Malwa Vyapar Awards", year: "" },
  { name: "Ultra High Luxury Developer of the Year Award", year: "" },
  { name: "Visith Atithi Awards", year: "" },
  { name: "Property Fair Awards by HDFC", year: "" },
  { name: "Most Prestigious Property Exhibition", year: "" },
  { name: "Property Auto Expo Award", year: "" },
  { name: "Property & Auto Fair Awards", year: "" },
  { name: "Times Property Show Award", year: "" },
];

const PRESS = [
  { date: "Jul 2024", head: "A tree-plantation drive takes root at Saatvik Green, Indore.", img: IMG_TOWER[5] },
  { date: "Jun 2024", head: "One Victoria, our New Town, Kolkata residence, is unveiled at Novotel.", img: IMG_TOWER[0] },
  { date: "May 2023", head: "Ruchi Group reports its FY23 results.", img: IMG_TOWER[8] },
  { date: "Feb 2023", head: "Innovative Marketing Concept of the Year 2022 goes to Ruchi Group.", img: IMG_LIVING[1] },
  { date: "Feb 2023", head: "Ruchi Group acquires a 60-acre land parcel in Kolkata.", img: IMG_TOWER[3] },
  { date: "Apr 2016", head: "Active Acres named Outstanding Project of the Year at the Golden Brick Awards, Dubai.", img: IMG_TOWER[2] },
  { date: "Mar 2015", head: "Active Acres receives the NDTV Premium Apartment Project of the Year, Central & East India.", img: IMG_TOWER[6] },
];

const BLOG = [
  {
    cat: "Kolkata luxury projects",
    title: "Discover the Pinnacle of Luxury Living at One Victoria in New Town, Kolkata",
    date: "December 28, 2024",
    author: "deepak ruchi_realty",
    slug: "one-victoria-kolkata-luxury-living",
    url: "https://ruchirealty.com/one-victoria-kolkata-the-future-of-real-estate-unveiling-growth-in-indore-and-kolkatas-new-town/",
    originalImage: "https://ruchirealty.com/wp-content/uploads/2024/12/One-Victoria-Kolkata.jpg",
    imageAlt: "One Victoria Kolkata",
    img: "assets/blogs/one-victoria-kolkata.webp",
    excerpt: "A premium look at One Victoria as a high-rise residential address in New Town, Kolkata, with 3 BHK and 4 BHK homes shaped around connectivity, lifestyle, and long-term value.",
    content: "One Victoria is positioned as a premium high-rise residential project in New Town, Kolkata, with modern 3 BHK and 4 BHK apartments for buyers seeking skyline-oriented living.\n\nThe article frames New Town as a strong residential address because of its access to IT hubs, retail, education, healthcare, and airport connectivity.\n\nIt also highlights lifestyle amenities such as a sky deck, infinity pool, clubhouse, gym, yoga and jogging spaces, and landscaped gardens, presenting the project as both a lifestyle upgrade and a long-term investment opportunity.",
    cta: "Read Original",
    internalLink: "Projects.html#city=Kolkata",
  },
  {
    cat: "Market growth / investment",
    title: "The Future of Real Estate: Unveiling Growth in Indore and Kolkata’s New Town",
    date: "December 25, 2024",
    author: "Ruchi Realty",
    slug: "real-estate-growth-indore-kolkata-new-town",
    url: "https://ruchirealty.com/the-future-of-real-estate-unveiling-growth-in-indore-and-kolkatas-new-town/",
    originalImage: "https://ruchirealty.com/wp-content/uploads/2024/09/real-estate-growth.png",
    imageAlt: "Real Estate Growth",
    img: "assets/blogs/real-estate-growth-indore-kolkata.webp",
    excerpt: "A market explainer on two strategic growth corridors: Indore and Kolkata's New Town, and why both matter for homebuyers and investors.",
    content: "This article frames India's real-estate growth through Indore and Kolkata New Town, two markets shaped by infrastructure, connectivity, and rising residential demand.\n\nIndore is presented as a Tier-2 growth hub with central location advantages, industrial momentum, infrastructure upgrades, and Smart City development.\n\nNew Town, Kolkata is positioned as a planned urban corridor supported by IT activity, connectivity, and demand for well-located residential communities.",
    cta: "Read Original",
    internalLink: "Projects.html",
  },
  {
    cat: "Kolkata luxury projects",
    title: "Top 5 Residential Projects in Kolkata by Ruchi Realty",
    date: "December 23, 2024",
    author: "Ruchi Realty",
    slug: "top-5-residential-projects-kolkata",
    url: "https://ruchirealty.com/top-5-residential-projects-in-kolkata-by-ruchi-realty/",
    originalImage: "https://ruchirealty.com/wp-content/uploads/2024/07/Top-5-Residential-Projects-in-Kolkata-by-Ruchi-Realty.webp",
    imageAlt: "Top 5 Residential Projects in Kolkata by Ruchi Realty",
    img: "assets/blogs/top-5-residential-projects-kolkata.webp",
    excerpt: "A project-discovery guide covering Active Acres, One Victoria, One Prime, One Rajarhat, and Angelica across Kolkata.",
    content: "This listicle introduces five Ruchi Realty residential projects in Kolkata: Active Acres, One Victoria, One Prime, One Rajarhat, and Angelica.\n\nThe focus is on location, lifestyle value, everyday convenience, and amenities, helping buyers compare multiple Ruchi Realty addresses in one place.\n\nIt is useful for project discovery, internal linking, and search-led content around residential projects in Kolkata.",
    cta: "Read Original",
    internalLink: "Projects.html#city=Kolkata",
    internal_links: [
      { label: "One Victoria", url: "/projects/one-victoria-new-town" },
      { label: "Active Acres", url: "/projects/active-acres-angelica" },
      { label: "One Rajarhat", url: "/projects/one-rajarhat" },
      { label: "One Prime Residential", url: "/projects/one-prime-residential" },
      { label: "Angelica", url: "/projects/active-acres-angelica#project-details" },
    ],
  },
  {
    cat: "Plot buyer education",
    title: "How to Evaluate the Value of a Plot: Key Factors to Consider",
    date: "June 5, 2024",
    author: "Ruchi Realty",
    slug: "how-to-evaluate-plot-value",
    url: "https://ruchirealty.com/how-to-evaluate-the-value-of-a-plot/",
    originalImage: "https://ruchirealty.com/wp-content/uploads/2024/06/Plot.png",
    imageAlt: "Plot value evaluation guide",
    img: "assets/blogs/evaluate-plot-value.webp",
    excerpt: "A practical buyer guide explaining why plot value depends on more than size and asking price.",
    content: "This educational guide explains that plot value depends on location, accessibility, zoning, dimensions, soil, topography, utilities, and surrounding development.\n\nIt encourages buyers to check infrastructure, nearby amenities, legal documents, and market trends before committing to land or plotted developments.\n\nThe article works well as trust-building content for buyers evaluating plotted residential developments or long-term land investments.",
    cta: "Read Original",
    internalLink: "Projects.html#type=Residential",
  },
  {
    cat: "Market growth / investment",
    title: "Investment Advantages in Real Estate Sector in Indore",
    date: "May 7, 2024",
    author: "Ruchi Realty",
    slug: "investment-advantages-indore-real-estate",
    url: "https://ruchirealty.com/investment-advantages-in-real-estate-sector-2/",
    originalImage: "https://ruchirealty.com/wp-content/uploads/2024/05/Investment-Advantages-in-Real-Estate-Sector.webp",
    imageAlt: "Investment Advantages in Real Estate Sector",
    img: "assets/blogs/indore-real-estate-investment.webp",
    excerpt: "A focused look at why Indore's infrastructure, connectivity, industrial growth, and planned development are attracting property investors.",
    content: "The article positions Indore as a fast-growing real-estate market with strong infrastructure, economic appeal, and central location advantages.\n\nIt highlights connectivity, industrial growth, planned development, residential demand, rental potential, and appreciation possibilities as investment drivers.\n\nRuchi Realty's presence in Indore is connected with trusted development, prime locations, amenities, and long-term value.",
    cta: "Read Original",
    internalLink: "Projects.html#city=Indore",
  },
  {
    cat: "Project-led Indore content",
    title: "Ruchi Lifescapes Indore: Where Luxury Meets Serenity in Premium Plots",
    date: "May 3, 2024",
    author: "Ruchi Realty",
    slug: "ruchi-lifescapes-indore-premium-plots",
    url: "https://ruchirealty.com/premium-plots-in-indore-2/",
    originalImage: "https://ruchirealty.com/wp-content/uploads/2024/05/ruchi-life-min.png",
    imageAlt: "Ruchi Lifescapes Indore premium plots",
    img: "assets/blogs/ruchi-lifescapes-indore-premium-plots.webp",
    excerpt: "A project-led article presenting Ruchi Lifescapes Indore as a premium plotted residential development in Jhalaria.",
    content: "Ruchi Lifescapes Indore is introduced as a premium plotted development in Jhalaria, Indore, with plots, villas, and row-house style lifestyle possibilities.\n\nThe article mentions amenities such as clubhouse, pool, gardens, gym, children's play areas, basketball, and tennis.\n\nIt positions the development around convenience, safety, greenery, community lifestyle, and future value.",
    cta: "Read Original",
    internalLink: "Projects.html#city=Indore",
  },
  {
    cat: "Plot buyer education",
    title: "Buying property for the first time? Here’s your buyer’s guide to the right purchase",
    date: "April 20, 2024",
    author: "Ruchi Realty",
    slug: "first-time-property-buyer-guide",
    url: "https://ruchirealty.com/buying-property-for-the-first-time-heres-your-buyers-guide-to-the-right-purchase/",
    originalImage: "https://ruchirealty.com/wp-content/uploads/2023/12/blog9.webp",
    imageAlt: "Buying Property",
    img: "assets/blogs/first-time-property-buyer-guide.webp",
    excerpt: "A beginner-friendly guide covering budgeting, additional costs, location, property type, amenities, and long-term livability.",
    content: "This buyer guide walks first-time property buyers through budgeting, additional costs, location decisions, property type, and lifestyle fit.\n\nIt explains the importance of amenities, long-term livability, connectivity, convenience, and appreciation potential.\n\nRuchi Lifescapes is referenced as an example of a feature-rich residential option for buyers comparing long-term choices.",
    cta: "Read Original",
    internalLink: "#contact",
  },
  {
    cat: "Project-led Indore content",
    title: "Unleash the Potential of Oscar Pride:A Wise Investment for Growing Returns",
    date: "April 15, 2024",
    author: "Ruchi Realty",
    slug: "oscar-pride-indore-investment",
    url: "https://ruchirealty.com/unleash-the-potential-of-oscar-pridea-wise-investment-for-growing-returns/",
    originalImage: "https://ruchirealty.com/wp-content/uploads/2023/12/blog6.webp",
    imageAlt: "Oscar Pride Investment",
    img: "assets/blogs/oscar-pride-investment.webp",
    excerpt: "An investment-focused article on Oscar Pride, its Kanadia Main Road context, Bypass connectivity, and long-term growth potential.",
    content: "Oscar Pride is presented as a residential investment opportunity in Indore, with attention to Kanadia Main Road and Bypass connectivity.\n\nThe article mentions nearby lifestyle and education anchors, including schools and retail destinations, while emphasizing design, amenities, and appreciation potential.\n\nIt frames Oscar Pride as a smart choice for buyers seeking growing returns in Indore.",
    cta: "Read Original",
    internalLink: "Projects.html#city=Indore",
  },
  {
    cat: "Project-led Indore content",
    title: "Ruchi Lifescapes: An Epitome of Serene Lifestyle",
    date: "March 21, 2024",
    author: "Ruchi Realty",
    slug: "ruchi-lifescapes-serene-lifestyle",
    url: "https://ruchirealty.com/ruchi-lifescapes-an-epitome-of-serene-lifestyle/",
    originalImage: "https://ruchirealty.com/wp-content/uploads/2023/09/ruchi_lifespace_blog2.webp",
    imageAlt: "Ruchi Lifescapes Bhopal",
    img: "assets/blogs/ruchi-lifescapes-serene-lifestyle.webp",
    excerpt: "A lifestyle-led piece around peaceful living, green open spaces, and community-focused residential design.",
    content: "This article highlights peaceful living, green open spaces, and community-focused planning at Ruchi Lifescapes.\n\nIt mentions amenities such as clubhouse, wide roads, gardens, pool, gym, children's areas, basketball, and security.\n\nThe piece connects lifestyle comfort with connectivity to highways, malls, and schools.",
    cta: "Read Original",
    internalLink: "Projects.html#type=Residential",
  },
  {
    cat: "Project-led Indore content",
    title: "Owning a Home at Oscar Pride: The Benefits of Gated Community Living",
    date: "March 9, 2024",
    author: "Ruchi Realty",
    slug: "oscar-pride-gated-community-living",
    url: "https://ruchirealty.com/owning-a-home-at-oscar-pride-the-benefits-of-gated-community-living/",
    originalImage: "https://ruchirealty.com/wp-content/uploads/2023/12/blog_5.webp",
    imageAlt: "Oscar Pride Park",
    img: "assets/blogs/oscar-pride-gated-community.webp",
    excerpt: "A clear guide to gated-community benefits, using Oscar Pride's secure, amenity-led environment as the example.",
    content: "The article explains gated community benefits such as security, privacy, shared amenities, and a stronger community environment.\n\nOscar Pride is described around its 8-acre setting near Kanadia Main Road, Indore, with guarded entry, CCTV, controlled access, and safe play areas.\n\nLifestyle amenities mentioned include gym, lily pond, temple, kids' play area, selfie wall, BBQ space, jogging track, and senior garden.",
    cta: "Read Original",
    internalLink: "Projects.html#city=Indore",
  },
  {
    cat: "Market growth / investment",
    title: "Why should you Invest in Real Estate in 2024",
    date: "February 18, 2024",
    author: "Ruchi Realty",
    slug: "why-invest-in-real-estate-2024",
    url: "https://ruchirealty.com/why-should-you-invest-in-real-estate-in-2023/",
    originalImage: "https://ruchirealty.com/wp-content/uploads/2023/09/Real-Estate_blog1.webp",
    imageAlt: "Growth Ruchi Realty",
    img: "assets/blogs/invest-in-real-estate-2024.webp",
    excerpt: "A top-funnel investment article covering infrastructure, market recovery, Tier-2 growth, and plotted investment demand.",
    content: "This investment article discusses real-estate opportunity in India with focus on Tier-2 and Tier-3 growth markets.\n\nIt mentions infrastructure development, government initiatives, market recovery, and plotted investment demand.\n\nIndore is used as an example market, with references to Ruchi Lifescapes, Oscar Pride, and Saatvik Vihar. The original URL ends in 2023 while the visible title references 2024, so any migration should preserve or redirect carefully.",
    cta: "Read Original",
    internalLink: "Projects.html#city=Indore",
  },
  {
    cat: "Project-led Indore content",
    title: "Experience Luxury Living at Ruchi Lifescapes",
    date: "February 5, 2024",
    author: "Ruchi Realty",
    slug: "ruchi-lifescapes-luxury-living",
    url: "https://ruchirealty.com/experience-luxury-living-at-ruchi-lifescapes-discover-your-dream-plot/",
    originalImage: "https://ruchirealty.com/wp-content/uploads/2024/05/ruchi-life-min.png",
    imageAlt: "Ruchi Lifescapes luxury plotted community",
    img: "assets/blogs/ruchi-lifescapes-luxury-living.webp",
    excerpt: "An aspiration-led plot-buying article about building a future home in a planned, green, amenity-rich community.",
    content: "Ruchi Lifescapes is positioned as a luxury plotted community for buyers who want to build a dream home around future lifestyle needs.\n\nThe article highlights planned residential living, green landscapes, connectivity, amenities, and peaceful surroundings.\n\nIt blends lifestyle aspiration with investment value for plot buyers.",
    cta: "Read Original",
    internalLink: "Projects.html#type=Residential",
  },
  {
    cat: "Plot buyer education",
    title: "How To Know You’re Getting A Good Price 2023",
    date: "December 20, 2023",
    author: "Ruchi Realty",
    slug: "good-property-price-guide",
    url: "https://ruchirealty.com/how-to-know-youre-getting-a-good-price/",
    originalImage: "https://ruchirealty.com/wp-content/uploads/2023/12/blog10.webp",
    imageAlt: "Investment Opportunity",
    img: "assets/blogs/good-property-price.webp",
    excerpt: "A buyer education piece on comparing similar properties, understanding local demand, and evaluating whether a price is fair.",
    content: "This guide explains how buyers can assess whether a property is priced fairly before negotiating or closing a deal.\n\nIt recommends comparing similar properties, reviewing listings, and understanding local supply and demand.\n\nThe article also suggests considering future development prospects, lender valuation, inspection findings, and repair or improvement costs.",
    cta: "Read Original",
    internalLink: "#contact",
  },
];

const HERO_IMG = {
  about: "assets/about-family.webp",
  aboutCorner: "/assets/projects/one-rajarhat.webp",
  aboutAlt: "/assets/about-home-1.webp",
  testimonial: "https://images.unsplash.com/photo-1611095973763-414019e72400?auto=format&fit=crop&w=1200&q=80",
  contact: "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80",
};

const VIDEO_TESTIMONIALS = [
  { customerName: "Active Acres Homeowners", customerRole: "Resident couple", project: "Active Acres", city: "Kolkata", dur: "2:14", quote: "We moved in on the date in our agreement.", poster: "assets/testimonial_1.webp", video: "https://www.youtube.com/embed/GTYs3ZynAQU?feature=oembed&autoplay=1&rel=0&controls=0" },
  { customerName: "Saatvik Vihar Homeowner", customerRole: "Resident", project: "Saatvik Vihar", city: "Indore", dur: "1:48", quote: "The same person still picks up the phone.", poster: "assets/testimonial_2.webp", video: "https://www.youtube.com/embed/S4hnOtmQA9s?feature=oembed&autoplay=1&rel=0&controls=0" },
  { customerName: "Ruchi Lifescapes Homeowner", customerRole: "Resident", project: "Ruchi Lifescapes", city: "Indore", dur: "2:32", quote: "Exactly what the specification showed us.", poster: "assets/testimonial_3.webp", video: "https://www.youtube.com/embed/ZDJWHNFzjXc?feature=oembed&autoplay=1&rel=0&controls=0" },
  { customerName: "Ashmit Patel", customerRole: "Project reviewer", project: "Ruchi Lifescapes", city: "Indore", dur: "3:05", quote: "A home our children grew into.", poster: "assets/testimonial_4.webp", video: "https://www.youtube.com/embed/rRzZ4gAwLjY?feature=oembed&autoplay=1&rel=0&controls=0" },
  { customerName: "Ruchi Lifescapes Family", customerRole: "Resident family", project: "Ruchi Lifescapes", city: "Indore", dur: "1:57", quote: "Handed over, exactly as promised.", poster: "assets/testimonial_5.webp", video: "https://www.youtube.com/embed/Gsv3Kwl4k8U?feature=oembed&autoplay=1&rel=0&controls=0" },
  { customerName: "One Victoria Homeowners", customerRole: "Resident couple", project: "One Victoria", city: "Kolkata", dur: "2:41", quote: "Light and air in every room.", poster: "assets/testimonial_6.webp", video: "https://player.vimeo.com/video/1106022712?autoplay=1&rel=0&controls=0#t=" },
  { customerName: "One Victoria Residents", customerRole: "Resident family", project: "One Victoria", city: "Kolkata", dur: "2:09", quote: "A community that began with shade.", poster: "assets/testimonial_7.webp", video: "https://player.vimeo.com/video/1106028174?autoplay=1&rel=0&controls=0#t=" },
  { customerName: "One Victoria Homeowners", customerRole: "Resident testimonial", project: "One Victoria", city: "Kolkata", dur: "1:39", quote: "Trust we could check before we signed.", poster: "assets/testimonial_8.webp", video: "https://player.vimeo.com/video/1106030671?autoplay=1&rel=0&controls=0#t=" },
  { customerName: "One Victoria Residents", customerRole: "Resident testimonial", project: "One Victoria", city: "Kolkata", dur: "1:39", quote: "Trust we could check before we signed.", poster: "assets/testimonial_9.webp", video: "https://player.vimeo.com/video/1106031951?autoplay=1&rel=0&controls=0#t=" },
];

export const SHOWREEL = "/assets/hero_video_new.mp4";
export const MOBILE_SHOWREEL = "/assets/hero_video_mobile.mp4";

export {
  STATS,
  TRUST,
  QUOTES,
  AWARDS,
  PRESS,
  BLOG,
  IMG_TOWER,
  IMG_LIVING,
  IMG_PEOPLE,
  HERO_IMG,
  VIDEO_TESTIMONIALS,
};
