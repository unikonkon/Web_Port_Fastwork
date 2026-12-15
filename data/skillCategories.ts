export interface SkillCategory {
  name: string;
  path: string;
  icon: string;
  skills: string[];
}

// ข้อมูลตัวอย่าง: 8 หมวด = 8 โหนดทักษะบนบันได commit
export const skillCategories: SkillCategory[] = [
  { name: 'Languages', path: '~/languages', icon: '{ }', skills: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'Python', 'SQL'] },
  { name: 'Frameworks & Libraries', path: '~/frameworks', icon: '< />', skills: ['React', 'Next.js', 'Vue', 'Node.js', 'Express', 'NestJS', 'Tailwind CSS'] },
  { name: 'Databases & Data Tools', path: '~/databases', icon: 'DB', skills: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Prisma'] },
  { name: 'DevOps & CI/CD Tools', path: '~/devops', icon: '>>', skills: ['Git', 'Docker', 'GitHub Actions', 'Vercel', 'Nginx'] },
  { name: 'Testing & API Tools', path: '~/testing', icon: 'QA', skills: ['Postman', 'Jest', 'Vitest', 'Playwright', 'Swagger'] },
  { name: 'Design & Collaboration Tools', path: '~/design', icon: 'UI', skills: ['Figma', 'Notion', 'Slack', 'Jira', 'Miro'] },
  { name: 'AI Tools', path: '~/ai-tools', icon: 'AI', skills: ['ChatGPT', 'Claude', 'GitHub Copilot', 'Cursor', 'OpenAI API'] },
  { name: 'Soft Skills', path: '~/soft-skills', icon: '✦', skills: ['Communication', 'Teamwork', 'Problem solving', 'Ownership', 'Curiosity'] },
];
