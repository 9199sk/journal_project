/**
 * Clearly separated temporary development data used when the backend database
 * is offline or unseeded. Mirrors backend/src/data/demoSeedData.js.
 */

export const TEMP_JOURNAL_META = {
  journalName: '[DEMO] Journal of Public Administration & Social Inquiry',
  shortTitle: '[DEMO] JPASI',
  issn: '[DEMO / PENDING VERIFICATION]',
  frequency: 'Biannual (Demo)',
  reviewModel: 'Double-Blind Peer Review',
  accessModel: 'Open Access (Demo)',
  language: 'English',
  publisherName: '[DEMO] Scholarly Research Foundation',
  editorialEmail: 'editorial-office@example.org',
  officeAddress: '[DEMO] Editorial Office, Academic Complex, City, Country',
};

export const TEMP_JOURNAL_CONTENTS = {
  'editor-desk': {
    slug: 'editor-desk',
    section: 'editor_desk',
    title: 'From the Desk of Editor-in-Chief',
    isPlaceholder: true,
    content: `[DEMO] It is with pleasure that we welcome scholars, practitioners, and policy researchers to our peer-reviewed academic publishing platform.

Dedicated to advancing rigorous inquiry across governance, public policy, institutional reform, and social transformation, this journal connects empirical scholarship with real-world societal challenges.

Every published contribution undergoes editorial screening and double-blind peer evaluation. Verified ISSN and official editorial announcements will be updated directly by the Journal Administrator.`,
  },
  about: {
    slug: 'about',
    section: 'about',
    title: 'About the Journal',
    isPlaceholder: true,
    content: `[DEMO] This journal is an international, peer-reviewed academic publication committed to publishing original research articles, analytical policy essays, and book reviews.

Key Publication Parameters (Demo Placeholder):
• Publication Frequency: Biannual
• Language of Publication: English
• Peer Review Model: Double-Blind Peer Review
• Access Model: Open Access`,
  },
  'aims-and-scope': {
    slug: 'aims-and-scope',
    section: 'aims_and_scope',
    title: 'Aims and Scope',
    isPlaceholder: true,
    content: `[DEMO] The journal bridges scholarly theory and empirical practice across interdisciplinary domains:

• Governance, Public Administration, and Institutional Accountability
• Socio-Economic Development and Public Policy Evaluation
• Education, Equity, and Community Transformation
• Digital Governance and Administrative Modernization`,
  },
  'author-guidelines': {
    slug: 'author-guidelines',
    section: 'author_guidelines',
    title: 'Author Guidelines',
    isPlaceholder: true,
    content: `[DEMO] Authors preparing manuscripts for future online submission should follow these guidelines:

1. Prepare a Blinded Manuscript (PDF or DOCX) without author names or institutional identifiers.
2. Prepare a separate Title Page containing full author details, affiliations, and ORCID iDs.
3. Include a structured abstract (150–250 words) and 4–6 descriptive keywords.`,
  },
  'publication-ethics': {
    slug: 'publication-ethics',
    section: 'publication_ethics',
    title: 'Publication Ethics',
    isPlaceholder: true,
    content: `[DEMO] The journal adheres to strict ethical standards in scholarly publishing, covering originality verification, authorship transparency, plagiarism screening, and conflict-of-interest disclosure.`,
  },
  'peer-review-policy': {
    slug: 'peer-review-policy',
    section: 'peer_review_policy',
    title: 'Peer Review Policy',
    isPlaceholder: true,
    content: `[DEMO] Submissions undergo initial editorial screening followed by double-blind peer review by independent domain specialists. Reviewer identities and confidential editorial notes are strictly protected.`,
  },
  'copyright-policy': {
    slug: 'copyright-policy',
    section: 'copyright_policy',
    title: 'Copyright Policy',
    isPlaceholder: true,
    content: `[DEMO] Official copyright and Creative Commons licensing terms will be published here once finalized by the journal publisher.`,
  },
  'open-access-policy': {
    slug: 'open-access-policy',
    section: 'open_access_policy',
    title: 'Open Access Policy',
    isPlaceholder: true,
    content: `[DEMO] Published articles are made openly accessible to support global scholarly exchange, citation, and public-interest research dissemination.`,
  },
};

export const TEMP_EDITORIAL_MEMBERS = [
  {
    _id: 'temp-ed-0',
    boardType: 'editorial_board',
     name: 'Md Mohsin Alam ',
    designation: ' Lecturer ', 
    affiliation: 'CSE Manuu polytechnic Darbhanga,  University, MANUU Hyderabad',
    biography: 'Former Head & Professor of Public Administration (Demo Academic Profile).',
    image: '/demo-avatars/scholar-6.jpg',
    displayOrder: 1,
    isActive: true,
  },
  {
    _id: 'temp-ed-1',
    boardType: 'editorial_board',
    name: 'Md Mohsin Alam ',
    designation: ' Lecturer ', 
    affiliation: 'CSE Manuu polytechnic Darbhanga,  University, MANUU Hyderabad',
    biography:
      'Assistant Professor specializing in governance, institutional accountability, and social transformation.',
    image: '/demo-avatars/scholar-6.jpg',
    email: 'editor-in-chief-demo@example.org',
    displayOrder: 2,
    isActive: true,
  },
  {
    _id: 'temp-ed-2',
    boardType: 'editorial_board',
    name: '[DEMO] Dr. Associate Editor One',
    designation: 'Associate Editor',
    affiliation: 'School of Social Sciences, Sample National University',
    biography:
      'Focuses on quantitative public policy evaluation and comparative administrative systems.',
    image: '/demo-avatars/scholar-6.jpg',
    email: 'assoc-editor1@example.org',
    displayOrder: 3,
    isActive: true,
  },
  {
    _id: 'temp-ed-3',
    boardType: 'editorial_board',
    name: '[DEMO] Prof. Associate Editor Two',
    designation: 'Associate Editor',
    affiliation: 'Faculty of Economics & Development Studies, Sample University',
    biography:
      'Research covers municipal finance, decentralization, and equitable public service delivery.',
    image: '/demo-avatars/scholar-6.svg',
    displayOrder: 4,
    isActive: true,
  },
  {
    _id: 'temp-rev-1',
    boardType: 'reviewers_board',
    name: '[DEMO] Dr. Senior Reviewer One',
    designation: 'Senior Peer Reviewer',
    affiliation: 'Institute of Public Sector Studies, Sample University',
    biography: 'Reviews manuscripts in administrative law, public ethics, and urban governance.',
    image: '/demo-avatars/scholar-6.svg',
    displayOrder: 1,
    isActive: true,
  },
  {
    _id: 'temp-rev-2',
    boardType: 'reviewers_board',
    name: '[DEMO] Dr. Peer Reviewer Two',
    designation: 'Peer Reviewer',
    affiliation: 'Department of Development Policy, Sample Research Center',
    biography: 'Specialist in mixed-methods empirical evaluation and rural development programs.',
    image: '/demo-avatars/scholar-6.svg',
    displayOrder: 2,
    isActive: true,
  },
  {
    _id: 'temp-exec-1',
    boardType: 'executive_team',
    name: '[DEMO] Managing Editor Name',
    designation: 'Managing Editor',
    affiliation: 'Editorial Operations & Publishing Foundation',
    biography:
      'Coordinates peer review timelines, issue production, and editorial governance workflows.',
    image: '/demo-avatars/scholar-3.svg',
    email: 'managing-editor@example.org',
    displayOrder: 1,
    isActive: true,
  },
  {
    _id: 'temp-exec-2',
    boardType: 'executive_team',
    name: '[DEMO] Technical & Production Lead',
    designation: 'Production Coordinator',
    affiliation: 'Digital Scholarly Publishing Unit',
    biography: 'Oversees PDF archiving, metadata quality, and web platform administration.',
    image: '/demo-avatars/scholar-6.svg',
    displayOrder: 2,
    isActive: true,
  },
];

export const TEMP_ISSUES = [
  {
    _id: 'temp-issue-2026-1',
    volume: 1,
    issueNumber: 1,
    publicationYear: 2026,
    title: '[DEMO] Volume 1, Issue 1 — Inaugural Issue',
    publicationDate: '2026-06-01T00:00:00.000Z',
    status: 'published',
    isCurrentIssue: true,
  },
];

export const TEMP_ARTICLES = [
  {
    _id: 'temp-art-1',
    journalIssue: TEMP_ISSUES[0],
    title: '[DEMO] Institutional Accountability and Local Governance Frameworks',
    abstract:
      '[DEMO] This empirical study examines transparency mechanisms, citizen oversight committees, and municipal performance indicators across regional public institutions.',
    authorName: '[DEMO] Dr. Aarav Mehta, Prof. Elena Vance',
    publicationYear: 2026,
    category: 'Public Administration',
    volume: 1,
    issueNumber: 1,
    isCurrentIssue: true,
    keywords: ['Governance', 'Public Administration', 'Accountability'],
    publishedAt: '2026-06-01T00:00:00.000Z',
  },
  {
    _id: 'temp-art-2',
    journalIssue: TEMP_ISSUES[0],
    title: '[DEMO] Evidence-Based Policy Design in Social Welfare Delivery',
    abstract:
      '[DEMO] An analytical evaluation of targeted welfare delivery programs, administrative capacity, and measurable equity outcomes across developing regions.',
    authorName: '[DEMO] Dr. Sophia Khan',
    publicationYear: 2026,
    category: 'Public Policy',
    volume: 1,
    issueNumber: 1,
    isCurrentIssue: true,
    keywords: ['Public Policy', 'Development', 'Evaluation'],
    publishedAt: '2026-06-01T00:00:00.000Z',
  },
];

export const TEMP_ANNOUNCEMENTS = [
  {
    _id: 'temp-ann-1',
    title: '[DEMO] Call for Papers — Volume 1, Issue 2 (2026)',
    summary:
      'Original research articles, policy briefs, and book reviews are invited on governance and social transformation.',
    content: '[DEMO] Review the Author Guidelines before submitting enquiries.',
    category: 'call_for_papers',
    isPinned: true,
    publishedAt: '2026-12-01T00:00:00.000Z',
  },
  {
    _id: 'temp-ann-2',
    title: '[DEMO] Inaugural Issue Published Online',
    summary:
      'Published research documents for the current issue are available for preview and PDF download.',
    content: '[DEMO] Browse Current Issue to view abstracts and download PDFs.',
    category: 'news',
    isPinned: false,
    publishedAt: '2026-11-15T00:00:00.000Z',
  },
];

export const TEMP_FAQS = [
  {
    _id: 'temp-faq-1',
    category: 'General',
    question: 'How do I read and download published research papers?',
    answer:
      '[DEMO] Navigate to Current Issue or Archives, select any published article, and click Download Full Text (PDF) or Preview PDF.',
    displayOrder: 1,
  },
  {
    _id: 'temp-faq-2',
    category: 'Submissions',
    question: 'Are unpublished manuscripts visible on the public website?',
    answer:
      '[DEMO] No. Documents uploaded in the Admin Dashboard remain private until explicitly published by the administrator.',
    displayOrder: 2,
  },
];
