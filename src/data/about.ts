// Employer names live only here and in config.ts (decision 0001; see tests/unit/guardrail.test.ts).
export const path = [
  {
    period: '2025 – 2027', title: 'M.Tech, Computer Science and Engineering', org: 'VIT Chennai · CGPA 9.64 · expected May 2027',
    label: 'Alongside the M.Tech',
    items: [{ role: 'AI Software Engineer Intern', org: 'Intel', period: 'Jul 2026 – now', note: 'Text-to-SQL agents and the accuracy of ML-based search tools.' }],
  },
  {
    period: '2021 – 2025', title: 'B.Tech, CSE (IoT)', org: 'Shiv Nadar University Chennai · CGPA 8.63',
    label: 'Internships during the B.Tech',
    items: [
      { role: 'IoT Engineer Intern', org: 'Tata Consultancy Services', period: 'May – Jul 2024' },
      { role: 'Software Developer Intern', org: 'AppLever Tech', period: 'Dec 2023 – Jan 2024' },
      { role: 'In-plant training', org: 'ISRO Propulsion Research Complex', period: 'Jun 2023' },
    ],
  },
];

export const toolbox = [
  { group: 'Languages', items: 'Python, TypeScript, JavaScript, Java, C, Dart, SQL' },
  { group: 'Frameworks', items: 'React, Node.js, Express, Flask, Flutter, Astro, TensorFlow' },
  { group: 'Data and cloud', items: 'MongoDB, MySQL, Firebase, AWS' },
  { group: 'Daily tools', items: 'Git, GitHub Actions, Docker, Playwright, Claude Code, Obsidian' },
];

export const card = [
  { k: 'study', v: 'M.Tech CSE, VIT Chennai' },
  { k: 'based', v: 'India' },
];
