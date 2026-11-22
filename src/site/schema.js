/**
 * The Learning Opts public website's content model: the block library, the two
 * site-wide settings blocks, the addresses the app already uses, and today's seven
 * pages as the default content.
 *
 * Pure data. This file imports nothing, so a Node script can import it to write
 * `cms-schema.json` and the dashboard can read the same thing over HTTP.
 *
 * Every default below is today's wording, moved out of the page components unchanged.
 */

/* ── Icons ────────────────────────────────────────────────────────────────── */

/** Every icon class string the site uses. An `icon` field holds one of these. */
export const ICON_NAMES = [
  // Bootstrap Icons
  "bi bi-rocket-takeoff",
  "bi bi-check-circle",
  "bi bi-graph-up-arrow",
  "bi bi-graph-up",
  "bi bi-lightbulb",
  "bi bi-shield-check",
  "bi bi-people-fill",
  "bi bi-people",
  "bi bi-cash-stack",
  "bi bi-list-check",
  "bi bi-bar-chart",
  "bi bi-pie-chart",
  "bi bi-laptop",
  "bi bi-patch-check",
  "bi bi-geo-alt",
  "bi bi-telephone",
  "bi bi-envelope",
  "bi bi-file-earmark-pdf",
  "bi bi-file-earmark-check",
  "bi bi-file-earmark-spreadsheet",
  "bi bi-play-circle",
  "bi bi-journal-text",
  "bi bi-image",
  "bi bi-person-badge",
  "bi bi-book",
  "bi bi-credit-card",
  "bi bi-question-circle",
  "bi bi-lightning-charge-fill",
  "bi bi-person-gear",
  "bi bi-collection-play",
  "bi bi-cpu",
  "bi bi-bar-chart-steps",
  "bi bi-twitter-x",
  "bi bi-facebook",
  "bi bi-instagram",
  "bi bi-linkedin",
  // Font Awesome (header menu)
  "fa-solid fa-building-user fa-2x",
  "fa-solid fa-building fa-2x",
  "fa-solid fa-blog fa-2x",
  "fa-brands fa-sourcetree fa-2x",
  "fa-brands fa-hire-a-helper fa-2x",
];

export const ICON_OPTIONS = ICON_NAMES.map((value) => ({
  value,
  label: value
    .split(" ")
    .filter((t) => t !== "fa-2x")
    .pop()
    .replace(/^(bi|fa)-/, "")
    .replace(/-/g, " "),
}));

/* ── Field helpers (they only build plain objects) ───────────────────────── */

const text = (name, label, extra) => ({ name, label, kind: "text", ...extra });
const richtext = (name, label, extra) => ({ name, label, kind: "richtext", ...extra });
const icon = (name, label = "Icon") => ({ name, label, kind: "icon", options: ICON_OPTIONS });
const image = (name, label = "Image", extra) => ({ name, label, kind: "image", ...extra });
const link = (name, label) => ({ name, label, kind: "link" });
const bool = (name, label, extra) => ({ name, label, kind: "boolean", ...extra });
const number = (name, label, extra) => ({ name, label, kind: "number", ...extra });
const select = (name, label, options, extra) => ({ name, label, kind: "select", options, ...extra });
const list = (name, label, fields, extra) => ({ name, label, kind: "list", fields, ...extra });
const group = (name, label, fields, extra) => ({ name, label, kind: "group", fields, ...extra });

/* ── Page layout settings ─────────────────────────────────────────────────── */
/*
 * The seven pages were written one at a time and differ in small ways: only the home
 * page's header carries the menu, one footer is shorter, one page wraps itself in an
 * extra element. Those differences are kept exactly, as these settings on a page's
 * first section. A page with none of them uses PAGE_CHROME_DEFAULTS.
 */

export const PAGE_CHROME_DEFAULTS = {
  headerStyle: "logo-only",
  headerLogoAlt: "Brand Logo",
  footerStyle: "full",
  footerLogoAlt: "Learning Opts Logo",
  footerLinks: "as-written",
  copyrightSpacing: "tight",
  scrollTopButton: false,
  wrapperClass: "",
  mainClass: "main",
  animationMs: 1000,
  animateOnce: true,
};

const CHROME_FIELDS = [
  select("headerStyle", "Header", [
    { value: "menu", label: "Logo and menu" },
    { value: "logo-only", label: "Logo only" },
  ]),
  text("headerLogoAlt", "Header logo description"),
  select("footerStyle", "Footer", [
    { value: "full", label: "Full footer" },
    { value: "compact", label: "Short footer" },
  ]),
  text("footerLogoAlt", "Footer logo description"),
  select(
    "footerLinks",
    "Footer logo and social links go to",
    [
      { value: "as-written", label: "The addresses written in the footer" },
      { value: "this-page", label: "This page itself" },
    ],
    { help: "Today some pages send these links back to the same page." },
  ),
  select("copyrightSpacing", "Copyright line spacing", [
    { value: "tight", label: "Tight" },
    { value: "spaced", label: "Spaced" },
  ]),
  bool("scrollTopButton", "Show the back-to-top button"),
  text("wrapperClass", "Extra wrapper class", { help: "Leave empty for none." }),
  text("mainClass", "Main area class", { help: "Leave empty for none." }),
  number("animationMs", "Animation length (milliseconds)", { min: 0, max: 5000 }),
  bool("animateOnce", "Animate each section only the first time it appears"),
];

const chromeField = () =>
  group("pageChrome", "Page layout", CHROME_FIELDS, {
    help: "Header, footer and animation settings for this whole page. They are read from the page's first section.",
  });

const chrome = (overrides) => ({ ...PAGE_CHROME_DEFAULTS, ...overrides });

/* ── Site-wide settings (globals) ────────────────────────────────────────── */

const HEADER_DEFAULTS = {
  logo: { src: "/images/lms.png", alt: "Brand Logo" },
  logoHref: "/",
  menu: [
    {
      label: "Products",
      href: "#",
      smooth: false,
      children: [
        {
          icon: "fa-solid fa-building-user fa-2x",
          title: "Employee Learning Cloud",
          description: "Develop & retain top talent through learning",
          href: "/employee-learning-cloud",
        },
      ],
    },
    { label: "Customers", href: "/#clients", smooth: false, children: [] },
    { label: "Pricing", href: "/#pricing", smooth: true, children: [] },
    {
      label: "Company",
      href: "#",
      smooth: false,
      children: [
        { icon: "fa-solid fa-building fa-2x", title: "About", description: "Learn about our team, mission & vision", href: "/about-us" },
        { icon: "fa-solid fa-blog fa-2x", title: "Blog", description: "Read up on industry trends, insights and pro-tips", href: "/blogs" },
        { icon: "fa-brands fa-sourcetree fa-2x", title: "Resources", description: "Catchup on webinars,podcasts,episodes and more", href: "/resources" },
        { icon: "fa-brands fa-hire-a-helper fa-2x", title: "Help center", description: "Access 24/7 support resources", href: "/help-center" },
      ],
    },
  ],
  loginLabel: "Login",
  loginHref: "/login",
  logoutLabel: "Logout",
  contact: { label: "Contact us", href: "/contact-us" },
};

const HEADER_DEF = {
  type: "header",
  label: "Header",
  description: "The logo and, on pages that show it, the menu.",
  fields: [
    image("logo", "Logo"),
    text("logoHref", "Logo links to"),
    list(
      "menu",
      "Menu",
      [
        text("label", "Label", { required: true }),
        text("href", "Link"),
        bool("smooth", "Scroll smoothly to a section on the home page"),
        list(
          "children",
          "Drop-down items",
          [
            icon("icon"),
            text("title", "Title", { required: true }),
            text("description", "Short description"),
            text("href", "Link"),
          ],
          { itemLabel: "title" },
        ),
      ],
      { itemLabel: "label" },
    ),
    text("loginLabel", "Login label"),
    text("loginHref", "Login link"),
    text("logoutLabel", "Logout label"),
    link("contact", "Contact link"),
  ],
  defaults: HEADER_DEFAULTS,
};

const FOOTER_DEFAULTS = {
  logo: { src: "/images/lms.png", alt: "Learning Opts Logo" },
  logoHref: "/",
  tagline: "Digital Learning Solutions",
  description: "Transforming Education & Skill Development Through Smart, Scalable and Secure Learning Technology",
  shortDescription: "Transforming Education Through Smart Learning Technology",
  phoneLabel: "Phone:",
  phone: "+91 90000 00000",
  emailLabel: "Email:",
  email: "support@learningopts.com",
  socials: [
    { icon: "bi bi-twitter-x", href: "#" },
    { icon: "bi bi-facebook", href: "#" },
    { icon: "bi bi-instagram", href: "#" },
    { icon: "bi bi-linkedin", href: "#" },
  ],
  copyrightLabel: "Copyright",
  brand: "Learning Opts",
  rightsLabel: "All Rights Reserved",
  credits: "Designed by Learning Opts",
};

const FOOTER_DEF = {
  type: "footer",
  label: "Footer",
  description: "The footer shown at the bottom of every page.",
  fields: [
    image("logo", "Logo"),
    text("logoHref", "Logo links to"),
    text("tagline", "Tagline"),
    richtext("description", "Description"),
    richtext("shortDescription", "Description on the short footer"),
    text("phoneLabel", "Phone label"),
    text("phone", "Phone"),
    text("emailLabel", "Email label"),
    text("email", "Email"),
    list("socials", "Social links", [icon("icon"), text("href", "Link")], { itemLabel: "href" }),
    text("copyrightLabel", "Copyright word"),
    text("brand", "Name in the copyright line"),
    text("rightsLabel", "Rights text"),
    text("credits", "Credits line"),
  ],
  defaults: FOOTER_DEFAULTS,
};

/* ── Content of today's pages ────────────────────────────────────────────── */

const PAGE_TITLE = (title, current) => ({
  title,
  homeLink: { label: "Home", href: "/" },
  current,
});

const HERO = {
  tag: { icon: "bi bi-rocket-takeoff", text: "Smart Learning Platform" },
  titleBefore: "Empowering ",
  highlight: "Digital Learning",
  titleAfter: " with Learning Opts LMS",
  lead: "Learning Opts LMS helps institutions, corporates, and government organizations create, manage, and deliver powerful online training programs with ease and efficiency.",
  features: [
    { icon: "bi bi-check-circle", text: "Complete Course & Batch Management" },
    { icon: "bi bi-check-circle", text: "Online Assessments & Certification" },
    { icon: "bi bi-check-circle", text: "Real-Time Progress & Performance Tracking" },
  ],
  cta: { label: "Explore LMS Features", href: "#services" },
  image: { src: "/assets/img/about/about-square-13.webp", alt: "" },
  topStat: { value: "25K+", label: "Active Learners", icon: "bi bi-graph-up-arrow" },
  bottomStat: { value: "500+", label: "Courses Delivered Successfully", icon: "bi bi-graph-up" },
};

const ABOUT = {
  heading: "Our Vision & Mission",
  lead: "At Learning Opts LMS, our mission is to simplify and modernize digital education by providing powerful, scalable, and user-friendly learning solutions for institutions, corporates, and government skill programs.",
  items: [
    {
      icon: "bi bi-lightbulb",
      title: "Innovation",
      text: "Building modern LMS solutions with smart automation, seamless integrations, and advanced learning tools to enhance digital education delivery.",
    },
    {
      icon: "bi bi-graph-up-arrow",
      title: "Growth",
      text: "Empowering organizations to scale training programs efficiently while improving learner engagement and measurable outcomes.",
    },
    {
      icon: "bi bi-shield-check",
      title: "Security",
      text: "Ensuring secure data management, role-based access control, and reliable performance across all learning environments.",
    },
    {
      icon: "bi bi-people-fill",
      title: "Collaboration",
      text: "Connecting learners, trainers, and administrators through interactive tools that promote communication and shared success.",
    },
  ],
};

const SERVICES = {
  heading: "Services",
  intro: "Comprehensive LMS solutions designed to simplify training, enhance engagement, and scale learning programs efficiently.",
  subtitle: "LMS Expertise",
  title: "Powerful Learning Solutions We Provide",
  description: "Learning Opts LMS offers scalable digital learning tools for institutions, corporates, and government skill development programs to manage training seamlessly from start to finish.",
  image: { src: "/assets/img/services/services-12.webp", alt: "Services" },
  cards: [
    {
      icon: "bi bi-cash-stack",
      title: "Course & Batch Management",
      titleHref: "#",
      text: "Create, organize, and manage courses, batches, trainers, and learners with complete administrative control.",
      linkLabel: "Details",
      linkHref: "/service-details.html",
    },
    {
      icon: "bi bi-list-check",
      title: "Online Assessments",
      titleHref: "#",
      text: "Conduct secure online exams, quizzes, and assignments with automated evaluation and instant result generation.",
      linkLabel: "View More",
      linkHref: "/service-details.html",
    },
    {
      icon: "bi bi-bar-chart",
      title: "Progress & Performance Tracking",
      titleHref: "#",
      text: "Monitor learner progress, attendance, and performance through detailed dashboards and real-time analytics.",
      linkLabel: "Read More",
      linkHref: "/service-details.html",
    },
    {
      icon: "bi bi-pie-chart",
      title: "Certification & Reporting",
      titleHref: "#",
      text: "Generate automated certificates and export detailed reports to evaluate training effectiveness and compliance.",
      linkLabel: "Learn More",
      linkHref: "/service-details.html",
    },
  ],
};

const CLIENT_ALL = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
  logo: { src: `/assets/img/clients/clients-${n}.webp`, alt: `Client ${n}` },
}));

const CLIENTS = {
  heading: "Customers",
  intro: "Trusted by educational institutions, corporate organizations, and government skill development programs to deliver scalable and effective digital learning solutions.",
  logos: CLIENT_ALL,
};

const PLAN_FEATURE = "Lorem ipsum dolor";
const plan = (name, included) => ({
  name,
  features: included.map((on) => ({ text: PLAN_FEATURE, included: on })),
});

const PRICING = {
  heading: "Pricing",
  intro: "Flexible and scalable pricing plans for institutions, corporates and government skill development programs.",
  plans: [
    plan("Basic", [true, true, false, false, false, false]),
    plan("Professional", [true, true, false, false, true, false]),
    plan("Enterprise", [true, true, true, true, true, true]),
    plan("Enterprise & Addons", [true, true, true, true, true, true]),
  ],
};

const FAQ = {
  heading: "Frequently Asked Questions",
  intro: "Find answers to common questions about Learning Opts LMS and how it can support your training programs.",
  questions: [
    {
      question: "What is Learning Opts LMS used for?",
      answer: "Learning Opts LMS is a complete Learning Management System designed to manage courses, learners, trainers, assessments, certifications, and reporting in one centralized platform.",
    },
    {
      question: "Can it support government skill development programs?",
      answer: "Yes. Learning Opts LMS is built to handle large-scale government and institutional skill programs including batch management, attendance tracking, assessments, and certification workflows.",
    },
    {
      question: "Does the platform provide performance reports?",
      answer: "Absolutely. The system provides real-time dashboards, learner progress tracking, assessment analytics, and downloadable reports for better decision-making.",
    },
  ],
  ctaText: "Still have questions? We're here to help!",
  cta: { label: "Contact Support", href: "/contact-us" },
};

const CALL_TO_ACTION = {
  heading: "Transform Your Training with Learning Opts LMS",
  text: "Empower your institution, corporate team, or government skill program with a powerful digital learning platform designed for scalability, efficiency, and measurable results.",
  button: { label: "Get Started Today", href: "#" },
  image: { src: "/assets/img/illustration/illustration-13.webp", alt: "CTA Illustration" },
};

const MISSION = {
  heading: "Redefining the Future of Learning",
  lead: "At Learning Opts, we believe that education should be accessible, engaging, and tailored to the modern digital era.",
  body: "Our platform isn't just a repository of courses; it’s a dynamic ecosystem designed to foster growth, bridge skill gaps, and connect learners with world-class knowledge from anywhere in the world.",
  stats: [
    { value: "15k+", label: "Active Students" },
    { value: "500+", label: "Expert Mentors" },
  ],
  image: {
    src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=800",
    alt: "Team working",
  },
};

const FEATURE_CARDS = {
  heading: "Why Choose Learning Opts?",
  intro: "Built by educators, for the next generation of professionals.",
  items: [
    { icon: "bi bi-laptop", title: "Flexible Learning", text: "Access your dashboard on any device, anytime. Learn at your own pace without pressure." },
    { icon: "bi bi-patch-check", title: "Certified Courses", text: "Gain industry-recognized certifications that help you stand out in the competitive job market." },
    { icon: "bi bi-people", title: "Community Driven", text: "Join forums and study groups to collaborate with peers and mentors globally." },
  ],
};

const post = (title, text, date, photo, n) => ({
  image: { src: `https://images.unsplash.com/${photo}?auto=format&fit=crop&q=80&w=600`, alt: title },
  date,
  title,
  text,
  href: `/blog/${n}`,
});

const BLOG_CARDS = {
  readMoreLabel: "Read More",
  posts: [
    post("The Future of Online Learning in 2026", "Discover how AI and immersive technologies are reshaping the classroom experience.", "March 10, 2026", "photo-1501504905252-473c47e087f8", 1),
    post("10 Tips for Effective Remote Studying", "Master your schedule and environment to boost productivity while learning from home.", "March 05, 2026", "photo-1434030216411-0b793f4b4173", 2),
    post("Why Certification Matters in Tech", "A deep dive into how industry-recognized badges can accelerate your career path.", "Feb 28, 2026", "photo-1516321318423-f06f85e504b3", 3),
  ],
};

const resource = (icon, type, title, text, format) => ({ icon: `bi bi-${icon}`, type, title, text, format, href: "#" });

const RESOURCE_CARDS = {
  downloadLabel: "Download",
  resources: [
    resource("file-earmark-pdf", "E-Book", "The 2026 Skill Gap Report", "A comprehensive look at the most in-demand technical skills for the upcoming year.", "PDF (4.2 MB)"),
    resource("file-earmark-check", "Guide", "LMS Implementation Checklist", "Everything you need to set up your corporate training environment smoothly.", "DOCX (1.1 MB)"),
    resource("file-earmark-spreadsheet", "Template", "Course Curriculum Planner", "Structure your learning modules effectively with our ready-to-use template.", "XLSX (850 KB)"),
    resource("play-circle", "Video", "Mastering the Dashboard", "A visual walkthrough of the student and instructor interface features.", "MP4 (15 Min)"),
    resource("journal-text", "Case Study", "Scaling Tech Education", "How a mid-size firm boosted productivity by 40% using Learning Opts.", "PDF (2.5 MB)"),
    resource("image", "Infographic", "Learning Retention Stats", "Visual data on how micro-learning improves long-term memory retention.", "PNG (5.0 MB)"),
  ],
};

const category = (icon, title, text) => ({ icon: `bi bi-${icon}`, title, text, href: "#" });

const HELP_CARDS = {
  linkLabel: "View Articles",
  categories: [
    category("person-badge", "Account & Profile", "Manage your password, profile settings, and account security."),
    category("book", "Courses & Learning", "How to enroll, track progress, and access certificates."),
    category("credit-card", "Billing & Payments", "Information about subscriptions, refunds, and invoices."),
    category("laptop", "Technical Support", "Troubleshooting video playback, app issues, and browser compatibility."),
    category("shield-check", "Trust & Safety", "Report content, learn about our policies, and stay safe."),
    category("question-circle", "FAQs", "Common questions and quick answers for every learner."),
  ],
};

const CONTACT_INFO = {
  details: [
    { icon: "bi bi-geo-alt", title: "Address", text: "123 Education Lane, Tech Park, Hyderabad, India" },
    { icon: "bi bi-telephone", title: "Call Us", text: "+91 90000 00000" },
    { icon: "bi bi-envelope", title: "Email Us", text: "support@learningopts.com" },
  ],
  mapTitle: "location",
  mapUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3806.757764001004!2d78.3822133!3d17.4367623!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bcb93dc8c3e347b%3A0x43d973077730d07a!2sHitech%20City!5e0!3m2!1sen!2sin!4v1679456789012!5m2!1sen!2sin",
  form: {
    nameLabel: "Your Name",
    namePlaceholder: "John Doe",
    emailLabel: "Your Email",
    emailPlaceholder: "john@example.com",
    subjectLabel: "Subject",
    subjectPlaceholder: "How can we help?",
    messageLabel: "Message",
    messagePlaceholder: "Tell us more about your inquiry...",
    submitLabel: "Send Message",
  },
};

const CENTERED_HERO = {
  tag: { icon: "bi bi-rocket-takeoff", text: "Smart Learning Platform" },
  titleBefore: "The ",
  highlight: "Growth Engine",
  titleMiddle: " for ",
  titleAfter: "Modern Teams",
  lead: "Onboard, upskill, and certify your workforce with the only platform built to consolidate all your learning needs into one powerful ecosystem.",
  buttonLabel: "Get Started",
};

const TAB_SHOWCASE = {
  tabs: [
    {
      icon: "bi bi-people",
      title: "L&D and Talent Development",
      text: "Scale your culture and retain top talent with world-class onboarding and leadership development programs.",
      image: { src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=1000", alt: "L&D and Talent Development" },
    },
    {
      icon: "bi bi-graph-up-arrow",
      title: "Sales Enablement",
      text: "Close more deals by certifying your reps with AI-powered roleplays, pitch assessments, and real-time playbooks.",
      image: { src: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1000", alt: "Sales Enablement" },
    },
    {
      icon: "bi bi-shield-check",
      title: "Compliance & Security",
      text: "Automate mandatory training and keep your organization audit-ready with real-time tracking and reminders.",
      image: { src: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1000", alt: "Compliance & Security" },
    },
  ],
};

const FEATURE_GRID = {
  heading: "Everything you need to succeed",
  intro: "Powerful tools designed for the future of work.",
  items: [
    { icon: "bi bi-lightning-charge-fill", title: "AI Course Creation", text: "Boost your speed to impact with AI-powered content creation tools." },
    { icon: "bi bi-person-gear", title: "Personalized Learning", text: "Meet your learners where they are with AI-powered modalities that work best for them." },
    { icon: "bi bi-collection-play", title: "Prebuilt Content", text: "Choose from 75K+ off-the-shelf courses to help employees develop critical skills." },
    { icon: "bi bi-cpu", title: "Skills Engine", text: "Guide employees through development paths with skills-based learning organization-wide." },
    { icon: "bi bi-patch-check", title: "AI Pitch Certifications", text: "Certify sales and support teams through AI-driven video and written assessment tools." },
    { icon: "bi bi-bar-chart-steps", title: "AI Reporting", text: "Track training ROI with robust and configurable reports and dashboards." },
  ],
};

/* ── Block library ───────────────────────────────────────────────────────── */

const IMAGE_ALT_HELP = "Describe the picture for people who cannot see it.";

const BLOCKS = [
  {
    type: "hero",
    label: "Home hero",
    description: "The large opening section of the home page.",
    max: 1,
    fields: [
      group("tag", "Small tag", [icon("icon"), text("text", "Text")]),
      text("titleBefore", "Heading, before the highlight"),
      text("highlight", "Heading, highlighted words"),
      text("titleAfter", "Heading, after the highlight"),
      richtext("lead", "Introduction"),
      list("features", "Short points", [icon("icon"), text("text", "Text")], { itemLabel: "text" }),
      link("cta", "Button"),
      image("image", "Picture", { help: IMAGE_ALT_HELP }),
      group("topStat", "Top right figure", [text("value", "Figure"), text("label", "Label"), icon("icon")]),
      group("bottomStat", "Bottom left figure", [text("value", "Figure"), text("label", "Label"), icon("icon")]),
      chromeField(),
    ],
    defaults: { ...HERO, pageChrome: chrome({ headerStyle: "menu", scrollTopButton: true, animationMs: 800, animateOnce: false }) },
  },
  {
    type: "about",
    label: "Vision and mission",
    description: "A heading, an introduction and a row of short feature boxes.",
    max: 1,
    fields: [
      text("heading", "Heading"),
      richtext("lead", "Introduction"),
      list("items", "Feature boxes", [icon("icon"), text("title", "Title"), richtext("text", "Text")], { itemLabel: "title" }),
    ],
    defaults: ABOUT,
  },
  {
    type: "services",
    label: "Services",
    description: "A heading, an introduction and a grid of service cards.",
    max: 1,
    fields: [
      text("heading", "Heading"),
      richtext("intro", "Introduction"),
      text("subtitle", "Small title above the headline"),
      text("title", "Headline"),
      richtext("description", "Description"),
      image("image", "Picture", { help: IMAGE_ALT_HELP }),
      list(
        "cards",
        "Service cards",
        [
          icon("icon"),
          text("title", "Title"),
          text("titleHref", "Title links to"),
          richtext("text", "Text"),
          text("linkLabel", "Link text"),
          text("linkHref", "Link"),
        ],
        { itemLabel: "title" },
      ),
    ],
    defaults: SERVICES,
  },
  {
    type: "clients",
    label: "Customers",
    description: "A heading and two moving rows of customer logos.",
    max: 1,
    fields: [
      text("heading", "Heading"),
      richtext("intro", "Introduction"),
      list("logos", "Logos", [image("logo", "Logo", { help: IMAGE_ALT_HELP })], { itemLabel: "logo" }),
    ],
    defaults: CLIENTS,
  },
  {
    type: "pricing",
    label: "Pricing",
    description: "A heading and a row of pricing plans.",
    max: 1,
    fields: [
      text("heading", "Heading"),
      richtext("intro", "Introduction"),
      list(
        "plans",
        "Plans",
        [
          text("name", "Plan name"),
          list("features", "Features", [text("text", "Text"), bool("included", "Included in this plan")], { itemLabel: "text" }),
        ],
        { itemLabel: "name" },
      ),
    ],
    defaults: PRICING,
  },
  {
    type: "faq",
    label: "Frequently asked questions",
    description: "Questions that open to show their answers, and a contact button.",
    max: 1,
    fields: [
      text("heading", "Heading"),
      richtext("intro", "Introduction"),
      list("questions", "Questions", [text("question", "Question"), richtext("answer", "Answer")], { itemLabel: "question" }),
      text("ctaText", "Text above the button"),
      link("cta", "Button"),
    ],
    defaults: FAQ,
  },
  {
    type: "callToAction",
    label: "Call to action",
    description: "A closing message with a button and a picture.",
    max: 1,
    fields: [
      text("heading", "Heading"),
      richtext("text", "Text"),
      link("button", "Button"),
      image("image", "Picture", { help: IMAGE_ALT_HELP }),
    ],
    defaults: CALL_TO_ACTION,
  },
  {
    type: "pageTitle",
    label: "Page title",
    description: "The title bar with the breadcrumb at the top of an inner page.",
    max: 1,
    fields: [
      text("title", "Title", { required: true }),
      link("homeLink", "Home link"),
      text("current", "Breadcrumb for this page"),
      chromeField(),
    ],
    defaults: { ...PAGE_TITLE("About Learning Opts", "About Us"), pageChrome: chrome({}) },
  },
  {
    type: "mission",
    label: "Mission with picture",
    description: "A heading, two paragraphs and two figures next to a picture.",
    fields: [
      text("heading", "Heading"),
      richtext("lead", "Lead paragraph"),
      richtext("body", "Paragraph"),
      list("stats", "Figures", [text("value", "Figure"), text("label", "Label")], { itemLabel: "label" }),
      image("image", "Picture", { help: IMAGE_ALT_HELP }),
    ],
    defaults: MISSION,
  },
  {
    type: "featureCards",
    label: "Feature cards",
    description: "A heading and a row of cards with an icon, a title and a sentence.",
    fields: [
      text("heading", "Heading"),
      richtext("intro", "Introduction"),
      list("items", "Cards", [icon("icon"), text("title", "Title"), richtext("text", "Text")], { itemLabel: "title" }),
    ],
    defaults: FEATURE_CARDS,
  },
  {
    type: "blogCards",
    label: "Article cards",
    description: "A grid of article cards with a picture, a date and a link.",
    fields: [
      text("readMoreLabel", "Link text"),
      list(
        "posts",
        "Articles",
        [
          image("image", "Picture", { help: IMAGE_ALT_HELP }),
          text("date", "Date"),
          text("title", "Title"),
          richtext("text", "Summary"),
          text("href", "Link"),
        ],
        { itemLabel: "title" },
      ),
    ],
    defaults: BLOG_CARDS,
  },
  {
    type: "resourceCards",
    label: "Resource cards",
    description: "A grid of downloadable resources.",
    fields: [
      text("downloadLabel", "Download button text"),
      list(
        "resources",
        "Resources",
        [
          icon("icon"),
          text("type", "Kind"),
          text("title", "Title"),
          richtext("text", "Description"),
          text("format", "File format and size"),
          text("href", "Download link"),
        ],
        { itemLabel: "title" },
      ),
    ],
    defaults: RESOURCE_CARDS,
  },
  {
    type: "helpCards",
    label: "Help topics",
    description: "A grid of help topics, each with a link.",
    fields: [
      text("linkLabel", "Link text"),
      list(
        "categories",
        "Topics",
        [icon("icon"), text("title", "Title"), richtext("text", "Description"), text("href", "Link")],
        { itemLabel: "title" },
      ),
    ],
    defaults: HELP_CARDS,
  },
  {
    type: "contactInfo",
    label: "Contact details and form",
    description: "Address, phone and email next to a map and a message form. The form does not send anything yet.",
    fields: [
      list("details", "Contact details", [icon("icon"), text("title", "Title"), text("text", "Text")], { itemLabel: "title" }),
      text("mapTitle", "Map description"),
      text("mapUrl", "Map embed address"),
      group("form", "Message form", [
        text("nameLabel", "Name label"),
        text("namePlaceholder", "Name hint"),
        text("emailLabel", "Email label"),
        text("emailPlaceholder", "Email hint"),
        text("subjectLabel", "Subject label"),
        text("subjectPlaceholder", "Subject hint"),
        text("messageLabel", "Message label"),
        text("messagePlaceholder", "Message hint"),
        text("submitLabel", "Button text"),
      ]),
    ],
    defaults: CONTACT_INFO,
  },
  {
    type: "centeredHero",
    label: "Centered introduction",
    description: "A centered tag, headline, paragraph and button.",
    fields: [
      group("tag", "Small tag", [icon("icon"), text("text", "Text")]),
      text("titleBefore", "Headline, before the highlight"),
      text("highlight", "Headline, highlighted words"),
      text("titleMiddle", "Headline, between the highlight and the line break"),
      text("titleAfter", "Headline, second line"),
      richtext("lead", "Introduction"),
      text("buttonLabel", "Button text"),
    ],
    defaults: CENTERED_HERO,
  },
  {
    type: "tabShowcase",
    label: "Tabs with pictures",
    description: "A list of topics; choosing one shows its picture.",
    fields: [
      list(
        "tabs",
        "Topics",
        [icon("icon"), text("title", "Title"), richtext("text", "Text"), image("image", "Picture", { help: IMAGE_ALT_HELP })],
        { itemLabel: "title", min: 1 },
      ),
    ],
    defaults: TAB_SHOWCASE,
  },
  {
    type: "featureGrid",
    label: "Feature grid",
    description: "A heading and a grid of cards with an icon, a title and a sentence.",
    fields: [
      text("heading", "Heading"),
      richtext("intro", "Introduction"),
      list("items", "Cards", [icon("icon"), text("title", "Title"), richtext("text", "Text")], { itemLabel: "title" }),
    ],
    defaults: FEATURE_GRID,
  },
];

/* ── Pages ───────────────────────────────────────────────────────────────── */

const block = (id, type, props) => ({ id, type, hidden: false, props });
const seo = () => ({ title: "", description: "", image: null });

const INNER = { footerLinks: "this-page" };

const PAGES = [
  {
    slug: "home",
    title: "Home",
    seo: seo(),
    blocks: [
      block("hero", "hero", {
        ...HERO,
        pageChrome: chrome({ headerStyle: "menu", scrollTopButton: true, animationMs: 800, animateOnce: false }),
      }),
      block("about", "about", ABOUT),
      block("services", "services", SERVICES),
      block("clients", "clients", CLIENTS),
      block("pricing", "pricing", PRICING),
      block("faq", "faq", FAQ),
      block("call-to-action", "callToAction", CALL_TO_ACTION),
    ],
  },
  {
    slug: "about-us",
    title: "About us",
    seo: seo(),
    blocks: [
      block("page-title", "pageTitle", { ...PAGE_TITLE("About Learning Opts", "About Us"), pageChrome: chrome(INNER) }),
      block("mission", "mission", MISSION),
      block("why-choose", "featureCards", FEATURE_CARDS),
    ],
  },
  {
    slug: "blogs",
    title: "Blogs",
    seo: seo(),
    blocks: [
      block("page-title", "pageTitle", { ...PAGE_TITLE("Insights & Articles", "Blogs"), pageChrome: chrome({ copyrightSpacing: "spaced" }) }),
      block("posts", "blogCards", BLOG_CARDS),
    ],
  },
  {
    slug: "help-center",
    title: "Help center",
    seo: seo(),
    blocks: [
      block("page-title", "pageTitle", {
        ...PAGE_TITLE("Help Center", "Help Center"),
        pageChrome: chrome({ headerLogoAlt: "Logo", footerStyle: "compact", footerLogoAlt: "Logo" }),
      }),
      block("categories", "helpCards", HELP_CARDS),
    ],
  },
  {
    slug: "resources",
    title: "Resources",
    seo: seo(),
    blocks: [
      block("page-title", "pageTitle", { ...PAGE_TITLE("Learning Resource Library", "Resources"), pageChrome: chrome({ ...INNER, headerLogoAlt: "Logo" }) }),
      block("resources", "resourceCards", RESOURCE_CARDS),
    ],
  },
  {
    slug: "contact-us",
    title: "Contact us",
    seo: seo(),
    blocks: [
      block("page-title", "pageTitle", { ...PAGE_TITLE("Contact Us", "Contact"), pageChrome: chrome({ ...INNER, headerLogoAlt: "Logo" }) }),
      block("contact", "contactInfo", CONTACT_INFO),
    ],
  },
  {
    slug: "employee-learning-cloud",
    title: "Employee Learning Cloud",
    seo: seo(),
    blocks: [
      block("page-title", "pageTitle", {
        ...PAGE_TITLE("Learning Cloud", "Employee Learning Cloud"),
        pageChrome: chrome({ ...INNER, headerLogoAlt: "Logo", wrapperClass: "cloud-page-wrapper", mainClass: "" }),
      }),
      block("intro", "centeredHero", CENTERED_HERO),
      block("showcase", "tabShowcase", TAB_SHOWCASE),
      block("features", "featureGrid", FEATURE_GRID),
    ],
  },
];

/* ── The schema ──────────────────────────────────────────────────────────── */

export const SITE_SCHEMA = {
  site: "learning-opts",
  schemaVersion: 1,
  blocks: BLOCKS,
  globals: [HEADER_DEF, FOOTER_DEF],
  reservedSlugs: [
    // routes the app already has
    "login",
    "register",
    "forgot-password",
    "accept-invite",
    "dashboard",
    // the website's own addresses and files
    "admin",
    "api",
    "cms-api",
    "cms-preview",
    "cms-schema.json",
    "assets",
    "images",
    "build.json",
    "lmsfavicon.svg",
  ],
  defaultContent: {
    globals: [block("header", "header", HEADER_DEFAULTS), block("footer", "footer", FOOTER_DEFAULTS)],
    pages: PAGES,
  },
};
