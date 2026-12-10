export const buildSamplePdfBuffer = ({ title, authorName, publicationYear, category, abstract }) => {
  const clean = (str) =>
    String(str || '')
      .replace(/[()\\]/g, ' ')
      .replace(/[^\x20-\x7E]/g, ' ')
      .slice(0, 95);

  const lines = [
    `[DEMO] Academic Journal Research Document`,
    `Title: ${clean(title)}`,
    `Author(s): ${clean(authorName)}`,
    `Category: ${clean(category)} | Year: ${publicationYear}`,
    `------------------------------------------------------------------------`,
    `Abstract: ${clean(abstract)}`,
    `This is a demonstration PDF generated for Version 1 MVP preview and download.`,
  ];

  const textOps = lines
    .map((line, i) => `BT /F1 ${i === 0 ? 14 : 11} Tf 50 ${740 - i * 24} Td (${line}) Tj ET`)
    .join('\n');

  const contentStream = `${textOps}\n`;
  const objs = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${Buffer.byteLength(contentStream, 'ascii')} >>\nstream\n${contentStream}endstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objs) {
    offsets.push(Buffer.byteLength(pdf, 'ascii'));
    pdf += obj;
  }
  const xrefStart = Buffer.byteLength(pdf, 'ascii');
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objs.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return Buffer.from(pdf, 'ascii');
};

export const DEMO_JOURNAL_CONTENTS = [
  {
    section: 'editor_desk',
    slug: 'editor-desk',
    title: 'From the Desk of Editor-in-Chief',
    published: true,
    isPlaceholder: true,
    content: `[DEMO] It is with pleasure that we welcome scholars, practitioners, and policy researchers to our peer-reviewed academic publishing platform.

Dedicated to advancing rigorous inquiry across governance, public policy, institutional reform, and social transformation, this journal connects empirical scholarship with real-world societal challenges.

Every published contribution undergoes editorial screening and double-blind peer evaluation. Verified ISSN and official editorial announcements will be updated directly by the Journal Administrator.`,
  },
  {
    section: 'about',
    slug: 'about',
    title: 'About the Journal',
    published: true,
    isPlaceholder: true,
    content: `[DEMO] This journal is an international, peer-reviewed academic publication committed to publishing original research articles, analytical policy essays, and book reviews.

Key Publication Parameters (Demo Placeholder):
• Publication Frequency: Biannual
• Language of Publication: English
• Peer Review Model: Double-Blind Peer Review
• Access Model: Open Access`,
  },
  {
    section: 'aims_and_scope',
    slug: 'aims-and-scope',
    title: 'Aims and Scope',
    published: true,
    isPlaceholder: true,
    content: `[DEMO] The journal bridges scholarly theory and empirical practice across interdisciplinary domains:

• Governance, Public Administration, and Institutional Accountability
• Socio-Economic Development and Public Policy Evaluation
• Education, Equity, and Community Transformation
• Digital Governance and Administrative Modernization`,
  },
  {
    section: 'author_guidelines',
    slug: 'author-guidelines',
    title: 'Author Guidelines',
    published: true,
    isPlaceholder: true,
    content: `[DEMO] Authors preparing manuscripts for future online submission should follow these guidelines:

1. Prepare a Blinded Manuscript (PDF or DOCX) without author names or institutional identifiers.
2. Prepare a separate Title Page containing full author details, affiliations, and ORCID iDs.
3. Include a structured abstract (150–250 words) and 4–6 descriptive keywords.`,
  },
  {
    section: 'publication_ethics',
    slug: 'publication-ethics',
    title: 'Publication Ethics',
    published: true,
    isPlaceholder: true,
    content: `[DEMO] The journal adheres to strict ethical standards in scholarly publishing, covering originality verification, authorship transparency, plagiarism screening, and conflict-of-interest disclosure.`,
  },
  {
    section: 'peer_review_policy',
    slug: 'peer-review-policy',
    title: 'Peer Review Policy',
    published: true,
    isPlaceholder: true,
    content: `[DEMO] Submissions undergo initial editorial screening followed by double-blind peer review by independent domain specialists. Reviewer identities and confidential editorial notes are strictly protected.`,
  },
  {
    section: 'copyright_policy',
    slug: 'copyright-policy',
    title: 'Copyright Policy',
    published: true,
    isPlaceholder: true,
    content: `[DEMO] Official copyright and Creative Commons licensing terms will be published here once finalized by the journal publisher.`,
  },
  {
    section: 'open_access_policy',
    slug: 'open-access-policy',
    title: 'Open Access Policy',
    published: true,
    isPlaceholder: true,
    content: `[DEMO] Published articles are made openly accessible to support global scholarly exchange, citation, and public-interest research dissemination.`,
  },
];

export const DEMO_EDITORIAL_MEMBERS = [
  {
    boardType: 'editorial_board',
    name: '[DEMO] Prof. Patron Scholar Name',
    designation: 'Patron',
    affiliation: 'Centre for Public Policy and Governance, Sample Institute, New Delhi',
    biography: 'Former Head & Professor of Public Administration (Demo Academic Profile).',
    image: '/demo-avatars/scholar-2.svg',
    email: 'patron-demo@example.org',
    showEmail: false,
    displayOrder: 1,
    isActive: true,
  },
  {
    boardType: 'editorial_board',
    name: '[DEMO] Dr. Editor-in-Chief Name',
    designation: 'Editor-in-Chief',
    affiliation: 'Department of Public Administration, Sample Central University, Hyderabad',
    biography: 'Assistant Professor specializing in governance, institutional accountability, and social transformation.',
    image: '/demo-avatars/scholar-1.svg',
    email: 'editor-in-chief-demo@example.org',
    showEmail: true,
    displayOrder: 2,
    isActive: true,
  },
  {
    boardType: 'editorial_board',
    name: '[DEMO] Dr. Associate Editor One',
    designation: 'Associate Editor',
    affiliation: 'School of Social Sciences, Sample National University',
    biography: 'Focuses on quantitative public policy evaluation and comparative administrative systems.',
    image: '/demo-avatars/scholar-3.svg',
    email: 'assoc-editor1@example.org',
    showEmail: true,
    displayOrder: 3,
    isActive: true,
  },
  {
    boardType: 'editorial_board',
    name: '[DEMO] Prof. Associate Editor Two',
    designation: 'Associate Editor',
    affiliation: 'Faculty of Economics & Development Studies, Sample University',
    biography: 'Research covers municipal finance, decentralization, and equitable public service delivery.',
    image: '/demo-avatars/scholar-4.svg',
    email: 'assoc-editor2@example.org',
    showEmail: false,
    displayOrder: 4,
    isActive: true,
  },
  {
    boardType: 'reviewers_board',
    name: '[DEMO] Dr. Senior Reviewer One',
    designation: 'Senior Peer Reviewer',
    affiliation: 'Institute of Public Sector Studies, Sample University',
    biography: 'Reviews manuscripts in administrative law, public ethics, and urban governance.',
    image: '/demo-avatars/scholar-5.svg',
    email: 'reviewer1@example.org',
    showEmail: false,
    displayOrder: 1,
    isActive: true,
  },
  {
    boardType: 'reviewers_board',
    name: '[DEMO] Dr. Peer Reviewer Two',
    designation: 'Peer Reviewer',
    affiliation: 'Department of Development Policy, Sample Research Center',
    biography: 'Specialist in mixed-methods empirical evaluation and rural development programs.',
    image: '/demo-avatars/scholar-6.svg',
    email: 'reviewer2@example.org',
    showEmail: false,
    displayOrder: 2,
    isActive: true,
  },
  {
    boardType: 'executive_team',
    name: '[DEMO] Managing Editor Name',
    designation: 'Managing Editor',
    affiliation: 'Editorial Operations & Publishing Foundation',
    biography: 'Coordinates peer review timelines, issue production, and editorial governance workflows.',
    image: '/demo-avatars/scholar-3.svg',
    email: 'managing-editor@example.org',
    showEmail: true,
    displayOrder: 1,
    isActive: true,
  },
  {
    boardType: 'executive_team',
    name: '[DEMO] Technical & Production Lead',
    designation: 'Production Coordinator',
    affiliation: 'Digital Scholarly Publishing Unit',
    biography: 'Oversees PDF archiving, metadata quality, and web platform administration.',
    image: '/demo-avatars/scholar-5.svg',
    email: 'production-demo@example.org',
    showEmail: false,
    displayOrder: 2,
    isActive: true,
  },
];

export const DEMO_FAQS = [
  {
    category: 'General',
    question: 'How do I read and download published research papers?',
    answer:
      '[DEMO] Navigate to Current Issue or Archives, select any published article, and click Download Full Text (PDF) or Preview PDF.',
    displayOrder: 1,
    isPublished: true,
  },
  {
    category: 'Submissions',
    question: 'Are unpublished manuscripts visible on the public website?',
    answer:
      '[DEMO] No. Documents uploaded in the Admin Dashboard remain strictly private until an administrator explicitly publishes them.',
    displayOrder: 2,
    isPublished: true,
  },
  {
    category: 'Editorial Process',
    question: 'How is the journal peer-review process structured?',
    answer:
      '[DEMO] Every submission undergoes initial editorial screening followed by double-blind peer evaluation. Live online author/reviewer portals are showcased in Demo Mode for Version 1.',
    displayOrder: 3,
    isPublished: true,
  },
];

export const DEMO_ANNOUNCEMENTS = [
  {
    title: '[DEMO] Call for Papers — Volume 1, Issue 2 (2026)',
    summary:
      'Original research articles, policy briefs, and book reviews are invited on governance and social transformation.',
    content:
      '[DEMO] Scholars and policy practitioners are welcome to review the Author Guidelines and reach out to the Editorial Office.',
    category: 'call_for_papers',
    isPinned: true,
    isPublished: true,
  },
  {
    title: '[DEMO] Inaugural Issue Published Online',
    summary:
      'Published research documents for the current issue are now available for online preview and PDF download.',
    content:
      '[DEMO] Browse the Current Issue section to view full abstracts and download PDFs.',
    category: 'news',
    isPinned: false,
    isPublished: true,
  },
];

export const DEMO_DOCUMENTS = [
  {
    title: '[DEMO] Institutional Accountability and Local Governance Frameworks',
    abstract:
      '[DEMO] This empirical study examines transparency mechanisms, citizen oversight committees, and municipal performance indicators across regional public institutions.',
    authorName: '[DEMO] Dr. Aarav Mehta, Prof. Elena Vance',
    publicationYear: 2026,
    category: 'Public Administration',
    volume: 1,
    issueNumber: 1,
    isCurrentIssue: true,
    isPublished: true,
    downloadCount: 14,
  },
  {
    title: '[DEMO] Evidence-Based Policy Design in Social Welfare Delivery',
    abstract:
      '[DEMO] An analytical evaluation of targeted welfare delivery programs, administrative capacity, and measurable equity outcomes across developing regions.',
    authorName: '[DEMO] Dr. Sophia Khan',
    publicationYear: 2026,
    category: 'Public Policy',
    volume: 1,
    issueNumber: 1,
    isCurrentIssue: true,
    isPublished: true,
    downloadCount: 9,
  },
  {
    title: '[DEMO] Digital Infrastructure and Citizen Service Modernization',
    abstract:
      '[DEMO] Explores how digital record systems and e-governance portals reduce processing delays and improve public trust in civic institutions.',
    authorName: '[DEMO] Prof. Marcus Reid',
    publicationYear: 2025,
    category: 'E-Governance',
    volume: 1,
    issueNumber: 2,
    isCurrentIssue: false,
    isPublished: true,
    downloadCount: 22,
  },
  {
    title: '[DEMO DRAFT] Unpublished Working Paper — Fiscal Federalism Review',
    abstract:
      '[DEMO] Private unpublished draft visible exclusively inside the protected Admin Dashboard until published.',
    authorName: '[DEMO] Dr. Internal Draft Author',
    publicationYear: 2026,
    category: 'Governance',
    volume: 1,
    issueNumber: 2,
    isCurrentIssue: false,
    isPublished: false,
    downloadCount: 0,
  },
];
