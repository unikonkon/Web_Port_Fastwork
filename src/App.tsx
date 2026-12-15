import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, Copy, Download, ExternalLink, GitBranch, GitCommitHorizontal, GitMerge, GitPullRequestArrow, Github, Images, Linkedin, Mail, Menu, Pause, Play, Search, Tag, Terminal, X } from 'lucide-react';
import { projects, type Project } from '../data/personalProjects';
import { workExperience, workProjects, type WorkProject } from '../data/workProject';
import { skillCategories } from '../data/skillCategories';
import { profile } from '../data/profile';
import { chapterIds, clamp, commitsAt, formatCommits, formatVersion, lastChapter, versionAt } from './journeyMath';
import { branchColors, branchNames, careerTags, category, filterCounts, filters, learning, milestones, toolCount } from './sceneStory';

const Journey = lazy(() => import('./Journey.tsx'));
type Detail = Project | WorkProject;

// Everything about the owner lives in data/profile.ts.
const { email, photos } = profile;
const resumeUrl = encodeURI(profile.resume.url);
const resumeFileName = profile.resume.fileName;
const hasScreenshot = (project: Project) => project.image.length > 0;
/** Image paths in data/ are served as-is (public/); `thumb` is kept for a future thumbnail set. */
function webImage(source: string, _thumb = false) { return encodeURI(source); }

// Browser chrome colour per chapter: the --chrome-solid tokens in style.css.
const themeColors: Record<string, string> = { init: '#f3efe2', main: '#f6ead8', feature: '#eef8f4', release: '#0d1117' };
type Legend = readonly [color: string, name: string, meaning: string, spot: string];
const chapters = [
  { id: 'init', label: 'ราก', en: 'GIT INIT', branch: '(root)', version: 'v0.1.0', legend: [
    ['#7ee787', 'เมล็ดพันธุ์', 'initial commit จุดที่ทุกอย่างเริ่มต้น', 'seed'],
    ['#3fb950', 'รากเรืองแสง', 'กราฟ commit ใต้ดิน พื้นฐานจากวิศวกรรมอิเล็กทรอนิกส์ IoT และ Arduino', 'roots'],
    ['#c9a27a', 'โต๊ะทำงาน', 'จอที่บรรทัดแรกของโค้ดถูกเขียนขึ้น', 'desk'],
    ['#b8916b', 'บันได commit', 'ทุกขั้นคือ commit หนึ่งครั้ง ทางขึ้นสู่ main', 'trail'],
  ] as Legend[] },
  { id: 'main', label: 'ลำต้น', en: 'MAIN BRANCH', branch: 'main', version: 'v1.0.0', legend: [
    ['#e3b341', `ป้าย tag ${profile.careerTags.length} ป้าย`, `ทุก release ของสายอาชีพ ${profile.careerTags.map(tag => tag.version).join(' · ')}`, 'tags'],
    ['#7ee787', 'HEAD', `ลูกศรชี้ตำแหน่งปัจจุบันที่ ${profile.company}`, 'current'],
    ['#f0883e', `วง merge ${workProjects.length} วง`, `โปรเจกต์จากงานจริง ${workProjects.length} ชิ้น แตกออกจาก main แล้ว merge กลับเข้ามา`, 'merges'],
  ] as Legend[] },
  { id: 'feature', label: 'กิ่ง', en: 'FEATURE BRANCHES', branch: 'feature/*', version: 'v2.0.0', legend: [
    ['#a371f7', 'กิ่งใหญ่ 4 กิ่ง', 'หมวดของโปรเจกต์ทั้ง 4 หมวด เลือกตัวกรองแล้วกิ่งนั้นจะถูกชี้', 'branches'],
    ['#58a6ff', 'ผลไม้เรืองแสง', `โปรเจกต์ ${projects.length} ชิ้นที่ออกผลบนกิ่ง`, 'branches'],
    ['#e6ff9e', 'หิ่งห้อย', 'commit เล็ก ๆ ที่ลอยอยู่รอบต้นไม้', ''],
  ] as Legend[] },
  { id: 'release', label: 'ยอดไม้', en: 'RELEASE', branch: 'release', version: 'v3.0.0', legend: [
    ['#7ee787', 'สัญญาณ release', 'เปิดรับสัญญาณเสมอ ทักมาคุยกันได้เลย', 'contact'],
    ['#a371f7', 'โหนดโคจร 3 ดวง', `สิ่งที่กำลังเรียนรู้ต่อ ${learning.join(' · ')}`, 'learning'],
    ['#e6edf3', 'ดาว', 'repository อีกมากมายที่รอให้สำรวจ', ''],
  ] as Legend[] },
] as const;
type Chapter = typeof chapters[number];
const navLinks = [['init', 'จุดเริ่มต้น'], ['main', 'เส้นทาง'], ['feature', 'ผลงาน'], ['release', 'ติดต่อ']] as const;

// Journey progress at which the commit counter reaches a value, for the ticks on the git-graph rail.
function progressAtCommits(count: number) {
  let low = 0, high = lastChapter;
  for (let step = 0; step < 40; step++) { const middle = (low + high) / 2; if (commitsAt(middle) < count) low = middle; else high = middle; }
  return (low + high) / 2;
}
const routeTicks = milestones.filter(item => item.commits > 1).map(item => progressAtCommits(item.commits) / lastChapter);

const travelNotes = ['', 'git checkout main · ไต่ลำต้นขึ้นไปพร้อมเครื่องมือ', 'git checkout -b feature/* · แตกกิ่งทดลอง', 'git tag release · ขึ้นสู่ยอดไม้'];
const travelGains = [[], ['commit ระหว่างทาง', `${toolCount} เครื่องมือ`, `${skillCategories.length} หมวด`], ['merge มาแล้ว', `${profile.careerTags.length} release`, `${workProjects.length} PR`, `${profile.yearsOfExperience} ปี`], ['ออกผลแล้ว', `${projects.length} โปรเจกต์`, `${filters.length - 1} กิ่ง`]];

function Toolkit() {
  const root = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = root.current;
    if (!element || !('IntersectionObserver' in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <section ref={root} className={`toolkit ${visible ? 'in-view' : ''}`} aria-labelledby="toolkit-title">
    <div className="toolkit-heading"><span className="eyebrow"><Terminal size={13} /> git log --skills</span><h3 id="toolkit-title">เครื่องมือที่ใช้ทำงาน</h3><p>{toolCount} รายการใน {skillCategories.length} หมวด</p></div>
    <div className="toolkit-grid">
      {skillCategories.map((item, index) => <div key={item.name} className="toolkit-group" style={{ '--i': index } as CSSProperties}>
        <div className="group-head"><span className="group-icon" aria-hidden="true">{item.icon}</span><h4>{item.name}</h4><span className="group-count">{item.skills.length}</span></div>
        <ul className="skill-chips">{item.skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
      </div>)}
    </div>
  </section>;
}

function ClimbNote() {
  return <div className="climb-note"><span className="eyebrow"><Terminal size={13} /> git log --skills</span><h3>เครื่องมือที่ใช้ทำงาน</h3><p>เลื่อนลงเพื่อไต่บันได commit ขึ้นลำต้นไปพร้อมกัน ทุกโหนดตามทางจะเปิดการ์ดทีละ 2 หมวด รวม {toolCount} รายการใน {skillCategories.length} หมวด</p></div>;
}

function Climb({ fallback }: { fallback: boolean }) {
  return <div className="travel climb" id="toolkit">
    <div className="climb-head" aria-hidden="true"><ChapterMark to={chapters[1]} /></div>
    {fallback ? <Toolkit /> : <ul className="sr-only">{skillCategories.map(item => <li key={item.name}>{item.name}: {item.skills.join(', ')}</li>)}</ul>}
  </div>;
}

function SceneLegend({ chapter, point }: { chapter: Chapter; point: (id: string | null) => void }) {
  return <div className="scene-legend"><span className="legend-title">// ในฉาก 3D ของบทนี้</span><ul aria-label={`สิ่งที่อยู่ในฉาก${chapter.label}`}>{chapter.legend.map(([color, name, meaning, spot]) => <li key={name} className={spot ? 'has-spot' : undefined} onPointerEnter={spot ? () => point(spot) : undefined} onPointerLeave={spot ? () => point(null) : undefined}><span className="legend-swatch" style={{ background: color }} aria-hidden="true" /><span><strong>{name}</strong> {meaning}</span></li>)}</ul></div>;
}

function ChapterMark({ to }: { to: Chapter }) {
  const index = chapters.indexOf(to);
  const [heading, ...gains] = travelGains[index];
  return <div className="chapter-mark"><span className="chapter-number">0{index + 1}</span><div className="chapter-mark-text"><span className="travel-label"><ArrowUp size={12} /> บทที่ {index + 1} · {to.version}</span><strong>{to.label}<span>{to.en}</span></strong><code className="travel-command">$ {travelNotes[index]}</code><ul className="chapter-gains"><li>{heading}</li>{gains.map(item => <li key={item}>{item}</li>)}</ul></div></div>;
}

function Travel({ to }: { to: Chapter }) {
  return <div className={`travel travel-to-${to.id}`} aria-hidden="true"><ChapterMark to={to} /></div>;
}

function ProjectCover({ project }: { project: Project }) {
  const [portrait, setPortrait] = useState(false);
  const thumb = webImage(project.image, true);
  const count = project.slideImages?.length ?? 0;
  return <div className={`project-cover ${portrait ? 'portrait' : ''}`} aria-hidden="true">
    {portrait && <img className="cover-blur" src={thumb} alt="" aria-hidden="true" />}
    <img src={thumb} alt="" loading="lazy" decoding="async" onLoad={event => setPortrait(event.currentTarget.naturalHeight > event.currentTarget.naturalWidth)} />
    {count > 1 && <span className="cover-count"><Images size={11} /> {count}</span>}
  </div>;
}

function ProjectArt({ project }: { project: Project }) {
  return <div className="project-art" aria-hidden="true">
    <div className="code-dots"><i /><i /><i /><span>{project.id}.ts</span></div>
    <p><em>const</em> project = {'{'}</p>
    <p>&nbsp; name: <b>'{project.title}'</b>,</p>
    <p>&nbsp; stack: [<b>{project.technologies.slice(0, 2).map(item => `'${item}'`).join(', ')}</b>],</p>
    <p>&nbsp; shipped: <em>true</em></p>
    <p>{'}'};</p>
  </div>;
}

function Gallery({ project }: { project: Project }) {
  const images = project.slideImages?.length ? project.slideImages : [project.image];
  const [index, setIndex] = useState(0);
  const [portraitByImage, setPortraitByImage] = useState<Record<string, boolean>>({});
  const current = images[index];
  const portrait = portraitByImage[current] ?? (project.type === 'MOBILE APP');
  const go = (delta: number) => setIndex((index + delta + images.length) % images.length);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchEnd = (x: number, y: number) => {
    const start = touch.current;
    touch.current = null;
    if (!start || images.length < 2) return;
    const dx = x - start.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(y - start.y) * 1.5) go(dx < 0 ? 1 : -1);
  };
  return <figure className={`dialog-gallery ${portrait ? 'portrait' : ''}`} onKeyDown={event => { if (event.key === 'ArrowLeft') go(-1); if (event.key === 'ArrowRight') go(1); }}>
    <div className="gallery-stage" onTouchStart={event => { touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }; }} onTouchEnd={event => onTouchEnd(event.changedTouches[0].clientX, event.changedTouches[0].clientY)}>
      {portrait && <img className="stage-blur" src={webImage(current, true)} alt="" aria-hidden="true" />}
      <img key={current} src={webImage(current)} alt={`${project.title} — ภาพหน้าจอที่ ${index + 1} จาก ${images.length}`} decoding="async" onLoad={event => { const isPortrait = event.currentTarget.naturalHeight > event.currentTarget.naturalWidth; setPortraitByImage(map => map[current] === isPortrait ? map : { ...map, [current]: isPortrait }); }} />
      {images.length > 1 && <>
        <button type="button" className="gallery-nav prev" aria-label="ภาพก่อนหน้า" onClick={() => go(-1)}><ChevronLeft size={20} /></button>
        <button type="button" className="gallery-nav next" aria-label="ภาพถัดไป" onClick={() => go(1)}><ChevronRight size={20} /></button>
        <span className="gallery-count" aria-live="polite">{index + 1} / {images.length}</span>
      </>}
    </div>
    {images.length > 1 && <div className="gallery-thumbs" aria-label="เลือกภาพหน้าจอ">{images.map((image, i) => <button type="button" key={image} className={i === index ? 'selected' : ''} aria-label={`ภาพที่ ${i + 1}`} aria-pressed={i === index} onClick={() => setIndex(i)}><img src={webImage(image, true)} alt="" loading="lazy" decoding="async" /></button>)}</div>}
  </figure>;
}

function ProjectDialog({ detail, close }: { detail: Detail | null; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!detail) return;
    const previous = document.activeElement as HTMLElement | null;
    const oldOverflow = document.body.style.overflow;
    dialog.current?.showModal();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = oldOverflow; previous?.focus(); };
  }, [detail]);
  if (!detail) return null;
  const personal = 'id' in detail;
  const repositories = personal ? [
    ['Source code', detail.githubUrl], ['Frontend', detail.githubUrlFrontend],
    ['Backend', detail.githubUrlBackend], ['Data pipeline', detail.githubUrlNodePullData],
  ].filter(([, url]) => url) : [];
  return <dialog ref={dialog} className="project-dialog" aria-labelledby="dialog-title" onCancel={close} onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div className="dialog-inner">
      <div className="dialog-tabbar"><span className="dialog-tab"><GitCommitHorizontal size={14} /> {personal ? `${detail.id}.md` : 'pull-request.md'}</span><button className="dialog-close icon-button" onClick={close} aria-label="ปิดรายละเอียด"><X /></button></div>
      <span className="eyebrow">{personal ? `${branchNames[filters.indexOf(category(detail)) - 1] ?? 'feature'} · ${detail.type}` : `${detail.kind.toUpperCase()} · ${workExperience.company}`}</span>
      <h2 id="dialog-title">{detail.title}</h2>
      <span className="role-label">{detail.role}{!personal && ` · ${workExperience.period}`}</span>
      {personal && hasScreenshot(detail) && <Gallery key={detail.id} project={detail} />}
      {!personal && <div className="work-summary-box"><span>โปรเจกต์นี้คืออะไร</span><p>{detail.summary}</p></div>}
      <p className="detail-description">{detail.description}</p>
      {!personal && <><h3>สิ่งที่รับผิดชอบ</h3><ul className="feature-list">{detail.features.map(feature => <li key={feature}>{feature}</li>)}</ul></>}
      <h3>Tools & technologies</h3>
      <div className="tags">{detail.technologies.map(tech => <span key={tech}>{tech}</span>)}</div>
      {detail.demoUrl || repositories.length > 0
        ? <div className="dialog-links">{detail.demoUrl && <a className="button primary" href={detail.demoUrl} target="_blank" rel="noreferrer">เปิดเว็บไซต์ <ExternalLink size={15} /></a>}{repositories.map(([label, url]) => <a key={label} className="button secondary" href={url} target="_blank" rel="noreferrer"><Github size={15} />{label}</a>)}</div>
        : !personal && <p className="private-note">// private repository · งานของบริษัทและลูกค้า จึงไม่มีลิงก์เดโมหรือซอร์สโค้ดสาธารณะ</p>}
    </div>
  </dialog>;
}

export default function App() {
  const [active, setActive] = useState<string>(chapterIds[0]);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [menuOpen, setMenuOpen] = useState(false);
  const [filter, setFilter] = useState(filters[0]);
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [allWork, setAllWork] = useState(false);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [pointed, setPointed] = useState<string | null>(null);
  const [pulse, setPulse] = useState({ id: '', count: 0 });
  const ping = useCallback((id: string) => setPulse(previous => ({ id, count: previous.count + 1 })), []);
  const spot = pointed ?? (filter === filters[0] ? null : `branch-${filters.indexOf(filter) - 1}`);
  const point = (id: string) => ({ onPointerEnter: () => setPointed(id), onPointerLeave: () => setPointed(null) });
  const onFallback = useCallback(() => setFallback(true), []);
  const copyTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const version = useRef<HTMLSpanElement>(null);
  const commitCounter = useRef<HTMLSpanElement>(null);
  const caption = useRef<HTMLSpanElement>(null);
  const route = useRef<HTMLSpanElement>(null);
  const milestone = useRef(0);
  const currentChapter = chapters.find(chapter => chapter.id === active)!;
  const filtered = projects.filter(project => (filter === filters[0] || category(project) === filter) && `${project.title} ${project.description} ${project.technologies.join(' ')}`.toLowerCase().includes(query.toLowerCase()));

  // Scrolling never re-renders the app: the version, commit counter, caption and rail are written straight to the DOM.
  const onChapter = useCallback((index: number) => setActive(chapterIds[index]), []);
  const onProgress = useCallback((progress: number) => {
    const count = commitsAt(progress);
    if (version.current) version.current.textContent = formatVersion(versionAt(progress));
    if (commitCounter.current) commitCounter.current.textContent = formatCommits(count);
    route.current?.style.setProperty('--route', (clamp(progress, 0, lastChapter) / lastChapter).toFixed(4));
    let index = 0;
    while (index < milestones.length - 1 && milestones[index + 1].commits <= count) index++;
    if (index !== milestone.current && caption.current) {
      milestone.current = index;
      caption.current.textContent = milestones[index].text;
    }
  }, []);

  useEffect(() => () => clearTimeout(copyTimeout.current), []);
  useEffect(() => { document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColors[active] ?? themeColors.init); }, [active]);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPaused(preference.matches);
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      ping('contact');
      clearTimeout(copyTimeout.current);
      copyTimeout.current = setTimeout(() => setCopied(false), 2500);
    } catch { window.location.href = `mailto:${email}`; }
  }
  function chooseFilter(value: string) { setFilter(value); setExpanded(false); }

  return <div className={`app ${paused ? 'motion-paused' : ''}`} data-chapter={active}>
    <a className="skip-link" href="#content">ข้ามไปเนื้อหา</a>
    <div className="journey-backdrop" aria-hidden="true">
      <div className="atmo atmo-init"><i className="grid" /><i className="sun" /></div>
      <div className="atmo atmo-main"><i className="haze" /><i className="diff" /></div>
      <div className="atmo atmo-feature"><i className="cloud c1" /><i className="cloud c2" /><i className="cloud c3" /></div>
      <div className="atmo atmo-release"><i className="twinkle" /><i className="twinkle late" /><i className="aurora" /></div>
    </div>
    {!fallback && <Suspense fallback={<div className="journey-stage scene-loading" aria-hidden="true">$ git clone tree.git …</div>}><Journey paused={paused} spot={spot} pulse={pulse} onChapter={onChapter} onProgress={onProgress} onFallback={onFallback} /></Suspense>}
    {fallback && <div className="world-fallback" aria-hidden="true" />}
    <div className="journey-veil" aria-hidden="true">
      <i className="veil-merge"><svg viewBox="0 0 200 400" preserveAspectRatio="none"><path d="M100 0V400" /><path d="M30 0C30 160 100 170 100 260" /><path d="M170 40C170 180 100 200 100 300" /><circle cx="100" cy="260" r="7" /><circle cx="100" cy="300" r="7" /></svg><span>git merge --no-ff</span></i>
      <i className="veil-branch"><svg viewBox="0 0 200 400" preserveAspectRatio="none"><path d="M100 400V0" /><path d="M100 300C100 200 20 220 20 0" /><path d="M100 260C100 160 180 180 180 0" /><path d="M100 220C100 140 60 120 60 0" /><path d="M100 200C100 120 140 100 140 0" /><circle cx="100" cy="300" r="7" /><circle cx="100" cy="260" r="7" /></svg><span>git checkout -b feature/*</span></i>
      <i className="veil-tag"><span className="tag-badge"><Tag size={22} /> v3.0.0 · release</span></i>
    </div>

    <header className="site-header">
      <a className="brand" href="#init" aria-label={`${profile.handle}.git กลับจุดเริ่มต้น`}><span className="brand-icon"><GitBranch size={19} strokeWidth={1.9} /></span>{profile.handle}<span className="brand-period">.git</span></a>
      <nav className={menuOpen ? 'main-nav open' : 'main-nav'} aria-label="เมนูหลัก">{navLinks.map(([id, label], index) => <a key={id} href={`#${id}`} className={active === id ? 'active' : undefined} aria-current={active === id ? 'location' : undefined} onClick={() => setMenuOpen(false)}><code>{String(index + 1).padStart(2, '0')}_{id}</code>{label}{id === 'feature' && <span className="nav-count">{projects.length}</span>}</a>)}</nav>
      <a className="header-contact" href={`mailto:${email}`}>git push <ArrowUpRight size={16} /></a>
      <button className="menu-toggle icon-button" aria-label={menuOpen ? 'ปิดเมนู' : 'เปิดเมนู'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
    </header>

    <aside className="chapter-rail" aria-label="เลือกบทของเรื่อง">
      <span className="rail-track" ref={route} aria-hidden="true"><svg className="rail-branches" viewBox="0 0 24 100" preserveAspectRatio="none"><path d="M12 38C12 46 21 47 21 55S12 64 12 70" /><path d="M12 60C12 64 3 65 3 70S12 76 12 80" /></svg>{routeTicks.map(position => <i key={position} style={{ top: `${(position * 100).toFixed(2)}%` }} />)}</span>
      {chapters.map((chapter, index) => <a key={chapter.id} href={`#${chapter.id}`} className={active === chapter.id ? 'active' : ''} aria-label={`บท ${index + 1} ${chapter.label}`} aria-current={active === chapter.id ? 'location' : undefined}><span className="rail-label"><code>{chapter.branch}</code> {chapter.label}</span><span className="rail-dot" /></a>)}
    </aside>

    <main id="content">
      <section id="init" className="init-section chapter">
        <div className="hero-stage">
          <div className="hero-topline"><span className="eyebrow"><Terminal size={13} /> $ git init developer-journey</span><span className="opportunity-pill"><span className="status-dot" /> พร้อมเปิดรับโอกาสร่วมงานใหม่</span></div>
          <div className="hero-layout">
            <div className="hero-copy">
              <p className="chapter-kicker">01 / ราก · initial commit</p>
              <h1>ทุกโปรเจกต์เริ่มจาก<br /><span>commit แรก</span></h1>
              <p className="intro-name">สวัสดีครับ ผม <strong>{profile.nameTh}</strong> — {profile.role}</p>
              <p className="hero-description">{profile.heroIntro}</p>
              <div className="hero-actions"><a className="button primary" href="#main"><GitBranch size={16} /> git checkout main <ArrowDown size={16} /></a><a className="resume-link" href={resumeUrl} download={resumeFileName}>ดาวน์โหลดเรซูเม่ <Download size={15} /></a></div>
            </div>
            <figure className="hero-portrait">
              <span className="portrait-glow" aria-hidden="true" />
              <img src={photos.portrait.src} alt={photos.portrait.alt} width={photos.portrait.width} height={photos.portrait.height} fetchPriority="high" decoding="async" />
              <figcaption className="portrait-badge"><strong>{profile.nameTh}</strong><span>{profile.role} · {profile.company}</span></figcaption>
              <span className="portrait-tag" aria-hidden="true"><GitCommitHorizontal size={13} /> {profile.stackTagline}</span>
            </figure>
          </div>
        </div>
        <div className="landscape-window" aria-hidden="true"><code className="landscape-note">// ทุกต้นไม้เริ่มจากเมล็ดเดียว</code></div>
        <div className="hero-bottom">
          <p className="journey-intro"><code>root</code> <span>→</span> <code>main</code> <span>→</span> <code>feature/*</code> <span>→</span> <code>release</code></p>
          <p className="journey-summary">เลื่อนลงเพื่อไต่ต้นไม้ commit ผ่านประสบการณ์ทำงาน ผลงานที่แตกกิ่งทดลอง และ release ถัดไป</p>
          <div className="hero-facts"><div className="hero-stat"><strong>{profile.yearsOfExperience}</strong><span>ปีของประสบการณ์<br />พัฒนาซอฟต์แวร์</span></div><div className="hero-stat"><strong>{projects.length}</strong><span>โปรเจกต์ส่วนตัว<br />ที่ได้ลงมือสร้าง</span></div><div className="hero-social"><a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={18} /> GitHub</a><a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={18} /> LinkedIn</a></div></div>
          <SceneLegend chapter={chapters[0]} point={setPointed} />
        </div>
        <ClimbNote />
      </section>

      <Climb fallback={fallback} />

      <section id="main" className="main-section chapter section-padding">
        <div className="chapter-intro"><div className="chapter-heading"><span className="eyebrow"><GitBranch size={13} /> 02 / ลำต้น · main</span><span className="altitude">git log --first-parent</span></div><h2>เติบโตบน main<br /><span className="chapter-subtitle">ทีละ commit ทีละ release</span></h2><p className="section-description">ลำต้นคือเส้น main ของสายอาชีพ ทุกงานคือ release ที่ติด tag ไว้ และโปรเจกต์จากงานจริงคือ pull request ที่แตกออกไปแล้ว merge กลับเข้ามาให้ลำต้นแข็งแรงขึ้น</p></div>
        <div className="chapter-content">
          <div className="story-layout">
            <div className="timeline">{careerTags.map((tag, index) => <article key={tag.version} {...point(tag.head ? 'current' : `tag-${index}`)}><span className="timeline-year"><span className="tag-chip" style={{ '--tag': tag.color } as CSSProperties}><Tag size={11} /> {tag.version}</span>{tag.year}{tag.head && <span className="current-pill">HEAD</span>}</span><h3>{tag.title}</h3><p>{tag.place}</p><p className="muted">{tag.note}</p></article>)}</div>
            <div className="main-visual"><figure className="story-photo"><img src={photos.presenting.src} alt={photos.presenting.alt} width={photos.presenting.width} height={photos.presenting.height} loading="lazy" decoding="async" /><figcaption><span>ON THE JOB</span>{profile.onTheJob}</figcaption></figure><div className="field-note"><span>// commit message ที่ยึดถือ</span><p>“{profile.motto.line1}<br />{profile.motto.line2}”</p><small>{profile.motto.note}</small></div></div>
          </div>
          <div className="work-panel">
            <div className="work-heading"><div><span className="eyebrow"><GitMerge size={13} /> merged pull requests</span><h3>สิ่งที่ผมได้มีส่วนพัฒนา</h3><p className="work-employer"><strong>{workExperience.role}</strong> · {workExperience.company} · {workExperience.period}</p></div><span>{workProjects.length.toString().padStart(2, '0')} PR</span></div>
            <div className="work-list">{(allWork ? workProjects : workProjects.slice(0, 4)).map((project, index) => <button className="work-row" key={project.title} {...point(`work-${index}`)} onFocus={() => setPointed(`work-${index}`)} onBlur={() => setPointed(null)} onClick={() => setDetail(project)}><span className="work-index">#{String(index + 1).padStart(2, '0')}</span><div><h4>{project.title}<span className={`work-kind kind-${project.kind.toLowerCase()}`}>{project.kind}</span><span className="merged-chip"><GitMerge size={11} /> merged</span></h4><span>{project.role}</span><p className="work-summary">{project.summary}</p></div><span className="work-tech">{project.technologies.slice(0, 3).join(' / ')}</span><ArrowUpRight size={21} /></button>)}</div>
            <button className="text-button all-work" onClick={() => setAllWork(!allWork)}>{allWork ? 'แสดงน้อยลง' : `ดู PR ทั้งหมด ${workProjects.length} รายการ`} <ChevronDown size={16} className={allWork ? 'rotate' : ''} /></button>
          </div>
          <SceneLegend chapter={chapters[1]} point={setPointed} />
        </div>
      </section>

      <Travel to={chapters[2]} />

      <section id="feature" className="feature-section chapter section-padding">
        <div className="chapter-intro"><div className="chapter-heading"><span className="eyebrow"><GitPullRequestArrow size={13} /> 03 / กิ่ง · feature/*</span><span className="altitude">git branch --list 'feature/*'</span></div><h2>แตกกิ่งทดลอง<br /><span className="chapter-subtitle">ให้ไอเดียได้ออกผล</span></h2><p className="section-description">เมื่อลำต้นแข็งแรง ผมก็อยากลองไปให้ไกลขึ้น แต่ละกิ่งคือหมวดของโปรเจกต์ที่ผมทดลองสร้าง ตั้งแต่เว็บและแอป ไปจนถึง AI ผลไม้เรืองแสงทุกลูกคือผลงานที่เปิดใช้งานได้จริง</p></div>
        <div className="chapter-content">
          <div className="project-panel">
            <div className="project-controls"><div className="project-filters" aria-label="หมวดหมู่โปรเจกต์">{filters.map((item, index) => <button key={item} className={filter === item ? 'selected' : ''} style={index ? { '--branch': branchColors[index - 1] } as CSSProperties : undefined} aria-label={item === filters[0] ? `${item} ${projects.length}` : item} aria-pressed={filter === item} onClick={() => chooseFilter(item)}>{index > 0 && <GitBranch size={13} />}{item}<span>{filterCounts[item]}</span></button>)}</div><label className="search-field"><Search size={16} /><input aria-label="ค้นหาโปรเจกต์" placeholder="git grep …" value={query} onChange={event => { setQuery(event.target.value); setExpanded(false); }} /></label></div>
            <div className="result-count" aria-live="polite">พบ {filtered.length} โปรเจกต์ · เลือกเพื่ออ่านรายละเอียด</div>
            <div className="project-grid">{(expanded ? filtered : filtered.slice(0, 6)).map(project => {
              const branch = filters.indexOf(category(project)) - 1;
              return <button className="project-card" key={project.id} style={{ '--branch': branchColors[branch] } as CSSProperties} {...point(`branch-${branch}`)} onClick={() => setDetail(project)}>{hasScreenshot(project) ? <ProjectCover project={project} /> : <ProjectArt project={project} />}<div className="project-card-body"><div className="project-meta"><span><GitBranch size={11} /> {branchNames[branch]}</span><span>{project.index.padStart(2, '0')} /</span></div><h3>{project.title.replace(/^[^A-Za-z]+/, '')}<ArrowUpRight size={20} /></h3><p>{project.description}</p><div className="tags">{project.technologies.slice(0, 3).map(tech => <span key={tech}>{tech}</span>)}{project.technologies.length > 3 && <span>+{project.technologies.length - 3}</span>}</div></div></button>;
            })}</div>
            {filtered.length === 0 && <div className="empty-state"><Search size={28} /><h3>ยังไม่พบโปรเจกต์ที่ค้นหา</h3><p>ลองชื่อเทคโนโลยี เช่น React, Next.js หรือ AI</p><button className="button secondary" onClick={() => { setQuery(''); chooseFilter(filters[0]); }}>ล้างการค้นหา</button></div>}
            {filtered.length > 6 && <div className="load-more"><button className="button secondary" onClick={() => { if (!expanded) ping('fruits'); setExpanded(!expanded); }}>{expanded ? 'แสดงน้อยลง' : `ดูทั้งหมด ${filtered.length} โปรเจกต์`} {expanded ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}</button><span>แสดง {expanded ? filtered.length : 6} จาก {filtered.length} โปรเจกต์</span></div>}
          </div>
          <SceneLegend chapter={chapters[2]} point={setPointed} />
        </div>
      </section>

      <Travel to={chapters[3]} />

      <section id="release" className="release-section chapter section-padding">
        <div className="chapter-intro"><div className="chapter-heading"><span className="eyebrow"><Tag size={13} /> 04 / ยอดไม้ · release</span><span className="altitude">git tag -a next</span></div><div className="availability"><span className="status-dot" /> พร้อมร่วมงานในโปรเจกต์ถัดไป</div><h2>มา release เวอร์ชันถัดไป<br /><span className="chapter-subtitle">ไปด้วยกันครับ</span></h2></div>
        <div className="chapter-content">
          <div className="release-layout">
            <div className="release-copy">
              <p>{profile.contactIntro}</p>
              <pre className="terminal" aria-label="คำสั่งชวนคุย"><code><span className="prompt">$</span> git remote add <b>your-team</b> {email}{'\n'}<span className="prompt">$</span> git push your-team <b>next-project</b>{'\n'}<span className="ok">✓ ready to collaborate</span></code></pre>
              <a className="button lime" href={`mailto:${email}`} onClick={() => ping('contact')}>เริ่มต้นบทสนทนา <ArrowUpRight size={17} /></a>
              <div className="email-row"><a href={`mailto:${email}`}><Mail size={13} /> {email}</a><button className="icon-button" aria-label={copied ? 'คัดลอกอีเมลแล้ว' : 'คัดลอกอีเมล'} onClick={copyEmail}>{copied ? <Check size={16} /> : <Copy size={16} />}</button><span className="copy-feedback" role="status">{copied ? 'คัดลอกแล้ว' : ''}</span></div>
            </div>
            <figure className="release-portrait"><span className="planet-ring" aria-hidden="true" /><img src={photos.outdoor.src} alt={photos.outdoor.alt} width={photos.outdoor.width} height={photos.outdoor.height} loading="lazy" decoding="async" /><figcaption><strong>พร้อม release บทถัดไป</strong><span>Frontend · Backend · Full Stack</span></figcaption></figure>
          </div>
          <SceneLegend chapter={chapters[3]} point={setPointed} />
          <div className="skills-footer"><span>// กำลังเรียนรู้ต่อ</span>{learning.map((item, index) => <span key={item} {...point(`learn-${index}`)}>{item}</span>)}</div>
          <footer><a className="brand" href="#init"><span className="brand-icon"><GitBranch size={17} /></span>{profile.handle}<span className="brand-period">.git</span></a><p>© {new Date().getFullYear()} {profile.nameEn}<br /><span>Committed with code & curiosity.</span></p><div className="footer-social"><a href={profile.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13} /></a><a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={13} /></a><a href={resumeUrl} download={resumeFileName}>Resume <Download size={13} /></a></div><a className="back-top" href="#init" aria-label="กลับด้านบน"><ArrowUp size={18} /></a></footer>
        </div>
      </section>
    </main>

    <div className={fallback ? 'journey-status' : 'journey-status with-caption'}>
      <span className="status-branch"><GitBranch size={12} /> {currentChapter.branch}</span>
      <span className="journey-chapter-label">{currentChapter.label}{!fallback && <span className="journey-caption"> · <span ref={caption}>{milestones[0].text}</span></span>}</span>
      <span className="status-separator" />
      <span className="status-version"><span ref={version}>{chapters[0].version}</span></span>
      <span className="status-commits"><GitCommitHorizontal size={12} /><span ref={commitCounter}>1</span></span>
      <button className="motion-toggle" aria-label={paused ? 'เปิดภาพเคลื่อนไหว' : 'หยุดภาพเคลื่อนไหว'} aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? <Play size={11} /> : <Pause size={11} />}</button>
    </div>
    <ProjectDialog detail={detail} close={() => setDetail(null)} />
  </div>;
}
