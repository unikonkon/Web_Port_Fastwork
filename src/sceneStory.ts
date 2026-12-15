/** What the 3D commit tree says in words: object labels, spot ids and the milestones of the journey.
 *  Kept free of three.js so App can use it without loading the 3D bundle. */
import { projects, type Project } from '../data/personalProjects';
import { workProjects } from '../data/workProject';
import { skillCategories } from '../data/skillCategories';
import { profile } from '../data/profile';

export const filters = ['ทั้งหมด', 'AI & Full Stack', 'Web & Mobile', 'API', 'Portfolio & Design'];
/** Branch name of each project category — one big feature branch of the tree each. */
export const branchNames = ['feature/ai-fullstack', 'feature/web-mobile', 'feature/api', 'feature/portfolio-design'];
/** Fruit colour of each category branch (GitHub-ish accents, readable on both light and dark). */
export const branchColors = ['#a371f7', '#58a6ff', '#f0883e', '#db61a2'];

export function category(project: Project) {
  if (project.type === 'AI APP & FULL STACK') return filters[1];
  if (project.type === 'WEB APP' || project.type === 'MOBILE APP') return filters[2];
  if (project.type === 'API') return filters[3];
  return filters[4];
}
export const filterCounts: Record<string, number> = Object.fromEntries(filters.map(item => [item, item === filters[0] ? projects.length : projects.filter(project => category(project) === item).length]));
export const projectCategories = filters.slice(1);

export const toolCount = new Set(skillCategories.flatMap(item => item.skills)).size;

/** Career releases (tagged on the trunk) and what is being learned next — from data/profile.ts. */
export const careerTags = profile.careerTags;
export const learning = profile.learning;

export interface SceneLabel {
  id: string;
  /** Raw journey progress between which the label can show. */
  from: number;
  until: number;
  title: string;
  note: string;
  side: 'left' | 'right';
}

const init = { from: -1, until: 0.62 };
const main = { from: 0.94, until: 1.9 };
const feature = { from: 1.93, until: 2.9 };
const release = { from: 2.93, until: 5 };

export const sceneLabels: SceneLabel[] = [
  { id: 'desk', ...init, title: 'โต๊ะทำงาน', note: 'โค้ดบรรทัดแรกเกิดที่นี่', side: 'right' },
  { id: 'seed', ...init, title: 'initial commit', note: 'จุดเริ่มต้นของทุกอย่าง', side: 'right' },
  { id: 'roots', ...init, title: 'ราก', note: 'วิศวกรรมอิเล็กทรอนิกส์ · IoT', side: 'left' },
  { id: 'trail', ...init, title: 'บันได commit', note: 'ทางขึ้นสู่ main', side: 'left' },
  ...careerTags.map((tag, index): SceneLabel => ({ id: `tag-${index}`, ...main, title: `${tag.version} · ${tag.short}`, note: `${tag.title} · ${tag.place.split(' · ')[0]}`, side: index % 2 ? 'right' : 'left' })),
  { id: 'head', ...main, title: 'HEAD', note: 'ตำแหน่งปัจจุบัน', side: 'right' },
  ...workProjects.map((project, index): SceneLabel => ({ id: `work-${index}`, ...main, title: `PR #${String(index + 1).padStart(2, '0')} · merged`, note: project.title, side: index % 2 ? 'right' : 'left' })),
  ...branchNames.map((name, index): SceneLabel => ({ id: `branch-${index}`, ...feature, title: name, note: `${filterCounts[projectCategories[index]]} โปรเจกต์ออกผลบนกิ่งนี้`, side: index % 2 ? 'right' : 'left' })),
  { id: 'beacon', ...release, title: 'release signal', note: 'เปิดรับสัญญาณเสมอ ทักมาได้เลย', side: 'right' },
  ...learning.map((name, index): SceneLabel => ({ id: `learn-${index}`, ...release, title: name, note: 'กำลังเรียนรู้', side: index % 2 ? 'left' : 'right' })),
];

/** Spot groups: one id from the page lights up several objects in the scene. */
export const spotGroups: Record<string, string[]> = {
  tags: careerTags.map((_, index) => `tag-${index}`),
  current: ['tag-2', 'head'],
  merges: workProjects.map((_, index) => `work-${index}`),
  branches: branchNames.map((_, index) => `branch-${index}`),
  learning: learning.map((_, index) => `learn-${index}`),
  contact: ['beacon'],
};

/** Moments of the journey by the commit count on the status bar. */
export const milestones = [
  { commits: 1, text: 'git init · โค้ดบรรทัดแรก' },
  { commits: 40, text: 'commit เครื่องมือทีละชิ้น' },
  { commits: 320, text: 'checkout main · งานแรก' },
  { commits: 520, text: `merge ${workProjects.length} PR จากงานจริง` },
  { commits: 980, text: `แตก ${projectCategories.length} กิ่งทดลอง` },
  { commits: 1150, text: `${projects.length} โปรเจกต์ออกผล` },
  { commits: 1720, text: 'tag release พร้อมส่งมอบ' },
  { commits: 1850, text: 'git push · เวอร์ชันถัดไป' },
];
