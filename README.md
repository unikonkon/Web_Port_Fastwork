# The Commit Tree — Git Tree Portfolio

พอร์ตโฟลิโอเล่าเรื่องแบบเลื่อนผ่านโลก 3D ฉากเดียว ธีม **Git Tree** สร้างตามแม่แบบใน [BLUEPRINT.md](BLUEPRINT.md)
ผู้ชมไต่ต้นไม้ commit จากรากขึ้นสู่ยอด ไปพร้อมกับนักพัฒนาหนึ่งคน

## ตารางออกแบบเรื่อง (BLUEPRINT §17 ขั้นที่ 1)

| ต้องตัดสินใจ | ในโปรเจกต์นี้ |
|---|---|
| แกนการเดินทาง | แนวตั้ง จากรากใต้เกาะลอย ขึ้นลำต้น สู่ยอดไม้ |
| จำนวนบทและ id | 4: `init main feature release` |
| หน่วยที่ผู้ชมเห็น | เวอร์ชัน `v0.1.0 → v4.0.0` + จำนวน commit (`commits` ใน `journeyMath.ts` ใช้นัดเหตุการณ์) |
| ตัวเดินทาง | นักพัฒนาใส่แว่น เปลี่ยนชุดตาม commit: intern → junior (เป้) → senior (หูฟัง) → release (แจ็กเก็ตเขียว) |
| สิ่งที่ผ่านระหว่างบท | เส้น merge กวาดผ่าน → กิ่งแตกออก → ป้าย tag `v3.0.0` เรืองแสง |

| บท | อุปมาในฉาก | เนื้อหาบนหน้า | สี |
|---|---|---|---|
| 01 ราก `init` | เกาะลอย โต๊ะทำงาน + จอโค้ด รากเรืองแสง เมล็ด (initial commit) | Hero แนะนำตัว สถิติ ลิงก์ | เขียวดินบนครีม |
| (ไต่ลำต้น) `toolkit` | บันได commit + โหนดทักษะ 8 จุด | การ์ดทักษะ 8 หมวด โผล่ทีละคู่ | — |
| 02 ลำต้น `main` | ป้าย tag 3 ป้าย, HEAD, วง merge = PR จากงานจริง | Timeline + merged pull requests | ส้มไม้ |
| 03 กิ่ง `feature` | กิ่งใหญ่ 4 กิ่ง = หมวดโปรเจกต์, ผลไม้เรืองแสง = โปรเจกต์ | คลังโปรเจกต์ กรอง ค้นหา | เขียวมิ้นต์ |
| 04 ยอดไม้ `release` | แท่นบนยอด สัญญาณ release โหนดโคจร 3 ดวง ดาว | ติดต่อ สิ่งที่กำลังเรียน footer | GitHub dark + เขียว |

## ข้อมูลตัวอย่าง

ตอนนี้ทั้งเว็บใช้ **ข้อมูลตัวอย่าง** (ชื่อ "ณัฐ ตัวอย่าง", อีเมล `hello@example.com`, ลิงก์ `example.com`)
แก้เป็นข้อมูลจริงได้ที่:

| ไฟล์ | เนื้อหา |
|---|---|
| `data/profile.ts` | ชื่อ ตำแหน่ง อีเมล ลิงก์ รูป เรซูเม่ ข้อความ hero/ติดต่อ ป้าย tag สายอาชีพ (3 ป้าย) สิ่งที่กำลังเรียน |
| `data/skillCategories.ts` | ทักษะ 8 หมวด (= 8 โหนดบนบันได) |
| `data/workProject.ts` | งานจากที่ทำงาน (= วง merge บนลำต้น, ไม่เกิน 7 ชิ้น) |
| `data/personalProjects.ts` | โปรเจกต์ส่วนตัว (= ผลไม้บนกิ่ง) `image` เว้นว่างได้ จะแสดงการ์ดโค้ดแทน |

รูปตัวอย่างทั้งหมดอยู่ใน `public/samples/` สร้างจาก `python3 scripts/make-samples.py`
เมื่อใช้รูปจริง ให้วางไฟล์ใน `public/` แล้วชี้ path จาก `data/` ได้เลย

## คำสั่ง

```sh
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # tsc -b && vite build -> dist/
npm run preview
```

## โครงสร้าง

```
data/                 เนื้อหาทั้งหมด (ตอนนี้เป็นข้อมูลตัวอย่าง)
scripts/              make-samples.py สร้างรูป/หน้าจอ/เรซูเม่ตัวอย่าง
src/journeyMath.ts    scroll -> progress -> เวอร์ชัน/commit (ไม่พึ่ง three)
src/sceneStory.ts     ป้ายวัตถุ, spot groups, milestones, career tags (ไม่พึ่ง three)
src/CommitTree.ts     สร้างต้นไม้ทั้งต้น + ตำแหน่งกล้อง/บันได/ตัวละคร (ฟังก์ชันล้วน)
src/Traveler.ts       ตัวละครมีข้อต่อ + ชุด 4 แบบ
src/Journey.tsx       renderer, frame loop, การ์ดทักษะ, ป้ายวัตถุ, CSS variables
src/Flourish.ts       GSAP scroll driver + tween (จากต้นฉบับ)
src/App.tsx           หน้าเว็บ 4 บท, header แบบแท็บไฟล์, rail แบบกราฟ git, status bar แบบ IDE
src/style.css         tokens สองชั้น + ธีมต่อบท + breakpoints
```

สีของแต่ละบทตั้ง 3 ที่ให้ตรงกัน: tokens ใน `style.css`, `palette`/`ambience` ใน `Journey.tsx`, `themeColors` ใน `App.tsx`
