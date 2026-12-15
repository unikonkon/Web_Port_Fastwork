#!/usr/bin/env python3
"""Generate the sample assets used while the site carries placeholder content:
public/samples/photos/*.svg   three flat illustrations (portrait, presenting, outdoor)
public/samples/screens/*.svg  mock screenshots for the sample projects in data/personalProjects.ts
public/samples/resume-sample.pdf  a one-page sample resume

No dependencies; output is deterministic. Run: python3 scripts/make-samples.py
"""
from pathlib import Path
import math

ROOT = Path(__file__).resolve().parent.parent / 'public' / 'samples'
FONT = "font-family='DM Sans, Helvetica, Arial, sans-serif'"
MONO = "font-family='JetBrains Mono, Menlo, monospace'"


def write(path: Path, text: str):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding='utf-8')


def rnd(seed: float) -> float:
    value = math.sin(seed * 127.1 + 311.7) * 43758.5453
    return value - math.floor(value)


# ───────────────────────── Photos (flat illustrations) ─────────────────────────

def portrait() -> str:
    return f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1054 1200' width='1054' height='1200'>
<defs><linearGradient id='bg' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#e8f3df'/><stop offset='1' stop-color='#cfe5c4'/></linearGradient></defs>
<rect width='1054' height='1200' fill='url(#bg)'/>
<circle cx='527' cy='520' r='360' fill='#bfdcb0'/>
<g fill='none' stroke='#9cc78c' stroke-width='6' opacity='.7'><path d='M120 220v160c0 40 60 40 60 80v120'/><circle cx='120' cy='220' r='14' fill='#9cc78c'/><circle cx='180' cy='580' r='14' fill='#9cc78c'/><path d='M930 160v260'/><circle cx='930' cy='160' r='14' fill='#9cc78c'/><circle cx='930' cy='420' r='14' fill='#9cc78c'/></g>
<path d='M187 1200c20-230 150-340 340-340s320 110 340 340z' fill='#3b6fa8'/>
<path d='M420 880c30 60 184 60 214 0' fill='none' stroke='#2f5b8c' stroke-width='18' stroke-linecap='round'/>
<rect x='467' y='760' width='120' height='130' rx='40' fill='#e8b98f'/>
<ellipse cx='527' cy='600' rx='190' ry='215' fill='#efc39a'/>
<path d='M337 600c-20-190 90-290 220-290 150 0 220 110 190 250-40-90-120-120-220-110-80 8-150 50-190 150z' fill='#2b2420'/>
<g fill='#fff' fill-opacity='.25' stroke='#15181d' stroke-width='14'><rect x='392' y='585' width='120' height='92' rx='26'/><rect x='542' y='585' width='120' height='92' rx='26'/></g>
<path d='M512 620h30' stroke='#15181d' stroke-width='12'/>
<circle cx='452' cy='632' r='12' fill='#2b2420'/><circle cx='602' cy='632' r='12' fill='#2b2420'/>
<path d='M470 720q57 40 114 0' fill='none' stroke='#a0643c' stroke-width='12' stroke-linecap='round'/>
<g transform='translate(300 960) rotate(-4)'><rect width='460' height='300' rx='22' fill='#22272e'/><rect x='20' y='20' width='420' height='250' rx='10' fill='#0d1117'/>
<g {MONO} font-size='26'><text x='44' y='74' fill='#ff7b72'>const</text><text x='136' y='74' fill='#e6edf3'>dev = {{</text><text x='70' y='116' fill='#79c0ff'>role:</text><text x='160' y='116' fill='#a5d6ff'>'full-stack'</text><text x='70' y='158' fill='#79c0ff'>coffee:</text><text x='190' y='158' fill='#7ee787'>true</text><text x='44' y='200' fill='#e6edf3'>}};</text></g></g>
<text x='527' y='120' text-anchor='middle' {MONO} font-size='30' fill='#5f7d3b'>// sample photo</text>
</svg>"""


def presenting() -> str:
    bars = ''.join(f"<rect x='{560 + i * 70}' y='{430 - h}' width='44' height='{h}' rx='6' fill='{c}'/>" for i, (h, c) in enumerate([(90, '#58a6ff'), (150, '#58a6ff'), (120, '#58a6ff'), (210, '#7ee787'), (180, '#58a6ff'), (250, '#7ee787')]))
    heads = ''.join(f"<circle cx='{120 + i * 190}' cy='{1110 + (i % 2) * 20}' r='70' fill='#3a3f4b'/><rect x='{40 + i * 190}' y='{1150 + (i % 2) * 20}' width='160' height='120' rx='60' fill='#3a3f4b'/>" for i in range(9))
    return f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 1200' width='1600' height='1200'>
<rect width='1600' height='1200' fill='#f3e6d4'/><rect y='820' width='1600' height='380' fill='#d9c3a5'/>
<rect x='460' y='140' width='900' height='520' rx='20' fill='#0d1117'/><rect x='480' y='160' width='860' height='480' rx='12' fill='#161b22'/>
<text x='520' y='230' {FONT} font-size='40' font-weight='600' fill='#e6edf3'>System architecture</text>
<text x='520' y='274' {MONO} font-size='24' fill='#8b949e'>api · queue · database</text>
{bars}
<path d='M1000 560l80-60 70 30 90-110' fill='none' stroke='#f0883e' stroke-width='10' stroke-linecap='round' stroke-linejoin='round'/>
<rect x='1040' y='240' width='260' height='60' rx='12' fill='#238636'/><text x='1170' y='280' text-anchor='middle' {MONO} font-size='26' fill='#fff'>merged ✓</text>
<g transform='translate(170 380)'><circle cx='110' cy='110' r='90' fill='#efc39a'/><path d='M20 110c-6-90 50-130 100-130 70 0 100 50 88 110-30-40-70-60-110-50-40 10-62 40-78 70z' fill='#2b2420'/>
<rect x='60' y='95' width='50' height='38' rx='12' fill='none' stroke='#15181d' stroke-width='8'/><rect x='118' y='95' width='50' height='38' rx='12' fill='none' stroke='#15181d' stroke-width='8'/>
<path d='M0 520c0-210 60-320 110-320s110 110 110 320z' fill='#30363d'/><path d='M180 300l120-60' stroke='#efc39a' stroke-width='34' stroke-linecap='round'/><rect x='292' y='200' width='26' height='70' rx='12' fill='#15181d' transform='rotate(30 305 235)'/></g>
{heads}
<text x='1340' y='110' text-anchor='end' {MONO} font-size='28' fill='#b2591c'>// sample photo</text>
</svg>"""


def outdoor() -> str:
    return f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 936 1100' width='936' height='1100'>
<defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#7cc4f0'/><stop offset='1' stop-color='#d8f0ff'/></linearGradient></defs>
<rect width='936' height='1100' fill='url(#sky)'/><circle cx='740' cy='180' r='80' fill='#fff3c4'/>
<path d='M0 640l180-200 140 120 160-220 200 260 120-110 136 150v560H0z' fill='#7fa38a'/>
<path d='M0 760l220-130 200 90 220-150 296 200v330H0z' fill='#5c8a6a'/>
<path d='M168 1100c10-250 120-360 300-360s290 110 300 360z' fill='#f2c230'/>
<path d='M290 790v310M646 790v310' stroke='#3a3f4b' stroke-width='44'/>
<rect x='413' y='640' width='110' height='120' rx='36' fill='#d9a77d'/>
<ellipse cx='468' cy='520' rx='160' ry='175' fill='#e3b088'/>
<path d='M268 430c30-120 120-160 200-160s170 40 200 160z' fill='#cfe3f2'/><rect x='238' y='420' width='460' height='40' rx='20' fill='#b6d2e8'/>
<circle cx='410' cy='540' r='12' fill='#2b2420'/><circle cx='526' cy='540' r='12' fill='#2b2420'/>
<path d='M420 610q48 34 96 0' fill='none' stroke='#9a5a35' stroke-width='11' stroke-linecap='round'/>
<text x='468' y='90' text-anchor='middle' {MONO} font-size='28' fill='#1d5c7a'>// sample photo</text>
</svg>"""


# ───────────────────────── Mock screens ─────────────────────────

def frame(project_id: str, accent: str, body: str, dark: bool = True, width: int = 1600, height: int = 1000) -> str:
    bg, panel, text = ('#0d1117', '#161b22', '#e6edf3') if dark else ('#f6f8fa', '#ffffff', '#1f2328')
    return f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {width} {height}' width='{width}' height='{height}'>
<rect width='{width}' height='{height}' fill='{bg}'/>
<rect width='{width}' height='64' fill='{panel}'/><circle cx='36' cy='32' r='9' fill='#ff5f57'/><circle cx='64' cy='32' r='9' fill='#febc2e'/><circle cx='92' cy='32' r='9' fill='#28c840'/>
<rect x='420' y='16' width='760' height='32' rx='16' fill='{bg}'/><text x='800' y='39' text-anchor='middle' {MONO} font-size='18' fill='#8b949e'>example.com/{project_id}</text>
<g fill='{text}'>{body}</g>
<rect x='{width - 210}' y='{height - 54}' width='190' height='34' rx='17' fill='{accent}' opacity='.9'/><text x='{width - 115}' y='{height - 31}' text-anchor='middle' {MONO} font-size='16' fill='#fff'>sample screen</text>
</svg>"""


def lines(x: int, y: int, count: int, width: int, color: str, seed: float, gap: int = 34) -> str:
    return ''.join(f"<rect x='{x}' y='{y + i * gap}' width='{int(width * (0.45 + rnd(seed + i) * 0.55))}' height='14' rx='7' fill='{color}'/>" for i in range(count))


def chat(pid, title, accent, slide):
    bubbles = ''
    y = 200
    for i in range(5):
        mine = i % 2 == 0
        w = 380 + int(rnd(slide * 9 + i) * 380)
        h = 70 + (0 if mine else 60)
        x = 1460 - w if mine else 420
        bubbles += f"<rect x='{x}' y='{y}' width='{w}' height='{h}' rx='22' fill='{accent if mine else '#21262d'}'/>" + lines(x + 28, y + 26, 1 if mine else 3, w - 60, '#ffffff' if mine else '#8b949e', i + slide, 30)
        y += h + 30
    side = ''.join(f"<rect x='40' y='{200 + i * 70}' width='300' height='50' rx='12' fill='{'#21262d' if i else accent}' opacity='{1 if i else .35}'/>" for i in range(8))
    return frame(pid, accent, f"<text x='40' y='140' {FONT} font-size='40' font-weight='600'>{title}</text>{side}{bubbles}<rect x='420' y='880' width='1040' height='64' rx='32' fill='#21262d'/><text x='460' y='921' {FONT} font-size='22' fill='#8b949e'>Ask anything…</text>")


def kanban(pid, title, accent, slide):
    cols = ''
    for c, name in enumerate(['Todo', 'In progress', 'Review', 'Done']):
        x = 60 + c * 380
        cols += f"<rect x='{x}' y='180' width='350' height='760' rx='18' fill='#eaeef2'/><text x='{x + 24}' y='226' {FONT} font-size='24' font-weight='600'>{name}</text>"
        for k in range(2 + int(rnd(c + slide) * 3)):
            cols += f"<rect x='{x + 18}' y='{256 + k * 150}' width='314' height='128' rx='14' fill='#fff' stroke='#d0d7de'/><rect x='{x + 38}' y='{276 + k * 150}' width='70' height='18' rx='9' fill='{accent}'/>" + lines(x + 38, 310 + k * 150, 2, 260, '#8c959f', c * 7 + k)
    return frame(pid, accent, f"<text x='60' y='140' {FONT} font-size='40' font-weight='600'>{title}</text>{cols}", dark=False)


def chart(pid, title, accent, slide):
    points = ' '.join(f"{100 + i * 28},{620 - int(160 * math.sin(i / 6 + slide) + rnd(i + slide) * 120)}" for i in range(38))
    candles = ''.join(f"<rect x='{110 + i * 56}' y='{700 + int(rnd(i) * 60)}' width='24' height='{40 + int(rnd(i + 3) * 110)}' fill='{'#3fb950' if rnd(i + 7) > .45 else '#f85149'}'/>" for i in range(19))
    cards = ''.join(f"<rect x='{1200}' y='{180 + i * 150}' width='340' height='130' rx='16' fill='#161b22'/><text x='1230' y='{234 + i * 150}' {MONO} font-size='26'>{['BTC', 'ETH', 'SOL', 'ADA', 'DOT'][i]}</text><text x='1230' y='{276 + i * 150}' {MONO} font-size='22' fill='{'#3fb950' if i % 2 == 0 else '#f85149'}'>{'+' if i % 2 == 0 else '-'}{(1.2 + i * 0.7):.1f}%</text>" for i in range(5))
    return frame(pid, accent, f"<text x='100' y='140' {FONT} font-size='40' font-weight='600'>{title}</text><rect x='80' y='180' width='1080' height='760' rx='18' fill='#161b22'/><polyline points='{points}' fill='none' stroke='{accent}' stroke-width='6'/>{candles}{cards}")


def docs(pid, title, accent, slide):
    rows = ''.join(f"<rect x='420' y='{200 + i * 120}' width='1120' height='96' rx='14' fill='#161b22'/><rect x='446' y='{228 + i * 120}' width='92' height='40' rx='8' fill='{['#3fb950', '#58a6ff', '#f0883e', '#f85149', '#a371f7', '#3fb950'][i]}'/><text x='492' y='{256 + i * 120}' text-anchor='middle' {MONO} font-size='20' fill='#0d1117'>{['GET', 'POST', 'PUT', 'DEL', 'GET', 'GET'][i]}</text><text x='566' y='{257 + i * 120}' {MONO} font-size='24'>/v1/{['forecast', 'alerts', 'locations/:id', 'cache', 'providers', 'health'][i]}</text>" for i in range(6))
    nav = lines(40, 200, 14, 300, '#30363d', slide * 3, 46)
    return frame(pid, accent, f"<text x='40' y='140' {FONT} font-size='40' font-weight='600'>{title}</text>{nav}{rows}")


def landing(pid, title, accent, slide):
    tiles = ''.join(f"<rect x='{120 + i * 470}' y='640' width='420' height='280' rx='24' fill='#fff' stroke='#e5e7eb'/><circle cx='{190 + i * 470}' cy='710' r='34' fill='{accent}' opacity='.8'/>" + lines(140 + i * 470, 780, 3, 340, '#9ca3af', i + slide) for i in range(3))
    return frame(pid, accent, f"<rect x='0' y='64' width='1600' height='520' fill='{accent}' opacity='.12'/><text x='120' y='300' {FONT} font-size='84' font-weight='700'>{title}</text><text x='120' y='380' {FONT} font-size='32' fill='#6b7280'>We design calm, useful things.</text><rect x='120' y='430' width='240' height='70' rx='35' fill='{accent}'/><text x='240' y='474' text-anchor='middle' {FONT} font-size='26' fill='#fff'>Get in touch</text><circle cx='1250' cy='330' r='190' fill='{accent}' opacity='.35'/><rect x='1120' y='220' width='260' height='220' rx='30' fill='{accent}' opacity='.6' transform='rotate(12 1250 330)'/>{tiles}", dark=False)


def gallery(pid, title, accent, slide):
    tiles = ''.join(f"<rect x='{80 + (i % 3) * 490}' y='{260 + (i // 3) * 340}' width='460' height='310' rx='20' fill='{['#a371f7', '#58a6ff', '#f0883e', '#3fb950', '#db61a2', '#e3b341'][i]}' opacity='{0.35 + rnd(i + slide) * 0.5:.2f}'/>" for i in range(6))
    return frame(pid, accent, f"<text x='80' y='170' {FONT} font-size='56' font-weight='700'>{title}</text><text x='80' y='220' {MONO} font-size='22' fill='#8b949e'>selected work · 2024</text>{tiles}")


def form(pid, title, accent, slide):
    jobs = ''.join(f"<rect x='840' y='{180 + i * 150}' width='700' height='130' rx='16' fill='#161b22'/><text x='870' y='{230 + i * 150}' {FONT} font-size='28' font-weight='600'>{['Frontend Engineer', 'Full Stack Developer', 'Data Engineer', 'Product Engineer', 'Backend Engineer'][i]}</text><rect x='870' y='{252 + i * 150}' width='{int(560 * (0.9 - i * 0.15))}' height='14' rx='7' fill='{accent}'/><text x='1500' y='{230 + i * 150}' text-anchor='end' {MONO} font-size='26' fill='{accent}'>{92 - i * 9}%</text>" for i in range(5))
    return frame(pid, accent, f"<text x='60' y='140' {FONT} font-size='40' font-weight='600'>{title}</text><rect x='60' y='180' width='740' height='760' rx='18' fill='#161b22' stroke='#30363d' stroke-dasharray='12 10'/><text x='430' y='540' text-anchor='middle' {FONT} font-size='30' fill='#8b949e'>Drop your resume here</text><rect x='330' y='580' width='200' height='56' rx='28' fill='{accent}'/><text x='430' y='616' text-anchor='middle' {FONT} font-size='22' fill='#fff'>Upload PDF</text>{jobs}")


def notes(pid, title, accent, slide):
    items = ''.join(f"<rect x='860' y='{260 + i * 90}' width='28' height='28' rx='6' fill='none' stroke='{accent}' stroke-width='4'/>" + lines(910, 267 + i * 90, 1, 560, '#c9d1d9', i + slide) for i in range(6))
    return frame(pid, accent, f"<text x='60' y='140' {FONT} font-size='40' font-weight='600'>{title}</text><rect x='60' y='180' width='740' height='760' rx='18' fill='#161b22'/><text x='100' y='240' {FONT} font-size='28' font-weight='600'>Summary</text>{lines(100, 280, 14, 640, '#8b949e', slide)}<rect x='820' y='180' width='720' height='760' rx='18' fill='#161b22'/><text x='860' y='230' {FONT} font-size='28' font-weight='600'>Action items</text>{items}")


def mobile(pid, title, accent, slide):
    cells = ''.join(f"<rect x='{60 + (i % 7) * 88}' y='{560 + (i // 7) * 88}' width='72' height='72' rx='14' fill='{accent}' opacity='{0.15 + rnd(i + slide) * 0.85:.2f}'/>" for i in range(35))
    habits = ''.join(f"<rect x='60' y='{1040 + i * 110}' width='600' height='90' rx='22' fill='#fff'/><circle cx='110' cy='{1085 + i * 110}' r='22' fill='{accent}'/><text x='150' y='{1094 + i * 110}' {FONT} font-size='30'>{['Read 20 min', 'Walk 5k', 'Write code'][i]}</text><text x='630' y='{1094 + i * 110}' text-anchor='end' {MONO} font-size='26' fill='{accent}'>{12 - i * 3}🔥</text>" for i in range(3))
    return f"""<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 720 1440' width='720' height='1440'>
<rect width='720' height='1440' rx='60' fill='#f2f2f7'/><rect x='270' y='24' width='180' height='36' rx='18' fill='#1c1c1e'/>
<g fill='#1c1c1e'><text x='60' y='170' {FONT} font-size='56' font-weight='700'>{title}</text><text x='60' y='230' {FONT} font-size='28' fill='#8e8e93'>Keep the streak going</text>
<rect x='60' y='280' width='600' height='220' rx='32' fill='{accent}'/><text x='100' y='370' {FONT} font-size='80' font-weight='700' fill='#fff'>{21 - slide * 4}</text><text x='100' y='430' {FONT} font-size='28' fill='#fff'>day streak</text>
{cells}{habits}</g><text x='360' y='1410' text-anchor='middle' {MONO} font-size='20' fill='#8e8e93'>sample screen</text></svg>"""


SCREENS = {
    'docs-assistant': ('Docs Assistant', '#a371f7', [chat, docs, notes]),
    'resume-matcher': ('Resume Matcher', '#7c8cf8', [form, chat]),
    'meeting-notes': ('Meeting Notes AI', '#39c5cf', [notes, chat]),
    'task-board': ('Team Task Board', '#58a6ff', [kanban, kanban]),
    'crypto-tracker': ('Crypto Tracker', '#f0883e', [chart, chart]),
    'habit-app': ('Habit Streak', '#db61a2', [mobile, mobile]),
    'weather-api': ('Weather API', '#39c5cf', [docs, docs]),
    'studio-landing': ('Studio North', '#f0883e', [landing, landing]),
    'portfolio-v1': ('Portfolio v1', '#a371f7', [gallery, landing]),
}


# ───────────────────────── Sample resume (PDF, Helvetica) ─────────────────────────

def resume_pdf() -> bytes:
    rows = [(22, 'Nat Example'), (13, 'Full Stack Developer  |  hello@example.com  |  example.com'), (11, ''),
            (14, 'Experience'), (11, 'Full Stack Developer, Example Tech Co., Ltd.   2022 - present'),
            (11, 'Frontend Developer, Sample Studio   2020 - 2021'), (11, ''), (14, 'Education'),
            (11, 'B.Sc. Computer Science, Example University   2016 - 2020'), (11, ''), (14, 'Skills'),
            (11, 'TypeScript, React, Next.js, Node.js, PostgreSQL, Docker'), (11, ''),
            (10, 'This is a sample resume generated for a portfolio template.')]
    y, ops = 780, []
    for size, text in rows:
        if text:
            ops.append(f'BT /F1 {size} Tf 64 {y} Td ({text}) Tj ET')
        y -= size + 12
    stream = '\n'.join(ops).encode('latin-1')
    objects = [b'<< /Type /Catalog /Pages 2 0 R >>', b'<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
               b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
               b'<< /Length %d >>\nstream\n' % len(stream) + stream + b'\nendstream',
               b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
    out, offsets = bytearray(b'%PDF-1.4\n'), []
    for number, body in enumerate(objects, 1):
        offsets.append(len(out))
        out += b'%d 0 obj\n' % number + body + b'\nendobj\n'
    xref = len(out)
    out += b'xref\n0 %d\n0000000000 65535 f \n' % (len(objects) + 1)
    out += b''.join(b'%010d 00000 n \n' % offset for offset in offsets)
    out += b'trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n' % (len(objects) + 1, xref)
    return bytes(out)


def main():
    write(ROOT / 'photos' / 'portrait.svg', portrait())
    write(ROOT / 'photos' / 'presenting.svg', presenting())
    write(ROOT / 'photos' / 'outdoor.svg', outdoor())
    for pid, (title, accent, templates) in SCREENS.items():
        for slide, template in enumerate(templates, 1):
            write(ROOT / 'screens' / f'{pid}-{slide}.svg', template(pid, title, accent, slide))
    (ROOT / 'resume-sample.pdf').write_bytes(resume_pdf())
    print('wrote', sum(1 for _ in ROOT.rglob('*.*')), 'files to', ROOT)


if __name__ == '__main__':
    main()
