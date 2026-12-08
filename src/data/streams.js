// Streams after Class 10 and the options page content.
// "courses" lists course slugs from courses.js that open from this stream.

const after10 = [
  { slug: "pcm", name: "Science – PCM", icon: "atom", color: "#2563eb", link: "pcm.html",
    line: "Physics, Chemistry, Maths. The road to engineering, architecture, defence, aviation, data science and pure sciences." },
  { slug: "pcb", name: "Science – PCB", icon: "stethoscope", color: "#059669", link: "pcb.html",
    line: "Physics, Chemistry, Biology. The road to MBBS, BDS, nursing, pharmacy, physiotherapy and life sciences." },
  { slug: "pcmb", name: "Science – PCMB", icon: "dna", color: "#7c3aed", link: "pcmb.html",
    line: "All four subjects. Keeps both engineering and medical doors open until Class 12 results and entrance exams." },
  { slug: "commerce", name: "Commerce", icon: "chart", color: "#d97706", link: "commerce.html",
    line: "Accounts, Business Studies, Economics (with or without Maths). Leads to CA, B.Com, BBA, finance, MBA." },
  { slug: "arts", name: "Arts / Humanities", icon: "palette", color: "#db2777", link: "arts.html",
    line: "History, Political Science, Psychology, Sociology and more. Leads to law, civil services, design, media, psychology." },
];

const after10Other = [
  { name: "Polytechnic Diploma (3 years)", icon: "wrench",
    text: "Diploma in Mechanical, Civil, Electrical, Computer and other branches straight after Class 10. Diploma holders can join B.E./B.Tech directly in the 2nd year through lateral entry, so it is a practical route for hands-on learners." },
  { name: "ITI (1–2 years)", icon: "cog",
    text: "Industrial Training Institutes train you for trades such as electrician, fitter, welder, mechanic and COPA. Quick entry into jobs, apprenticeships and government technical posts." },
  { name: "Vocational & Skill Courses", icon: "target",
    text: "Short courses in IT, animation, beauty & wellness, retail, tourism and more. Useful when a student wants to earn early or explore a field before committing." },
];

const streams = {
  pcm: {
    slug: "pcm", name: "PCM", full: "Physics, Chemistry & Mathematics", icon: "atom", color: "#2563eb",
    tagline: "For students who love numbers, logic, machines and technology.",
    intro: [
      "PCM is the most popular Science combination in India. It trains you to think logically, solve problems step-by-step and understand how the physical world works, which are skills that every technology and engineering career is built on.",
      "After Class 12 with PCM you can choose from engineering (B.E./B.Tech), architecture, computer applications, pure sciences, defence, merchant navy, aviation and more. Many commerce and arts courses also accept PCM students, so the choice keeps your options wide open.",
    ],
    whoFor: ["You enjoy Maths and solving puzzles", "You like computers, gadgets, machines or space", "You want strong placement-driven career options", "You are ready for entrance exams like JEE / CET / COMEDK"],
    subjects: ["Physics", "Chemistry", "Mathematics", "English", "Optional: Computer Science / Electronics / Biology"],
    courses: ["engineering", "architecture", "bca", "bsc", "defence", "merchant-navy", "pilot", "bba", "bcom", "design", "law"],
    exams: ["jee-main", "jee-advanced", "kcet", "comedk", "mht-cet", "bitsat", "viteee", "srmjeee", "met", "nata", "nda", "cuet"],
    faqs: [
      ["What is the best course after 12th PCM?", "For most PCM students, B.E./B.Tech in a branch that matches their interest (Computer Science, AI & ML, Electronics, Mechanical, etc.) gives the strongest career returns. Architecture, BCA, B.Sc and defence are excellent alternatives depending on interest and exam scores."],
      ["Can I get engineering admission with a low JEE / CET rank?", "Yes. Apart from JEE and state CETs, many reputed private colleges and deemed universities admit students through their own entrance tests, COMEDK and management quota seats. Edumentor360 guides you through every legitimate route and the realistic options for your score."],
      ["Can PCM students do commerce or law?", "Yes. PCM students can take B.Com, BBA, BBA-LLB, B.Des and many other courses. Maths is often an advantage for finance, economics and analytics."],
    ],
  },
  pcb: {
    slug: "pcb", name: "PCB", full: "Physics, Chemistry & Biology", icon: "stethoscope", color: "#059669",
    tagline: "For students who want to heal, care and understand life.",
    intro: [
      "PCB is the gateway to medicine and healthcare. It is chosen by students who are curious about the human body, diseases, plants, animals and how life works at a cellular level.",
      "The most sought-after course is MBBS, but PCB opens many more respected and well-paying careers: dentistry (BDS), AYUSH (BAMS/BHMS), nursing, pharmacy, physiotherapy, allied health sciences, biotechnology and research. For MBBS, BDS and AYUSH, qualifying NEET-UG is mandatory for every seat in India, including management and NRI quota seats.",
    ],
    whoFor: ["You are interested in Biology and the human body", "You want a respected service-oriented career", "You are patient and ready for long study years", "You are preparing for NEET-UG"],
    subjects: ["Physics", "Chemistry", "Biology", "English", "Optional: Psychology / Physical Education"],
    courses: ["mbbs", "bds", "ayush", "nursing", "pharmacy", "physiotherapy", "allied-health", "bsc", "md-ms"],
    exams: ["neet-ug", "neet-pg", "cuet"],
    faqs: [
      ["Is NEET compulsory for MBBS in private and management quota seats?", "Yes. Since 2016, admission to every MBBS and BDS seat in India (government, private, deemed, management and NRI quota) requires a NEET-UG qualifying score. Seats are allotted through MCC or state counselling. Edumentor360 helps you plan counselling choices and quota options legally and transparently."],
      ["What are good options other than MBBS after PCB?", "BDS, BAMS, BHMS, B.Sc Nursing, B.Pharm, BPT (Physiotherapy), B.Sc Allied Health (Radiology, Cardiac Care, Lab Technology, etc.) and Biotechnology all offer stable, respected careers."],
      ["Can PCB students do engineering?", "Only a few branches such as Biotechnology and Biomedical Engineering in some colleges accept PCB. Most B.Tech programmes require Maths in Class 12, which is why many students choose PCMB."],
    ],
  },
  pcmb: {
    slug: "pcmb", name: "PCMB", full: "Physics, Chemistry, Maths & Biology", icon: "dna", color: "#7c3aed",
    tagline: "For students who want to keep both engineering and medicine open.",
    intro: [
      "PCMB combines all four core science subjects. It is demanding, but it gives you the widest choice after Class 12. You can appear for both JEE/CETs and NEET and decide based on your results and interest.",
      "It also suits students who are drawn to the fields where biology meets technology, such as biotechnology, biomedical engineering, bioinformatics and computational biology.",
    ],
    whoFor: ["You are undecided between engineering and medicine", "You can handle a heavier syllabus", "You are interested in biotech, bioinformatics or research", "You want maximum options after Class 12"],
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology", "English"],
    courses: ["engineering", "mbbs", "bds", "pharmacy", "bsc", "allied-health", "architecture", "bca", "physiotherapy"],
    exams: ["jee-main", "kcet", "comedk", "neet-ug", "bitsat", "cuet"],
    faqs: [
      ["Is PCMB too hard?", "It is more work than PCM or PCB, but students who plan their time well manage it. Our mentors help you plan study time and pick which entrance exams to prioritise."],
      ["Can I write both JEE and NEET with PCMB?", "Yes. PCMB students are eligible for both, and many write state CETs too. We help you choose based on mock scores and interest by mid-Class 12."],
    ],
  },
  commerce: {
    slug: "commerce", name: "Commerce", full: "Accountancy, Business Studies & Economics", icon: "chart", color: "#d97706",
    tagline: "For students who want to understand money, business and markets.",
    intro: [
      "Commerce teaches how businesses earn, spend, grow and are managed. Subjects like Accountancy, Business Studies and Economics prepare you for finance, accounting, management and entrepreneurship.",
      "After 12th Commerce you can pursue professional qualifications like CA, CS and CMA, degrees like B.Com and BBA, and later an MBA. Commerce with Maths widens your options to economics, analytics and actuarial science.",
    ],
    whoFor: ["You enjoy numbers, business news and markets", "You may want to run or join a family business", "You are interested in CA / finance / banking", "You want a path to MBA and management roles"],
    subjects: ["Accountancy", "Business Studies", "Economics", "English", "Maths or Informatics Practices (optional)"],
    courses: ["bcom", "bba", "ca-cs-cma", "mba", "law", "ba", "design", "hotel-management", "journalism"],
    exams: ["cuet", "ca-foundation", "ipmat", "clat", "npat", "set", "cat"],
    faqs: [
      ["What is the best course after 12th Commerce?", "B.Com (with CA/CS/CMA in parallel if you are serious about accounting), BBA for management careers, or an integrated BBA-MBA / IPM programme. The right choice depends on whether you prefer finance or management."],
      ["Is Maths necessary in Commerce?", "Not compulsory, but it helps a lot for economics honours, analytics, finance and some BBA/IPM entrance tests."],
    ],
  },
  arts: {
    slug: "arts", name: "Arts / Humanities", full: "History, Political Science, Psychology, Sociology & more", icon: "palette", color: "#db2777",
    tagline: "For thinkers, creators, communicators and future leaders.",
    intro: [
      "Arts (Humanities) studies people and society: how they think, live, govern and express themselves. Today it is one of the most versatile streams, leading to law, civil services, psychology, design, journalism, media, teaching and public policy.",
      "Many of India's top professionals, including lawyers, IAS officers, designers, journalists and psychologists, come from a Humanities background. Creativity and communication skills matter more here than marks alone.",
    ],
    whoFor: ["You enjoy reading, writing, debating or drawing", "You care about society, people and current affairs", "You want careers in law, civil services, media or design", "You prefer concepts and ideas over formulas"],
    subjects: ["History", "Political Science", "Geography", "Psychology", "Sociology", "Economics", "English", "Fine Arts (optional)"],
    courses: ["ba", "law", "design", "journalism", "psychology", "hotel-management", "bba", "mba"],
    exams: ["cuet", "clat", "nid-dat", "nift", "uceed", "nchm-jee", "set"],
    faqs: [
      ["Does Arts have good career scope?", "Yes. Law, design, psychology, media, civil services and policy roles are growing fast. Pay grows with skill, portfolio and the reputation of your college, which is why choosing the right college matters."],
      ["Can Arts students become lawyers?", "Absolutely. The 5-year integrated BA-LLB through CLAT or university entrance tests is one of the most popular routes for Arts students."],
    ],
  },
};

module.exports = { after10, after10Other, streams };
