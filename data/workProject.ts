export type ColorScheme = 'orange' | 'orangeLight' | 'blue' | 'yellow' | 'red' | 'green' | 'purple' | 'indigo' | 'cyan' | 'pink';

export interface WorkExperience {
  role: string;
  company: string;
  period: string;
}

export interface WorkProject {
  title: string;
  /** "Project" = งานส่งมอบให้ลูกค้า, "Product" = ผลิตภัณฑ์ของบริษัทเอง */
  kind: 'Project' | 'Product';
  role: string;
  /** สรุปสั้น ๆ ว่าโปรเจกต์นี้คืออะไร (แสดงในรายการและหัวรายละเอียด) */
  summary: string;
  description: string;
  technologies: string[];
  features: string[];
  icon: string;
  colorScheme: ColorScheme;
  demoUrl?: string;
}

export const workExperience: WorkExperience = {
  role: 'Full Stack Developer',
  company: 'Example Tech Co., Ltd.',
  period: 'Jan 2022 - Present',
};

// ข้อมูลตัวอย่าง: แต่ละชิ้น = วง merge หนึ่งวงบนลำต้น (สูงสุด 7 ชิ้นจะดูสวยที่สุด)
export const workProjects: WorkProject[] = [
  {
    title: 'Smart Parking API',
    kind: 'Project',
    role: 'Backend Developer',
    summary: 'API กลางของระบบที่จอดรถอัจฉริยะ รับข้อมูลจากเซนเซอร์หน้าลานจอด แล้วส่งสถานะช่องว่างให้แอปมือถือและป้ายหน้าอาคารแบบเรียลไทม์',
    description: 'Real-time parking availability API that ingests sensor events and serves mobile apps and digital signage.',
    technologies: ['Node.js', 'TypeScript', 'PostgreSQL', 'Redis', 'Docker', 'Postman'],
    features: [
      'Designed the REST and WebSocket API for live slot availability.',
      'Built an ingestion worker that de-duplicates sensor events with Redis.',
      'Wrote OpenAPI documentation and integration tests.',
    ],
    icon: '🅿',
    colorScheme: 'cyan',
  },
  {
    title: 'Clinic Booking Platform',
    kind: 'Project',
    role: 'Full Stack Developer',
    summary: 'ระบบจองคิวคลินิกออนไลน์ ผู้ป่วยเลือกแพทย์และเวลาได้เอง ส่วนเจ้าหน้าที่มีแดชบอร์ดจัดการตารางและแจ้งเตือนผ่าน LINE',
    description: 'Online appointment booking for clinics with a staff dashboard and LINE notifications.',
    technologies: ['Next.js', 'TypeScript', 'Prisma', 'PostgreSQL', 'Tailwind CSS'],
    features: [
      'Built the booking flow and doctor schedule management.',
      'Implemented role-based access for staff and admins.',
      'Integrated reminder notifications through the LINE Messaging API.',
    ],
    icon: '🩺',
    colorScheme: 'green',
  },
  {
    title: 'Example Analytics Dashboard',
    kind: 'Product',
    role: 'Frontend Developer',
    summary: 'แดชบอร์ดวิเคราะห์ยอดขายของบริษัท แสดงกราฟรายวัน รายเดือน และส่งออกรายงานเป็น PDF ได้ในคลิกเดียว',
    description: 'Sales analytics dashboard with drill-down charts and one-click PDF reports.',
    technologies: ['React', 'TypeScript', 'Recharts', 'React Query', 'Vitest'],
    features: [
      'Built reusable chart components and a filter system shared across pages.',
      'Optimised large table rendering with virtualisation.',
    ],
    icon: '📊',
    colorScheme: 'blue',
  },
  {
    title: 'Inventory Sync Service',
    kind: 'Product',
    role: 'Backend Developer',
    summary: 'บริการซิงก์สต็อกสินค้าระหว่างหน้าร้านและร้านค้าออนไลน์หลายช่องทาง ลดปัญหาขายเกินสต็อก',
    description: 'Background service that keeps stock levels in sync across storefronts and marketplaces.',
    technologies: ['NestJS', 'PostgreSQL', 'BullMQ', 'Docker', 'GitHub Actions'],
    features: [
      'Designed a queue-based sync pipeline with retries and rate-limit handling.',
      'Set up CI/CD with automated tests and container builds.',
    ],
    icon: '📦',
    colorScheme: 'orange',
  },
  {
    title: 'Customer Support Chatbot',
    kind: 'Project',
    role: 'Full Stack Developer',
    summary: 'แชตบอตตอบคำถามลูกค้าจากคู่มือสินค้า ใช้ RAG ค้นหาคำตอบและส่งต่อให้เจ้าหน้าที่เมื่อไม่มั่นใจ',
    description: 'RAG-based support chatbot answering from product manuals with human handoff.',
    technologies: ['Next.js', 'Python', 'FastAPI', 'pgvector', 'OpenAI API'],
    features: [
      'Built the document ingestion and embedding pipeline.',
      'Implemented the chat UI with streaming responses and source citations.',
      'Added a confidence threshold that hands conversations to staff.',
    ],
    icon: '🤖',
    colorScheme: 'purple',
  },
];
