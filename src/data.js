/* ============================================================
   EDIT ME: all the words in the tour, in English and Thai.

   To add real photos to a stop:
     1. put the files in  public/photos/
     2. add e.g.  photos: ['pool-1.jpg', 'pool-2.jpg']  to that stop

   `check: true` = the room is real, but WHICH building it sits in
   is a guess. Fix the text (or swap stops around) if it is wrong.

   cam: at = point to look at [x, height, z] in metres, d = distance,
        az = compass angle of the camera, pol = tilt (0 = straight down)
   pin: where the floating label sits
   ============================================================ */
const PI = Math.PI

export const STOPS = [
  {
    id: 'gate',
    pin: [-46, 6, -61],
    cam: { at: [-44, 1, -52], d: 104, az: PI + 0.22, pol: 0.94 },
    name: { en: 'Front gate', th: 'ประตูโรงเรียน' },
    body: {
      en: 'Cars turn in here from Si Ayutthaya Road, loop once around the car park, pass the front of the school and leave at the far end. If you come on foot, the footbridge and bus stop are right outside.',
      th: 'รถเลี้ยวเข้าจากถนนศรีอยุธยาตรงนี้ วนรอบลานจอดรถหนึ่งรอบ ผ่านหน้าโรงเรียน แล้วออกอีกฝั่ง ถ้าเดินมา สะพานลอยและป้ายรถเมล์อยู่หน้าโรงเรียนพอดี',
    },
    facts: [
      [{ en: 'Address', th: 'ที่อยู่' }, { en: '304/1 Si Ayutthaya Rd', th: '304/1 ถ.ศรีอยุธยา' }],
      [{ en: 'Nearest BTS', th: 'BTS ใกล้ที่สุด' }, { en: 'Phaya Thai', th: 'พญาไท' }],
    ],
  },
  {
    id: 'office',
    check: true, // lobby and admissions
    pin: [22, 14, -42],
    cam: { at: [0, 1, -40], d: 68, az: PI + 0.35, pol: 0.74 },
    name: { en: 'Red roof building', th: 'อาคารหลังคาแดง' },
    body: {
      en: 'The main door sits in the middle of the long red roof, with the lobby and admissions office inside. Behind it is the covered waiting area, which has its own side gate from the car park.',
      th: 'ประตูหลักอยู่ตรงกลางอาคารหลังคาแดง ภายในมีล็อบบี้และห้องรับสมัครนักเรียน ด้านหลังเป็นที่นั่งรอในร่ม ซึ่งมีประตูข้างเชื่อมกับลานจอดรถ',
    },
  },
  {
    id: 'canteen',
    pin: [-31, 14, -24],
    cam: { at: [-29, 1, 2], d: 76, az: PI / 2 - 0.4, pol: 0.68 },
    name: { en: 'Canteen', th: 'โรงอาหาร' },
    body: {
      en: 'Downstairs in Building 10. Lunch happens here, loud and all at once. The school shop, Bobby’s Shop and the music department share the end nearest the front.',
      th: 'ชั้น 1 ของอาคาร 10 มื้อกลางวันที่คึกคักที่สุดของวันอยู่ที่นี่ ส่วนฝั่งหน้าโรงเรียนมีร้านค้าโรงเรียน ร้าน Bobby’s Shop และแผนกดนตรี',
    },
    facts: [[{ en: 'Building 10', th: 'อาคาร 10' }, { en: '1st floor', th: 'ชั้น 1' }]],
  },
  {
    id: 'hall',
    pin: [-33, 15, 20],
    cam: { at: [-31, 4, 0], d: 84, az: PI / 2 + 0.42, pol: 0.66 },
    name: { en: 'Main hall', th: 'หอประชุม' },
    body: {
      en: 'Right above the canteen, under a roof full of solar panels. Concerts, khon performances and assemblies all share one wooden floor, with a climbing wall at the far end from the stage.',
      th: 'อยู่เหนือโรงอาหาร ใต้หลังคาแผงโซลาร์เซลล์ คอนเสิร์ต การแสดงโขน และการประชุม ใช้พื้นไม้ผืนเดียวกัน อีกฝั่งตรงข้ามเวทีมีผนังปีนเขา',
    },
    facts: [[{ en: 'Building 10', th: 'อาคาร 10' }, { en: '2nd floor', th: 'ชั้น 2' }]],
  },
  {
    id: 'playground',
    pin: [13.5, 8, -29],
    cam: { at: [13.5, 1, -29], d: 48, az: -0.12, pol: 0.86 },
    name: { en: 'Small playground', th: 'สนามเด็กเล่นเล็ก' },
    body: {
      en: 'A soft, colourful corner right behind the goal, made for the youngest students. A tall fence keeps the footballs out.',
      th: 'มุมเล่นสีสันสดใสหลังประตูฟุตบอล สำหรับน้องเล็กที่สุดของโรงเรียน มีรั้วสูงคอยกันลูกบอลไว้',
    },
    facts: [[{ en: 'School ages', th: 'ช่วงอายุนักเรียน' }, { en: '2 to 18', th: '2 ถึง 18 ปี' }]],
  },
  {
    id: 'field',
    pin: [8, 4, 4],
    cam: { at: [5, 1, 5], d: 104, az: 0.16, pol: 0.62 },
    name: { en: 'Football field', th: 'สนามฟุตบอล' },
    body: {
      en: 'The heart of the school, with a running track around the edge. The buildings gather on every side, so there is always someone watching from a balcony.',
      th: 'หัวใจของโรงเรียน มีลู่วิ่งล้อมรอบสนาม และมีอาคารอยู่ทุกด้าน จึงมีคนคอยชมจากระเบียงอยู่เสมอ',
    },
    action: { id: 'kick', label: { en: 'Take a shot', th: 'ยิงประตู' } },
  },
  {
    id: 'classrooms',
    pin: [35, 21, 0],
    cam: { at: [34, 1, 2], d: 78, az: -PI / 2 + 0.38, pol: 0.7 },
    name: { en: 'Primary Building', th: 'อาคารประถม' },
    body: {
      en: 'Long and narrow, right beside the field, with ivy climbing up to the windows. It joins onto Building 3 at the far end. Lessons run in both Thai and English.',
      th: 'อาคารยาวริมสนาม มีไม้เลื้อยขึ้นไปถึงหน้าต่าง ปลายอาคารเชื่อมกับอาคาร 3 เรียนทั้งภาษาไทยและภาษาอังกฤษ',
    },
    facts: [
      [{ en: 'Taught in', th: 'ภาษาที่ใช้สอน' }, { en: 'Thai and English', th: 'ไทยและอังกฤษ' }],
      [{ en: 'Third language', th: 'ภาษาที่สาม' }, { en: 'Mandarin', th: 'จีนกลาง' }],
    ],
  },
  {
    id: 'turf',
    pin: [55, 6, -34],
    cam: { at: [52, 1, -5], d: 132, az: -0.1, pol: 0.5 },
    name: { en: 'Astroturf', th: 'สนามหญ้าเทียม' },
    body: {
      en: 'One long carpet of artificial grass that runs right up to the basketball courts, with a red run-up and a sandpit for long jump. The adventure playground hides under the trees.',
      th: 'พื้นหญ้าเทียมผืนยาวไปจนถึงสนามบาส มีลู่วิ่งสีแดงและบ่อทรายสำหรับกระโดดไกล ส่วนใต้ร่มไม้คือสนามเด็กเล่นผจญภัย',
    },
  },
  {
    id: 'courts',
    pin: [56, 13, 12],
    cam: { at: [56, 1, 14], d: 64, az: PI + 0.12, pol: 0.62 },
    name: { en: 'Primary court', th: 'สนามบาสประถม' },
    body: {
      en: 'The primary basketball court lies under a big white canopy, so the game goes on through midday sun and rainy season.',
      th: 'สนามบาสของฝั่งประถมอยู่ใต้หลังคาโค้งสีขาว เล่นได้ทั้งแดดเที่ยงและหน้าฝน',
    },
    action: { id: 'shoot', label: { en: 'Shoot a hoop', th: 'ชู้ตบาส' } },
  },
  {
    id: 'tower',
    check: true, // which rooms are on the ground floor
    pin: [66, 19, 50],
    cam: { at: [54, 2, 59], d: 86, az: 0.42, pol: 0.62 },
    name: { en: 'Building 12', th: 'อาคาร 12' },
    body: {
      en: 'The secondary building. It wraps around its own basketball court on three sides, with three fabric sails above the game and a covered area at the back.',
      th: 'อาคารเรียนมัธยม ล้อมรอบสนามบาสของตัวเองไว้สามด้าน มีหลังคาผ้าใบสามผืนขึงอยู่เหนือสนาม และมีลานในร่มอยู่ด้านหลัง',
    },
  },
  {
    id: 'exam',
    pin: [74, 9, 118],
    cam: { at: [74, 1, 111], d: 84, az: 0.4, pol: 0.72 },
    name: { en: 'Building 14', th: 'อาคาร 14' },
    body: {
      en: 'The furthest corner of the school, past Building 12. One wing is the exam hall, the quietest room on campus.',
      th: 'มุมที่ไกลที่สุดของโรงเรียน เลยอาคาร 12 ไป ปีกหนึ่งของอาคารคือห้องสอบ ห้องที่เงียบที่สุดในโรงเรียน',
    },
  },
  {
    id: 'history',
    pin: [-3, 17, 47],
    cam: { at: [-6, 3, 45], d: 98, az: PI + 0.1, pol: 0.64 },
    name: { en: 'Building 3', th: 'อาคาร 3 (ตึกไม้)' },
    body: {
      en: 'Everyone calls it the wood building. The secondary library is upstairs. Below it are the Thai music room, the primary DT room and the Thai crafts room.',
      th: 'ทุกคนเรียกว่าตึกไม้ ชั้น 2 เป็นห้องสมุดมัธยม ชั้น 1 มีห้องดนตรีไทย ห้อง DT ประถม และห้องงานประดิษฐ์ไทย',
    },
    facts: [
      [{ en: '1926', th: 'พ.ศ. 2469' }, { en: 'School founded', th: 'ก่อตั้งโรงเรียน' }],
      [{ en: '1953', th: 'พ.ศ. 2496' }, { en: 'Moves to Phaya Thai', th: 'ย้ายมาที่ทุ่งพญาไท' }],
      [{ en: '1960', th: 'พ.ศ. 2503' }, { en: 'Given to its foundation', th: 'มอบโรงเรียนให้มูลนิธิ' }],
      [{ en: '2026', th: 'พ.ศ. 2569' }, { en: '100 years', th: 'ครบรอบ 100 ปี' }],
    ],
  },
  {
    id: 'gym',
    pin: [-46, 6, 60],
    cam: { at: [-60, 1, 43], d: 66, az: -0.62, pol: 0.7 },
    name: { en: 'Indoor gym', th: 'โรงยิม' },
    body: {
      en: 'Downstairs in the pool building. There is a swimming pool right above your head.',
      th: 'ชั้น 1 ของอาคารสระว่ายน้ำ เหนือหัวขึ้นไปคือสระว่ายน้ำทั้งสระ',
    },
    facts: [[{ en: 'Pool building', th: 'อาคารสระว่ายน้ำ' }, { en: '1st floor', th: 'ชั้น 1' }]],
  },
  {
    id: 'pool',
    pin: [-62, 15, 42],
    cam: { at: [-60, 5, 43], d: 64, az: -0.62, pol: 0.7 },
    name: { en: 'Swimming pool', th: 'สระว่ายน้ำ' },
    body: {
      en: 'An indoor pool on the second floor, with proper starting blocks. On gala days the seats fill up with house colours.',
      th: 'สระว่ายน้ำในร่มบนชั้น 2 พร้อมแท่นกระโดดมาตรฐาน วันแข่งว่ายน้ำอัฒจันทร์จะเต็มไปด้วยสีประจำบ้าน',
    },
    facts: [[{ en: 'Length', th: 'ความยาว' }, { en: '25 metres', th: '25 เมตร' }]],
  },
]

export const UI = {
  title: { en: 'Amnuay Silpa School campus tour', th: 'ทัวร์โรงเรียนอำนวยศิลป์' },
  home: { en: 'School homepage', th: 'หน้าแรกของโรงเรียน' },
  brand: { en: 'Amnuay Silpa', th: 'อำนวยศิลป์' },
  h1: { en: 'Amnuay Silpa, in miniature', th: 'อำนวยศิลป์ ฉบับย่อส่วน' },
  lead: {
    en: 'Fly around a century-old school in the middle of Bangkok. Lift the roofs. Look inside.',
    th: 'บินชมโรงเรียนอายุร้อยปีใจกลางกรุงเทพฯ เปิดหลังคา แล้วมองเข้าไปข้างใน',
  },
  credit: { en: 'Made by Kao and Tonnam', th: 'สร้างโดย Kao และ Tonnam' },
  start: { en: 'Start the tour', th: 'เริ่มทัวร์' },
  explore: { en: 'Explore freely', th: 'เดินชมเอง' },
  prev: { en: 'Previous stop', th: 'จุดก่อนหน้า' },
  next: { en: 'Next', th: 'ถัดไป' },
  finish: { en: 'See the whole campus', th: 'ดูทั้งโรงเรียน' },
  close: { en: 'Back to the whole campus', th: 'กลับไปดูทั้งโรงเรียน' },
  dismiss: { en: 'Close', th: 'ปิด' },
  stops: { en: 'Tour stops', th: 'จุดในทัวร์' },
  night: { en: 'Night view', th: 'มุมมองกลางคืน' },
  about: { en: 'About this tour', th: 'เกี่ยวกับทัวร์นี้' },
  aboutBody: {
    en: [
      'This is a student project. It is not an official website of Amnuay Silpa School.',
      'The buildings stand where they do in real life, traced from maps and labelled by a student. The model is an artist’s version: colours, details and interiors are simplified, and some rooms may really be in a different building.',
    ],
    th: [
      'เว็บไซต์นี้เป็นผลงานของนักเรียน ไม่ใช่เว็บไซต์ทางการของโรงเรียนอำนวยศิลป์',
      'ตำแหน่งและชื่ออาคารมาจากแผนที่จริงที่นักเรียนทำไว้ ส่วนสี รายละเอียด และภายในอาคารเป็นแบบจำลองที่ย่อให้เรียบง่าย บางห้องอาจอยู่คนละอาคารกับของจริง',
    ],
  },
  official: { en: 'Official school website', th: 'เว็บไซต์ทางการของโรงเรียน' },
  mapCredit: { en: 'Map data © OpenStreetMap contributors', th: 'ข้อมูลแผนที่ © ผู้ร่วมสร้าง OpenStreetMap' },
  noGl: {
    en: 'Your browser could not start 3D graphics, so the model is hidden. You can still read every stop.',
    th: 'เบราว์เซอร์นี้แสดงภาพ 3 มิติไม่ได้ แต่ยังอ่านข้อมูลทุกจุดได้ตามปกติ',
  },
}
