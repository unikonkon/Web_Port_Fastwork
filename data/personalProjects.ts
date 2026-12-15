export type ColorScheme = 'orange' | 'orangeLight' | 'blue' | 'yellow' | 'red' | 'green' | 'purple' | 'indigo' | 'cyan' | 'pink';

export interface Project {
  id: string;
  index: string;
  type: 'WEB APP' | 'MOBILE APP' | 'DESIGN' | 'AI APP & FULL STACK' | 'Landing Page' | 'PORTFOLIO' | 'API';
  title: string;
  role: string;
  description: string;
  date: string;
  /** ภาพปก (path ใต้ public/) — เว้นว่างได้ จะแสดงการ์ดโค้ดแทน */
  image: string;
  slideImages?: string[];
  technologies: string[];
  githubUrl?: string;
  githubUrlFrontend?: string;
  githubUrlBackend?: string;
  githubUrlNodePullData?: string;
  demoUrl?: string;
  colorScheme: ColorScheme;
  featured?: boolean;
}

// ข้อมูลตัวอย่าง: ภาพหน้าจอเป็น SVG จำลองใน public/samples/screens/
const screens = (id: string, count: number) => Array.from({ length: count }, (_, index) => `/samples/screens/${id}-${index + 1}.svg`);

export const projects: Project[] = [
  {
    id: 'docs-assistant', index: '01', type: 'AI APP & FULL STACK', title: 'Docs Assistant',
    role: 'Full Stack Developer', date: '2 weeks',
    description: 'Chat with your own documents: upload PDFs, the app chunks and embeds them, then answers questions with cited sources and streaming responses.',
    image: '/samples/screens/docs-assistant-1.svg', slideImages: screens('docs-assistant', 3),
    technologies: ['Next.js', 'TypeScript', 'OpenAI API', 'RAG', 'pgvector', 'Tailwind CSS'],
    githubUrl: 'https://example.com/repo/docs-assistant', demoUrl: 'https://example.com/demo/docs-assistant',
    colorScheme: 'purple', featured: true,
  },
  {
    id: 'resume-matcher', index: '02', type: 'AI APP & FULL STACK', title: 'Resume Matcher',
    role: 'Full Stack Developer', date: '10 days',
    description: 'Matches a resume against job posts using embeddings and highlights the missing skills for each role.',
    image: '/samples/screens/resume-matcher-1.svg', slideImages: screens('resume-matcher', 2),
    technologies: ['React', 'FastAPI', 'Python', 'Sentence Transformers', 'PostgreSQL'],
    githubUrl: 'https://example.com/repo/resume-matcher', demoUrl: 'https://example.com/demo/resume-matcher',
    colorScheme: 'indigo',
  },
  {
    id: 'meeting-notes', index: '03', type: 'AI APP & FULL STACK', title: 'Meeting Notes AI',
    role: 'Full Stack Developer', date: '1 week',
    description: 'Turns meeting recordings into a summary, action items and owners, with a shareable page for the team.',
    image: '/samples/screens/meeting-notes-1.svg', slideImages: screens('meeting-notes', 2),
    technologies: ['Next.js', 'Whisper', 'OpenAI API', 'Supabase'],
    githubUrl: 'https://example.com/repo/meeting-notes',
    colorScheme: 'cyan',
  },
  {
    id: 'recipe-coach', index: '04', type: 'AI APP & FULL STACK', title: 'Recipe Coach',
    role: 'Full Stack Developer', date: '5 days',
    description: 'Suggests recipes from what is left in the fridge and builds a weekly shopping list.',
    image: '',
    technologies: ['Vue', 'Node.js', 'OpenAI API', 'MongoDB'],
    githubUrl: 'https://example.com/repo/recipe-coach',
    colorScheme: 'green',
  },
  {
    id: 'task-board', index: '05', type: 'WEB APP', title: 'Team Task Board',
    role: 'Full Stack Developer', date: '2 weeks',
    description: 'A kanban board with real-time updates, drag and drop, labels and a weekly progress dashboard.',
    image: '/samples/screens/task-board-1.svg', slideImages: screens('task-board', 2),
    technologies: ['React', 'Express', 'Socket.IO', 'PostgreSQL', 'Prisma'],
    githubUrl: 'https://example.com/repo/task-board', demoUrl: 'https://example.com/demo/task-board',
    colorScheme: 'blue', featured: true,
  },
  {
    id: 'crypto-tracker', index: '06', type: 'WEB APP', title: 'Crypto Price Tracker',
    role: 'Frontend Developer', date: '4 days',
    description: 'Live price charts, a watchlist and price alerts using a public market data API.',
    image: '/samples/screens/crypto-tracker-1.svg', slideImages: screens('crypto-tracker', 2),
    technologies: ['Next.js', 'TypeScript', 'Chart.js', 'WebSocket'],
    githubUrl: 'https://example.com/repo/crypto-tracker', demoUrl: 'https://example.com/demo/crypto-tracker',
    colorScheme: 'orange',
  },
  {
    id: 'habit-app', index: '07', type: 'MOBILE APP', title: 'Habit Streak',
    role: 'Mobile Developer', date: '2 weeks',
    description: 'A habit tracker with streaks, reminders and a calendar heatmap, built for iOS and Android.',
    image: '/samples/screens/habit-app-1.svg', slideImages: screens('habit-app', 2),
    technologies: ['React Native', 'Expo', 'TypeScript', 'SQLite'],
    githubUrl: 'https://example.com/repo/habit-app',
    colorScheme: 'pink',
  },
  {
    id: 'expense-split', index: '08', type: 'WEB APP', title: 'Expense Split',
    role: 'Full Stack Developer', date: '6 days',
    description: 'Split bills between friends, track who owes whom and settle up with a single summary.',
    image: '',
    technologies: ['SvelteKit', 'Supabase', 'Tailwind CSS'],
    githubUrl: 'https://example.com/repo/expense-split',
    colorScheme: 'yellow',
  },
  {
    id: 'weather-api', index: '09', type: 'API', title: 'Weather Aggregator API',
    role: 'Backend Developer', date: '5 days',
    description: 'Aggregates several weather providers into one consistent REST API with caching and rate limiting.',
    image: '/samples/screens/weather-api-1.svg', slideImages: screens('weather-api', 2),
    technologies: ['NestJS', 'Redis', 'OpenAPI', 'Docker'],
    githubUrl: 'https://example.com/repo/weather-api',
    colorScheme: 'cyan',
  },
  {
    id: 'url-shortener', index: '10', type: 'API', title: 'URL Shortener Service',
    role: 'Backend Developer', date: '3 days',
    description: 'Short links with click analytics, custom aliases and expiry, deployed as a container.',
    image: '',
    technologies: ['Go', 'PostgreSQL', 'Redis', 'Docker'],
    githubUrl: 'https://example.com/repo/url-shortener',
    colorScheme: 'red',
  },
  {
    id: 'studio-landing', index: '11', type: 'Landing Page', title: 'Studio Landing Page',
    role: 'Frontend Developer', date: '3 days',
    description: 'An animated landing page for a design studio with scroll-driven sections and a contact form.',
    image: '/samples/screens/studio-landing-1.svg', slideImages: screens('studio-landing', 2),
    technologies: ['Astro', 'GSAP', 'Tailwind CSS'],
    demoUrl: 'https://example.com/demo/studio-landing',
    colorScheme: 'orangeLight',
  },
  {
    id: 'portfolio-v1', index: '12', type: 'PORTFOLIO', title: 'Portfolio v1',
    role: 'Designer & Developer', date: '1 week',
    description: 'The first version of my portfolio: a clean single page with a project gallery and dark mode.',
    image: '/samples/screens/portfolio-v1-1.svg', slideImages: screens('portfolio-v1', 2),
    technologies: ['Figma', 'Next.js', 'Framer Motion'],
    githubUrl: 'https://example.com/repo/portfolio-v1',
    colorScheme: 'purple',
  },
];
