// Single source of website copy (from PRD copy deck v1.0, 12 Dec 2026).

export const site = {
  name: "ALAM CAPITALS LIMITED",
  strapline: "Technology. Innovation. Execution. Value.",
  origin: process.env.SITE_ORIGIN || "https://www.alamcap.com",
  address: [
    "LEVEL 22, MENARA MERDEKA MAYBANK",
    "PRESINT MERDEKA 118",
    "KUALA LUMPUR",
    "WILAYAH PERSEKUTUAN",
  ],
  summary:
    "An emerging technology company delivering cloud, artificial intelligence, software engineering and cyber security solutions from Malaysia to global markets.",
  nav: [
    { href: "/", label: "Home" },
    { href: "/about-us", label: "About Us" },
    { href: "/research", label: "Research" },
    { href: "/services", label: "Services" },
    { href: "/products", label: "Products" },
    { href: "/contact-us", label: "Contact Us" },
  ],
};

export type ProductCode = "tracle" | "iqaudi" | "dengue" | "video" | "testing";

export const home = {
  h1: "Progress Begins with People.",
  intro: [
    "ALAM CAPITALS LIMITED is a Malaysia-headquartered emerging technology company specialising in Artificial Intelligence, Cloud Management, Software Development and Cyber Security.",
    "We help organizations modernize their technology infrastructure, develop intelligent digital platforms and manage complex technology transformation programs.",
    "Through strategic investments, engineering expertise and international delivery capabilities, we build technology businesses and solutions that address real-world challenges.",
  ],
  expertise: [
    { title: "Cloud & Infrastructure", anchor: "cloud-migration", text: "Helping enterprises migrate, modernise and manage their cloud infrastructure while improving performance, resilience and cost efficiency." },
    { title: "Software Engineering", anchor: "software-engineering", text: "Developing enterprise applications, mobile platforms and cloud-native software tailored to business requirements." },
    { title: "Artificial Intelligence", anchor: "emerging-technology", text: "Transforming business processes through applied AI, intelligent automation, predictive analytics and AI-powered applications." },
    { title: "Cyber Security", anchor: "cyber-security", text: "Protecting enterprise infrastructure, applications and digital assets through managed security operations, continuous monitoring and risk management." },
    { title: "Project & Program Management", anchor: "project-management", text: "Managing technology initiatives from initial planning through implementation, deployment and operational support." },
    { title: "Technology Resourcing", anchor: "managed-it", text: "Providing specialized technology professionals and dedicated engineering teams through onsite, offshore and hybrid delivery models." },
  ],
  industries: [
    "Banking and Financial Services", "Insurance", "Healthcare and Medical Technology", "Government and Public Sector",
    "Manufacturing", "Transportation and Logistics", "Travel and Hospitality", "Technology and Telecommunications",
  ],
  ctaTitle: "Let's Build Your Next Technology Initiative",
  ctaText: "From modernising existing infrastructure to developing new AI-powered products, our team works with you throughout the technology lifecycle.",
};

export const servicesPage = {
  h1: "Technology Consulting, Engineering & Managed Services",
  intro: "We bring together business consulting, technology architecture, engineering and operational support to help enterprises manage their digital transformation.",
};

export const services: { anchor: string; title: string; text: string; caps: string[] }[] = [
  { anchor: "cloud-migration", title: "Cloud Migration & Application Modernization",
    text: "We help organizations transition from traditional infrastructure to modern cloud environments while managing operational risks, application dependencies and infrastructure costs.",
    caps: ["Cloud readiness assessment and strategy", "Cloud architecture and implementation", "AWS, Microsoft Azure and Google Cloud", "Hybrid and multi-cloud management", "Legacy application modernization", "Database migration and optimization", "Disaster recovery and business continuity", "Cloud cost optimization and FinOps"] },
  { anchor: "emerging-technology", title: "Emerging Technology Consulting & Delivery",
    text: "We help enterprises evaluate emerging technologies, identify practical business applications and develop implementation roadmaps supported by measurable objectives.",
    caps: ["AI consulting and roadmap development", "Generative AI and enterprise AI agents", "AI inference engineering", "Machine learning and predictive analytics", "Computer vision and video analytics", "Conversational AI", "Intelligent process automation", "Artificial Intelligence Internet of Things (AIoT)", "Proof of concept and product development"] },
  { anchor: "software-engineering", title: "Software Development & Engineering",
    text: "We design, develop and maintain software applications that support business operations, customer engagement and digital service delivery.",
    caps: ["Enterprise software development", "Full Stack application development", "SaaS/RaaS/BaaS platform development", "API development and system integration", "Microservices architecture", "UI/UX design", "DevOps and DevSecOps", "Software testing and quality assurance", "Application maintenance and support"] },
  { anchor: "cyber-security", title: "Cyber Security & SOC as a Service",
    text: "Our Security Operations Centre (SOC) services help organizations monitor their technology environments, investigate potential threats and coordinate incident response.",
    caps: ["24/7 security monitoring", "Managed SOC services", "Security incident management", "Cloud and infrastructure security", "Application security assessment", "Vulnerability and risk management", "Identity and access management", "Security governance and compliance support", "Security reporting and advisory"] },
  { anchor: "project-management", title: "Project & Program Management",
    text: "We provide structured management for technology projects involving multiple stakeholders, vendors, business units and delivery teams.",
    caps: ["Project Management Office (PMO)", "Enterprise program management", "Digital transformation management", "Budget and resource management", "Vendor and stakeholder coordination", "Risk and dependency management", "Agile and hybrid delivery", "Implementation and deployment governance", "Post-implementation support"] },
  { anchor: "forward-deployed-engineering", title: "Forward Deployed Engineering",
    text: "Our engineers work directly alongside client teams to understand operational challenges, develop tailored solutions and integrate technology into existing business environments.",
    caps: ["Embedded engineering teams", "Onsite and remote technical delivery", "Enterprise AI implementation", "Rapid prototyping", "Business process integration", "Production deployment", "Knowledge transfer and technical training"] },
  { anchor: "managed-it", title: "Managed IT Services & Technology Resourcing",
    text: "We support organisations with ongoing IT operations and access to specialised technology professionals across emerging and legacy technologies.",
    caps: ["Managed infrastructure services", "Network Operations Centre (NOC)", "Database administration", "Application production support", "Dedicated development teams", "Cloud and cyber security specialists", "Legacy technology specialists", "Offshore development centres", "Contract and project-based resourcing"] },
];

export const productsPage = {
  h1: "Applied AI for Real-World Challenges",
  intro: "Our product development focuses on practical applications of artificial intelligence across recruitment, healthcare, security and enterprise operations.",
};

export type Action = { label: string; href?: string; };

export const products: {
  /** `url`: the product's own website. Its name, picture and entry in the list at the top of the page open it. */
  anchor: ProductCode; name: string; url?: string; subtitle: string; status?: string; text: string[];
  capsLabel: string; caps: string[]; audience?: string; qualification?: string; actions: Action[];
}[] = [
  { anchor: "tracle", name: "tracle.ai", url: "https://www.tracle.ai", subtitle: "AI-Powered Recruitment Intelligence",
    text: ["tracle.ai is an intelligent recruitment platform designed to help enterprises and recruitment agencies source, evaluate and validate candidates against specific job requirements.",
      "The platform analyses candidate profiles, professional experience and project evidence to help recruiters make informed hiring decisions."],
    capsLabel: "Key capabilities",
    caps: ["Intelligent candidate sourcing", "Job description analysis", "CV and professional profile assessment", "Candidate-to-job matching", "Technical skills evaluation", "Experience and credential validation", "AI-assisted interview preparation", "Recruitment analytics and reporting"],
    audience: "Recruitment agencies, enterprise HR departments, technology companies and talent acquisition teams.",
    actions: [{ label: "Explore tracle.ai", href: "https://www.tracle.ai" }, { label: "Request a Demo" }] },
  { anchor: "iqaudi", name: "iQAudi", url: "https://iqaudi.com", subtitle: "AI-Based Cyber Security & Audit Platform",
    text: ["iQAudi is an AI-based cyber security and audit platform designed for organisations across multiple industries.",
      "The platform also supports cyber insurance underwriting, bringing cyber security and audit together with the assessment of cyber risk."],
    capsLabel: "Platform areas",
    caps: ["AI-based cyber security", "AI-based audit", "Multi-industry use", "Cyber insurance underwriting"],
    audience: "Organisations across multiple industries and cyber insurance underwriting teams.",
    actions: [{ label: "Visit iqaudi.com", href: "https://iqaudi.com" }, { label: "Request a Demonstration" }] },
  { anchor: "dengue", name: "Dengue Early Identification & Management", subtitle: "AI-Assisted Mobile Healthcare", status: "In development",
    text: ["An AI-assisted mobile healthcare initiative being developed to support early identification of patients who may be at risk of dengue-related deterioration.",
      "The proposed platform combines smartphone camera analysis, physiological indicators, reported symptoms and patient history to support clinical assessment and follow-up monitoring."],
    capsLabel: "Proposed capabilities",
    caps: ["Smartphone camera-based health screening", "Non-contact physiological signal analysis", "AI-assisted risk assessment", "Patient monitoring and trend analysis", "Clinical decision support", "Early warning notifications for clinical review", "Healthcare provider dashboards", "Population-level health reporting"],
    qualification: "The initiative is intended to complement clinical assessments and laboratory testing, with its predictive capabilities subject to clinical validation.",
    actions: [{ label: "Explore Research Collaboration" }] },
  { anchor: "video", name: "AI-Powered Video Analytics", url: "https://airivu.ai", subtitle: "Intelligent Security & Surveillance",
    text: ["An AI-based video analytics solution designed to help organisations monitor physical environments, identify unusual activities and improve operational visibility through camera infrastructure."],
    capsLabel: "Key capabilities",
    caps: ["Real-time video analytics", "Object and activity recognition", "Workplace safety monitoring", "Automated incident notifications", "Crowd and occupancy analytics", "Centralised monitoring dashboards"],
    actions: [{ label: "Visit airivu.ai", href: "https://airivu.ai" }, { label: "Request a Demonstration" }] },
  { anchor: "testing", name: "AI-Powered Software Testing", subtitle: "Intelligent Quality Engineering",
    text: ["An AI-assisted software testing solution designed to help development teams automate repetitive testing activities, improve test coverage and identify software defects earlier in the development lifecycle."],
    capsLabel: "Key capabilities",
    caps: ["Automated test case generation", "Functional and regression testing", "API testing", "Web and mobile application testing", "Defect analysis", "Continuous testing integration", "Quality assurance reporting"],
    actions: [{ label: "Speak to Our Product Team" }] },
];

export const about = {
  h1: "Building Technology Businesses with Purpose",
  intro: [
    "ALAM CAPITALS LIMITED is an emerging technology and strategic investment company headquartered in Kuala Lumpur, Malaysia, with an international network of engineering and research capabilities.",
    "We specialise in Artificial Intelligence, Cloud Computing, Software Engineering, Cyber Security and enterprise technology management.",
    "Our business combines technology consulting, product development, strategic investments and hands-on project delivery. We work with enterprises, government institutions, technology partners and research organisations to develop solutions that address operational and industry-specific challenges.",
    "Through our group companies and technology partners, we bring together expertise in software development, AI research, healthcare technology, intelligent surveillance and automated software testing.",
  ],
  vision: "To become a globally recognised technology group that develops intelligent, accessible and commercially sustainable solutions for businesses and communities.",
  mission: "To help organisations adopt emerging technologies through practical consulting, responsible innovation, engineering expertise and accountable project delivery.",
  ecosystemIntro: "Our technology ecosystem brings together specialist companies across complementary areas of engineering and innovation.",
  companies: [
    { name: "AIRIVU Innovation Machina UK Ltd", spec: "AI-powered security, surveillance and computer vision" },
    { name: "iQAudi LLP", spec: "AI-assisted software testing and quality engineering" },
    { name: "Nuralx Infotech Pvt. Ltd.", spec: "Enterprise software development and global technology delivery" },
    { name: "Applied Minds Global Innovations", spec: "Healthcare technology, AI research and medical innovation" },
  ],
  regions: [
    { country: "Malaysia", role: "Corporate Headquarters", text: "Corporate strategy, business development, investment management, enterprise consulting and program governance." },
    { country: "United Kingdom", role: "Technology Research & Innovation", text: "Artificial intelligence, computer vision, security technologies and healthcare innovation." },
    { country: "India", role: "Engineering & Global Delivery", text: "Software development, cloud engineering, product development, quality assurance and offshore technical support." },
  ],
  reasons: [
    "Combined technology and business expertise", "End-to-end project ownership", "Emerging and legacy technology capabilities",
    "Flexible global delivery models", "Security-conscious engineering", "Research and product innovation", "Long-term technology partnerships",
  ],
};

/** The foundation's own website, linked from the Research page. */
export const irairf = { name: "Institute of Robotics and Artificial Intelligence Research Foundation (IRAIRF)", short: "IRAIRF", url: "https://irairf.com/" };

export const research = {
  h1: "Research: IRAIRF Partnership",
  /** "[...]" marks a link to the foundation's website. */
  text: [
    `ALAM CAPITALS BERHAD and the [${irairf.name}] share a vision for global emerging technology research and product development. The partnership aims to connect researchers, industry experts, universities and businesses to turn advances in areas such as artificial intelligence, robotics and quantum computing into practical products for public use. [${irairf.short}] describes research and industry collaboration as central to its work.`,
    `Talent development is equally important to that vision. Through hands-on projects, internships, and upskilling and reskilling programmes, the partnership seeks to build a global pool of people equipped to develop and apply new technologies. Its long-term goal is to democratise technological advancement: making useful innovations and the skills to create them more accessible to communities worldwide. [${irairf.short}] lists research, upskilling and reskilling as its core priorities.`,
  ],
  /** The three calls to action. `anchor` is also the WhatsApp topic; `points` are words from the text above. */
  joins: [
    { anchor: "research-program", title: "Research Program", cta: "Register for the Research Program", points: ["Artificial intelligence", "Robotics", "Quantum computing"] },
    { anchor: "internship", title: "Internship", cta: "Register for an Internship", points: ["Hands-on projects", "Upskilling", "Reskilling"] },
    { anchor: "malaysia-chapter", title: "Chapter in Malaysia", cta: "Join the Chapter in Malaysia", points: ["Researchers", "Industry experts", "Universities", "Businesses"] },
  ],
};

/** Opens the call for angel investors to the public: its page, its links on the site and its registration. Read when building. */
export const offerOpen = process.env.NEXT_PUBLIC_OFFER_OPEN === "1";

/**
 * The proposed angel round at /investors. Every figure on the page, in the form, in the chat message and in the admin area comes from here.
 * `raise` US dollars buy `dilution` percent of the company, so USD 1,000 is 0.02%. Change `raise` and every percentage follows.
 */
export const offer = {
  company: "ALAM CAPITALS BERHAD",
  step: 1000, dilution: 20, raise: 1000000, year: "2030",
  journey: "Be part of our proposed journey towards the Bursa Malaysia LEAP Market by 2030.",
  status: "Proposed offering, subject to legal and regulatory confirmation.",
};
export const usd = (n: number) => `USD ${n.toLocaleString("en-US")}`;
/** The part of the company that an amount stands for, in percent. */
export const allocation = (amount: number) => Number(((amount * offer.dilution) / offer.raise).toFixed(6));
export const percent = (n: number) => `${n.toLocaleString("en-US", { maximumFractionDigits: 6 })}%`;
export const offerNotes = [
  "This offering is proposed. It is subject to legal and regulatory confirmation, and its terms may change.",
  `The percentages are proposed. They are worked out from ${percent(offer.dilution)} of the company for a total of ${usd(offer.raise)}. The final allocation will be set out in the offer documents.`,
  "ALAM CAPITALS BERHAD is incorporated in Malaysia. The equivalent amount in Malaysian Ringgit and the way US dollars are converted will be set out in the offer documents.",
  "Registering tells us you are interested. It is not a payment, an allocation or a contract. Please do not send money until you have received and read the offer documents.",
  "A LEAP Market listing by 2030 is a goal, not a promise. An investment can lose value, and a stake in an unlisted company can be hard to sell.",
];

export const contact = {
  h1: "Let's Start a Conversation",
  intro: "Whether you are planning a cloud migration, developing an AI-powered product, strengthening your cyber security or expanding your technology team, we are ready to discuss your requirements.",
  purposes: [
    { title: "Business Enquiries", about: "consultation", text: "Connect with our consulting and business development teams to explore how we can support your technology objectives." },
    { title: "Technology Partnerships", about: "partnership", text: "We welcome collaborations with technology companies, cloud providers, software vendors, universities and research institutions." },
    { title: "Investment & Strategic Collaboration", about: "investment", text: "We work with entrepreneurs, innovators and strategic investors interested in developing and commercialising emerging technologies." },
  ],
};
