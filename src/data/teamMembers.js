export const DEFAULT_TEAM_MEMBERS = [
  {
    slug: "manish-shahra",
    name: "Mr. Manish Shahra",
    role: "Managing Director",
    image_url: "/uploads/manish-shahra.webp",
    bio: "Industrial Production Engineering graduate with a Master's in Management from IMS Indore. He brings vast experience across agri-commodities, edible oils, dairy, real estate, wind energy, infrastructure, power, mining, housing development, and international trade.",
    full_bio: "Mr. Manish Shahra is the Managing Director of Ruchi Realty. He holds a degree in Industrial Production Engineering and a Master's in Management from IMS Indore. Over the past few decades, he has spearheaded the diversification of the Ruchi Group into real estate, infrastructure, green wind energy, power generation, mining, and international trade. His visionary leadership has driven the company's expansion into tier-1 and tier-2 Indian cities, establishing Ruchi Realty as a pioneer in quality housing and integrated residential developments.",
    is_visible: true,
    sort_order: 0,
  },
  {
    slug: "rishabh-mahajan",
    name: "Mr. Rishabh Mahajan",
    role: "Executive Director",
    image_url: "/uploads/rishabh-mahajan.webp",
    bio: "A Chartered Accountant with deep experience in finance and commercial operations. He has played an instrumental role in the growth of Ruchi Realty and its expansion across multiple locations in India.",
    full_bio: "Mr. Rishabh Mahajan serves as Executive Director at Ruchi Realty. A qualified Chartered Accountant, he oversees corporate finance, commercial operations, and legal compliance. Mr. Mahajan has been key to establishing robust financial controls and raising capital for various residential and commercial flagships. Under his stewardship, the company has completed projects with tight financial discipline and optimized handovers, building a solid foundation of trust with institutional partners and homeowners alike.",
    is_visible: true,
    sort_order: 1,
  },
  {
    slug: "sonakshi-shahra",
    name: "Ms. Sonakshi Shahra",
    role: "Executive Director",
    image_url: "/uploads/sonakshi-shahra.webp",
    bio: "A new-generation real estate leader with a Bachelor's degree in Real Estate from New York University and a Master's degree from ISB Hyderabad. She brings global education, strategic thinking, and a strong understanding of modern real estate markets.",
    full_bio: "Ms. Sonakshi Shahra brings global expertise and new-age strategy to Ruchi Realty. She completed her Bachelor's degree in Real Estate at New York University (NYU) and earned her Master's degree from the Indian School of Business (ISB), Hyderabad. At Ruchi Realty, Ms. Shahra leads project strategy, corporate communications, and digital transformation. She is dedicated to bringing architectural innovation, customer-centric software tools, and sustainable building systems to all upcoming residential developments, aligning the brand with global luxury standards.",
    is_visible: true,
    sort_order: 2,
  },
  {
    slug: "nimishek-ved",
    name: "Mr. Nimishek Ved",
    role: "Director",
    image_url: "/uploads/nimishek-ved.webp",
    bio: "A Chartered Accountant and all-India rank holder with more than 24 years of experience across infrastructure, dairy, real estate, telecom, mergers and acquisitions, transaction advisory, IBC matters, and business strategy.",
    full_bio: "Mr. Nimishek Ved is a Director at Ruchi Realty. He is an all-India rank holder Chartered Accountant with a distinguished career of over 24 years. His extensive background spans corporate restructuring, transaction advisory, mergers and acquisitions, telecommunications, and strategic business planning. His legal and strategic insights guide Ruchi Realty's corporate governance, joint ventures, and long-term land acquisition policies, steering the organization through responsible, risk-managed expansion.",
    is_visible: true,
    sort_order: 3,
  },
  {
    slug: "niroj-mishra",
    name: "Mr. Niroj Mishra",
    role: "Chief Executive Officer",
    image_url: "/uploads/niroj-mishra.webp",
    bio: "A certified business assessor and civil engineering professional with around 21 years of experience across business development, construction management, project management, contract management, marketing, sales, safety, quality, and operations.",
    full_bio: "Mr. Niroj Mishra is the Chief Executive Officer (CEO) of Ruchi Realty. A civil engineering professional and certified business assessor, he holds more than 21 years of experience in real estate and infrastructure development. He leads the operational machinery of the firm, supervising everything from architectural feasibility studies and raw material audits to site safety, contract administration, and sales execution. His disciplined approach ensures that projects meet rigorous quality benchmarks and safety standard protocols.",
    is_visible: true,
    sort_order: 4,
  },
  {
    slug: "akshay-chandre",
    name: "Mr. Akshay Chandre",
    role: "Asst. V.P. Sales, Marketing & CRM",
    image_url: "/uploads/akshay-chandre.webp",
    bio: "A real estate professional with over 20 years of expertise in sales, marketing, business strategy, and CRM across residential, commercial, retail, and plotted developments. He has worked with leading brands including Mahindra Lifespaces and Tata Realty.",
    full_bio: "Mr. Akshay Chandre leads the Sales, Marketing, and Customer Relationship Management (CRM) divisions at Ruchi Realty. With over 20 years of hands-on expertise in the real estate sector, he has previously managed portfolios for prominent developers including Tata Realty and Mahindra Lifespaces. Mr. Chandre focuses on aligning sales strategies with customer expectations and establishing premium post-possession support teams, ensuring that Ruchi Realty's dedication to buyers is felt long after the keys are delivered.",
    is_visible: false,
    sort_order: 5,
  },
];

export function normalizeTeamImageUrl(value = "") {
  const raw = String(value || "").trim();
  if (!raw) return "/assets/logo-mark.webp";
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith("/") || raw.startsWith("data:")) return raw;
  return `/${raw.replace(/^\.?\//, "")}`;
}

export function normalizeTeamMember(member = {}, index = 0) {
  const name = String(member.name || "").trim();
  const slug = String(member.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")).trim();
  const image = normalizeTeamImageUrl(member.image_url || member.img);
  const bio = String(member.bio || "").trim();
  const fullBio = String(member.full_bio || member.fullBio || bio).trim();
  const isVisible = member.is_visible !== undefined ? member.is_visible !== false : !member.hidden;
  const parsedOrder = Number(member.sort_order);
  const sortOrder = member.sort_order === "" || member.sort_order == null || Number.isNaN(parsedOrder) ? index : parsedOrder;

  return {
    id: member.id || slug || `team-${index}`,
    slug,
    name,
    role: String(member.role || "").trim(),
    image_url: image,
    img: image,
    bio,
    full_bio: fullBio,
    fullBio,
    is_visible: isVisible,
    hidden: !isVisible,
    sort_order: sortOrder,
    created_at: member.created_at || "",
    updated_at: member.updated_at || "",
  };
}

export function sortTeamMembers(members = []) {
  return [...members].sort((a, b) => {
    const ao = Number.isFinite(Number(a.sort_order)) ? Number(a.sort_order) : 9999;
    const bo = Number.isFinite(Number(b.sort_order)) ? Number(b.sort_order) : 9999;
    if (ao !== bo) return ao - bo;
    return new Date(a.created_at || 0) - new Date(b.created_at || 0);
  });
}

export function resolvePublicTeamMembers(dbMembers) {
  const source = Array.isArray(dbMembers) && dbMembers.length
    ? dbMembers
    : DEFAULT_TEAM_MEMBERS;
  return sortTeamMembers(source.map((member, index) => normalizeTeamMember(member, index)))
    .filter((member) => member.is_visible);
}
