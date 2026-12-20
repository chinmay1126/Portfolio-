const ASSET_BASE = "Chinmay_Munj_CS2_Portfolio_Assets/assets";

export const PROJECTS = [
  {
    id: "bankpulse",
    title: "BankPulse — Banking Transaction Analytics & Customer Insights",
    shortTitle: "BankPulse",
    category: "DATA ANALYTICS // POWER BI",
    mapBackdrop: `${ASSET_BASE}/cs2-references/maps/mirage-a-site-environment.webp`,
    repoUrl:
      "https://github.com/chinmay1126/Bankpulse--BankingTransaction-Analytics-Customer-Insights",
    summary:
      "End-to-end banking transaction and customer behaviour analytics project built to practise data cleaning, dimensional modelling, SQL analytics, Excel validation, and Power BI semantic modelling on a 550,000-row Indian retail banking dataset.",
    highlights: [
      "550,000 transaction rows modeled in Power BI (PBIP / PBIR / TMDL architecture)",
      "26 DAX measures authored in _Measures.tmdl with MySQL Import-mode pipeline",
      "5 analytical pages: Executive Overview, Transaction Analysis, Customer Analytics, Geographic & Channel Analysis, and Risk Indicators",
    ],
    note:
      "Clarification: The Risk Indicators page presents descriptive analysis on a simulated is_fraud flag rather than a machine-learning prediction model. No separate SQL script files or Excel validation workbook are included as standalone deliverables.",
    tags: ["Power BI", "PBIP/TMDL", "DAX (26)", "MySQL", "Data Modeling"],
    screenshots: [
      {
        src: `${ASSET_BASE}/projects/bankpulse/screenshots/01-executive-overview.webp`,
        label: "01. Executive Overview — attempted vs. successful KPIs and monthly trends",
      },
      {
        src: `${ASSET_BASE}/projects/bankpulse/screenshots/02-transaction-analysis.webp`,
        label: "02. Transaction Analysis — debit/credit flows and payment rails",
      },
      {
        src: `${ASSET_BASE}/projects/bankpulse/screenshots/03-customer-analytics.webp`,
        label: "03. Customer Analytics — RFM segments and outflow concentration",
      },
      {
        src: `${ASSET_BASE}/projects/bankpulse/screenshots/04-geographic-channel-analysis.webp`,
        label: "04. Geographic & Channel Analysis — volume and failure rates across 10 states",
      },
      {
        src: `${ASSET_BASE}/projects/bankpulse/screenshots/05-risk-indicators.webp`,
        label: "05. Risk Indicators — descriptive simulated is_fraud flag breakdown",
      },
    ],
  },
  {
    id: "fraud-detection",
    title: "Fraud Detection & Risk Scoring — BankSim",
    shortTitle: "Fraud Detection (BankSim)",
    category: "MACHINE LEARNING // FASTAPI & STREAMLIT",
    mapBackdrop: `${ASSET_BASE}/cs2-references/maps/nuke-fuel-storage-area.webp`,
    repoUrl:
      "https://github.com/chinmay1126/Fraud-Detection-Risk-Scoring-BankSim",
    summary:
      "End-to-end machine learning application that predicts transaction fraud risk on the BankSim synthetic dataset and converts XGBoost predictions into actionable APPROVE, REVIEW, or BLOCK decisions.",
    highlights: [
      "XGBoost classification pipeline served via FastAPI and containerized with Docker",
      "Streamlit interface for transaction analysis, risk scores, SHAP explanations, and history",
      "Architected with separate frontend/backend services",
    ],
    note:
      "Repository link only (no live demo links). Supplied screenshots are interface/feature references — one captured state shows an API-offline warning and is not presented as proof of a currently active live service.",
    tags: ["Python", "XGBoost", "FastAPI", "Docker", "Streamlit", "SHAP"],
    screenshots: [
      {
        src: `${ASSET_BASE}/projects/fraud-detection/screenshots/02-transaction-input-form.webp`,
        label: "Transaction Input Form — preset scenarios and feature inputs",
      },
      {
        src: `${ASSET_BASE}/projects/fraud-detection/screenshots/01-dashboard-overview-api-offline-state.webp`,
        label: "Dashboard Overview Reference (captured in API-offline state)",
      },
    ],
  },
  {
    id: "loanify",
    title: "Loanify — Loan Approval Prediction",
    shortTitle: "Loanify",
    category: "SUPERVISED ML // JUPYTER NOTEBOOK",
    mapBackdrop: `${ASSET_BASE}/cs2-references/maps/italy-map-environment.webp`,
    repoUrl: "https://github.com/chinmay1126/Loanify-Loan-system-",
    summary:
      "Notebook-based supervised machine learning pipeline using KNN, Logistic Regression, and Naive Bayes to predict binary loan approval with exploratory data analysis, feature engineering, and evaluation.",
    highlights: [
      "Binary classification comparing KNN, Logistic Regression, and Naive Bayes",
      "Comprehensive EDA and feature engineering workflow",
      "Evaluated using Precision, Recall, and F1-score metrics",
    ],
    note:
      "Notebook-based machine learning project (loanify-model-notebook.ipynb included in repository/assets), not a deployed web application.",
    tags: ["Python", "KNN", "Logistic Regression", "Naive Bayes", "EDA", "F1-Score"],
    screenshots: [
      {
        src: `${ASSET_BASE}/projects/loanify/screenshots/model-evaluation-output.webp`,
        label: "Notebook Model Evaluation Output — Precision, Accuracy, Recall & Confusion Matrix",
      },
    ],
  },
  {
    id: "bookshelf",
    title: "BookShelf — Open-Source Book-Selling E-Commerce Application",
    shortTitle: "BookShelf",
    category: "FULL-STACK // OPEN SOURCE",
    mapBackdrop: `${ASSET_BASE}/cs2-references/maps/anubis-map-pool-reference.webp`,
    repoUrl: "https://github.com/chinmay1126/Book-Shelf",
    summary:
      "Open-source book-selling e-commerce web application built to give contributors of all skill levels a real-world React + Node.js project using JSON-based data storage for frictionless onboarding.",
    highlights: [
      "React frontend paired with a Node.js backend and JSON-based data storage (no database)",
      "Many-small-isolated-contributions model enabling independent genre pages & API features",
      "Designed for first-time open-source contributors and experienced feature builders alike",
    ],
    note: "Repository link only. Uses JSON-based storage rather than a traditional database.",
    tags: ["React", "Node.js", "JSON Storage", "Open Source"],
    screenshots: [
      {
        src: `${ASSET_BASE}/projects/bookshelf/screenshots/bookshelf-homepage.webp`,
        label: "BookShelf Homepage — curated book collection and navigation",
      },
    ],
  },
];

export const SKILL_CATEGORIES = [
  {
    id: "Programming",
    items: [
      { name: "Python", desc: "Core language for data analysis, ML pipelines, FastAPI services, and scripting." },
      { name: "SQL", desc: "Relational querying, aggregations, and analytical data extraction." },
    ],
  },
  {
    id: "Web Development",
    items: [
      { name: "HTML", desc: "Semantic markup and accessible document structure." },
      { name: "CSS", desc: "Responsive layouts, Grid/Flexbox, and custom design systems." },
      { name: "JavaScript", desc: "Interactive client-side logic, DOM state, and web applications." },
    ],
  },
  {
    id: "Software Engineering",
    items: [
      { name: "Software Development", desc: "Modular architecture, clean code, and maintainable workflows." },
      { name: "AI-Assisted Coding", desc: "Accelerating implementation, refactoring, and review with AI tools." },
      { name: "Debugging", desc: "Systematic root-cause analysis and issue resolution." },
      { name: "Software Testing", desc: "Validating edge cases, outputs, and reliability." },
    ],
  },
  {
    id: "AI Tools",
    items: [
      { name: "Claude", desc: "Reasoning, code architecture, and analytical problem solving." },
      { name: "GitHub Copilot", desc: "Inline development acceleration and boilerplate assistance." },
      { name: "Google Antigravity", desc: "Agentic development and multi-step engineering workflows." },
      { name: "OpenAI Codex", desc: "Code generation, refactoring, and automation support." },
    ],
  },
  {
    id: "Data Analysis",
    items: [
      { name: "Pandas", desc: "Tabular manipulation, joins, grouping, and dataset transformation." },
      { name: "NumPy", desc: "Vectorized numerical computation and array operations." },
      { name: "Data Cleaning", desc: "Handling missing values, outliers, and schema inconsistencies." },
      { name: "Data Preprocessing", desc: "Encoding, scaling, and preparing datasets for modeling." },
      { name: "Exploratory Data Analysis (EDA)", desc: "Discovering distributions, correlations, and patterns." },
      { name: "JSON Handling", desc: "Structured JSON parsing, storage, and API payload workflows." },
    ],
  },
  {
    id: "Visualization",
    items: [
      { name: "Power BI", desc: "Semantic modeling, PBIP/TMDL, DAX measures, and multi-page dashboards." },
      { name: "Excel", desc: "Data validation, pivot analysis, and tabular verification." },
      { name: "Matplotlib", desc: "Custom statistical charts and model evaluation plots." },
      { name: "Seaborn", desc: "Statistical data visualization and distribution analysis." },
      { name: "Data Visualization", desc: "Communicating insights clearly through visual hierarchy." },
    ],
  },
  {
    id: "Machine Learning",
    items: [
      { name: "Supervised Learning", desc: "Training predictive models on labeled datasets." },
      { name: "Regression", desc: "Continuous target modeling and error analysis." },
      { name: "Classification", desc: "Binary & risk-tier prediction (XGBoost, KNN, Logistic Regression, Naive Bayes)." },
      { name: "Clustering", desc: "Unsupervised segmentation and pattern grouping." },
      { name: "Feature Engineering", desc: "Deriving informative features to improve model signal." },
      { name: "Model Evaluation", desc: "Precision, Recall, F1-score, and confusion matrix analysis." },
      { name: "Hyperparameter Tuning", desc: "Optimizing model generalization and trade-offs." },
    ],
  },
  {
    id: "Databases",
    items: [
      { name: "MySQL", desc: "Relational database storage and analytical Import-mode pipelines." },
      { name: "SQL Queries", desc: "Filtering, joins, grouping, and metric validation." },
    ],
  },
  {
    id: "Tools & Concepts",
    items: [
      { name: "Git", desc: "Branching, commits, rebasing, and collaborative version control." },
      { name: "GitHub", desc: "Pull requests, code reviews, issue tracking, and open-source admin." },
      { name: "Statistics", desc: "Probability, distributions, hypothesis intuition, and metrics." },
      { name: "Data Structures", desc: "Foundational algorithmic structures for efficient code." },
      { name: "DBMS", desc: "Relational schema design, normalization, and keys." },
    ],
  },
  {
    id: "Core Strengths",
    items: [
      { name: "Problem Solving", desc: "Breaking ambiguous technical challenges into structured steps." },
      { name: "Analytical Thinking", desc: "Grounding decisions in evidence and measurable signal." },
      { name: "Data Quality", desc: "Ensuring reliable inputs before modeling or reporting." },
      { name: "Collaborative Development", desc: "Working effectively across distributed open-source teams." },
    ],
  },
];

export const CERTIFICATES = [
  {
    id: "ecsoc-2026",
    title: "ECSoC'26 — Certificate of Excellence",
    subtitle: "Elite Coders Summer of Code 2026",
    badge: "TOP 20 OF 13,000+",
    image: `${ASSET_BASE}/certificates/ecsoc-2026-certificate-of-excellence-top-20.webp`,
    desc: "Recognized among the Top 20 participants selected from over 13,000 participants. Role: Open Source Project Admin (June 2026 – October 2026).",
  },
  {
    id: "nsoc-2026",
    title: "NSOC'26 — Certificate of Excellence",
    subtitle: "Nexus Spring of Code 2026",
    badge: "RANK #7 // TOP 20",
    image: `${ASSET_BASE}/certificates/nsoc-2026-certificate-of-excellence-rank-7.webp`,
    desc: "Ranked 7th among contributors and recognized among the Top 20 contributors in Nexus Spring of Code 2026 (April 2026 – June 2026).",
  },
  {
    id: "nsoc-proof",
    title: "NSOC'26 — Leaderboard Rank #7 Proof",
    subtitle: "Nexus Spring of Code 2026",
    badge: "VERIFIED RANK #7",
    image: `${ASSET_BASE}/achievements/nsoc-2026-leaderboard-rank-7-proof.webp`,
    desc: "Official NSOC'26 leaderboard snapshot confirming Rank #7 for @chinmay1126 (Chinmay Manish Munj).",
  },
  {
    id: "ecwoc-2026",
    title: "ECWoC 2026 — Certificate of Participation",
    subtitle: "Elite Coders Winter of Code 2026",
    badge: "5,000+ PARTICIPANTS",
    image: `${ASSET_BASE}/certificates/ecwoc-2026-certificate-of-participation.webp`,
    desc: "Certificate of Participation recognizing active contribution in Elite Coders Winter of Code among 5,000+ participants.",
  },
];

export const INSPECT_ITEMS = [
  {
    id: "sas-agent",
    name: "SAS Agent — Player Profile",
    shortName: "SAS Agent",
    category: "OPERATIVE // HERO SHOWCASE",
    desc: "Represents Chinmay Munj, the developer behind this portfolio — focused on Data Analytics, Artificial Intelligence, and Machine Learning.",
    specs: [
      { label: "MODEL", value: "SAS Blue (.glb)" },
      { label: "FOCUS", value: "Data & AI/ML" },
    ],
    ctaLabel: "VIEW ABOUT DOSSIER",
    ctaTarget: "#about",
  },
  {
    id: "defuse-kit",
    name: "Defuse Kit — Risk & Reliability",
    shortName: "Defuse Kit",
    category: "EQUIPMENT // RISK MITIGATION",
    desc: "Represents the Fraud Detection project and its APPROVE / REVIEW / BLOCK decision workflow, along with systematic debugging and reliability.",
    specs: [
      { label: "MODEL", value: "DEFUSEKITS.glb" },
      { label: "PROJECT", value: "BankSim Fraud ML" },
    ],
    ctaLabel: "VIEW PROJECTS",
    ctaTarget: "#projects",
  },
  {
    id: "c4-device",
    name: "C4 Objective Device — Mission Delivery",
    shortName: "Objective C4",
    category: "OBJECTIVE // EXECUTION",
    desc: "Represents end-to-end problem solving and project execution. This is a decorative portfolio metaphor, not a functional device.",
    specs: [
      { label: "MODEL", value: "C4_bomb.fbx + PBR" },
      { label: "DEGREE", value: "B.E. AI & DS" },
    ],
    ctaLabel: "VIEW EXPERIENCE",
    ctaTarget: "#experience",
  },
  {
    id: "karambit",
    name: "Karambit — Precision & Analysis",
    shortName: "Karambit",
    category: "MELEE // ANALYTICAL PRECISION",
    desc: "Represents analytical thinking, SQL querying, feature engineering, and model evaluation across data-driven projects.",
    specs: [
      { label: "MODEL", value: "Karambit.fbx" },
      { label: "SKILLS", value: "SQL • Python • ML" },
    ],
    ctaLabel: "VIEW INVENTORY",
    ctaTarget: "#inventory",
  },
  {
    id: "coin",
    name: "Gold Coin — Achievement Collectible",
    shortName: "Gold Coin",
    category: "COLLECTIBLE // DECORATIVE",
    desc: "A CS2-inspired decorative collectible representing dedication to learning and professional growth.",
    specs: [
      { label: "MODEL", value: "csgo-coin.glb" },
      { label: "TYPE", value: "Decorative Item" },
    ],
    ctaLabel: "VIEW CERTIFICATES",
    ctaTarget: "#certificates",
  },
];
