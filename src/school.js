/* ============================================================
   EDIT ME: all the words on the homepage, in English and Thai.
   Facts come from the school's own website, amnuaysilpa.ac.th
   (read on 26 December 2026) and are retold in our own words.
   ============================================================ */
const PI = Math.PI
export const SITE = 'https://www.amnuaysilpa.ac.th/'
const FORM = 'https://docs.google.com/forms/d/e/'

// 'page' links go to the English or Thai version of the school's website
export const T = {
  title: { en: 'Amnuay Silpa School, a student’s version', th: 'โรงเรียนอำนวยศิลป์ ฉบับนักเรียนทำ' },
  brand: { en: 'Amnuay Silpa', th: 'อำนวยศิลป์' },
  skip: { en: 'Skip to content', th: 'ข้ามไปที่เนื้อหา' },
  menu: { en: 'Menu', th: 'เมนู' },
  nav1: { en: 'The school', th: 'โรงเรียน' },
  nav2: { en: 'Stages', th: 'ระดับชั้น' },
  nav3: { en: 'Visit', th: 'เยี่ยมชม' },
  nav4: { en: 'News', th: 'ข่าว' },
  nav5: { en: 'Contact', th: 'ติดต่อ' },
  tour: { en: '3D tour', th: 'ทัวร์ 3 มิติ' },
  h1: { en: '100 years of Amnuay Silpa', th: '100 ปี อำนวยศิลป์' },
  lead: { en: 'A bilingual school in Phaya Thai, Bangkok, for ages 2 to 18. Founded in 1926.', th: 'โรงเรียนสองภาษาย่านพญาไท กรุงเทพฯ สำหรับวัย 2 ถึง 18 ปี ก่อตั้งเมื่อ พ.ศ. 2469' },
  book: { en: 'Book a school visit', th: 'นัดเยี่ยมชมโรงเรียน' },
  fly: { en: 'Fly around the campus', th: 'บินชมรอบโรงเรียน' },
  unofficial: { en: 'Made by Kao and Tonnam. A student project, not the official website.', th: 'สร้างโดย Kao และ Tonnam ผลงานนักเรียน ไม่ใช่เว็บไซต์ทางการ' },
  official: { en: 'Go to the official one', th: 'ไปที่เว็บไซต์ทางการ' },
  datesT: { en: 'Come and visit', th: 'มาเยี่ยมชมโรงเรียน' },
  datesP: { en: 'Four ways in. Every sign-up form belongs to the school, so your details go straight to them.', th: 'มาได้หลายแบบ แบบฟอร์มทั้งหมดเป็นของโรงเรียน ข้อมูลของคุณจะส่งถึงโรงเรียนโดยตรง' },
  terms: { en: 'The school year runs from May to March, in two terms.', th: 'ปีการศึกษาเริ่มเดือนพฤษภาคมถึงเดือนมีนาคม แบ่งเป็นสองภาคเรียน' },
  termsA: { en: 'See term dates', th: 'ดูวันเปิดปิดภาคเรียน' },
  newsT: { en: 'News', th: 'ข่าว' },
  newsAll: { en: 'All articles', th: 'ข่าวทั้งหมด' },
  newsOld: { en: 'Older news', th: 'ข่าวเก่ากว่านี้' },
  yearsT: { en: 'A century, so far', th: 'หนึ่งศตวรรษที่ผ่านมา' },
  yearsP: {
    en: 'Students sit Cambridge IGCSE, AS and A Levels. IELTS happens on site with the British Council, and the school is an official HSK centre for Mandarin.',
    th: 'นักเรียนสอบ IGCSE, AS และ A Level ของเคมบริดจ์ สอบ IELTS ได้ที่โรงเรียนร่วมกับบริติช เคานซิล และโรงเรียนเป็นศูนย์สอบภาษาจีน HSK อย่างเป็นทางการ',
  },
  endT: { en: 'See you at the gate', th: 'แล้วเจอกันที่หน้าโรงเรียน' },
  address: { en: '304/1 Si Ayutthaya Road, Ratchathewi, Bangkok 10400', th: '304/1 ถนนศรีอยุธยา เขตราชเทวี กรุงเทพฯ 10400' },
  bts: { en: 'BTS Phaya Thai is the nearest station', th: 'สถานีที่ใกล้ที่สุดคือ BTS พญาไท' },
  kPhone: { en: 'Phone', th: 'โทรศัพท์' },
  kMail: { en: 'General', th: 'ติดต่อทั่วไป' },
  kAdm: { en: 'Admissions', th: 'รับสมัครนักเรียน' },
  kHr: { en: 'Jobs', th: 'สมัครงาน' },
  dirT: { en: 'Everything on the school’s website', th: 'ทุกหน้าในเว็บไซต์ของโรงเรียน' },
  legal: {
    en: 'This is a student project by Kao and Tonnam. It is not run or checked by Amnuay Silpa School. For anything important, use the official website.',
    th: 'เว็บไซต์นี้เป็นผลงานนักเรียนโดย Kao และ Tonnam ไม่ได้ดูแลหรือตรวจสอบโดยโรงเรียนอำนวยศิลป์ หากเป็นเรื่องสำคัญ โปรดดูที่เว็บไซต์ทางการ',
  },
  map: { en: 'Map data © OpenStreetMap contributors', th: 'ข้อมูลแผนที่ © ผู้ร่วมสร้าง OpenStreetMap' },
}

// Each chapter flies the camera to a building. open = whose roof lifts; link = the stop in the tour.
export const CHAPTERS = [
  {
    id: 'about', open: 'gate', link: 'gate', cam: { at: [-40, 1, -46], d: 112, az: PI + 0.25, pol: 1.02 },
    name: { en: 'Welcome', th: 'ยินดีต้อนรับ' },
    body: {
      en: 'The principal greets new families at “the leading bilingual school in Thailand and the First Thinking School in Asia.”',
      th: 'ผู้อำนวยการต้อนรับครอบครัวใหม่สู่ “โรงเรียนสองภาษาชั้นนำในประเทศไทย และโรงเรียนส่งเสริมการคิดแห่งแรกในเอเชีย”',
    },
    links: [[{ en: 'Principal’s welcome', th: 'สารจากผู้อำนวยการ' }, 'abouts/principals-welcome'], [{ en: 'Watch the school film', th: 'ชมวิดีโอโรงเรียน' }, 'https://www.youtube.com/watch?v=TOeO3AlYayU']],
    look: { en: 'Look around the front gate', th: 'ดูหน้าประตูโรงเรียน' },
  },
  {
    id: 'bilingual', open: 'classrooms', link: 'classrooms', cam: { at: [34, 1, -2], d: 82, az: -PI / 2 + 0.42, pol: 0.74 },
    name: { en: 'Truly bilingual', th: 'สองภาษาอย่างแท้จริง' },
    body: {
      en: 'Lessons run in Thai and English, on a programme that joins the Thai and UK curricula. Mandarin comes in as a third language.',
      th: 'เรียนทั้งภาษาไทยและภาษาอังกฤษ ด้วยหลักสูตรที่ผสมผสานของไทยและสหราชอาณาจักร และมีภาษาจีนกลางเป็นภาษาที่สาม',
    },
    links: [[{ en: 'Our school', th: 'เกี่ยวกับโรงเรียน' }, 'abouts/our-school'], [{ en: 'Mandarin', th: 'ภาษาจีนกลาง' }, 'academics/mandarin-as-a-third-language']],
    look: { en: 'Look inside the Primary Building', th: 'ดูข้างในอาคารประถม' },
  },
  {
    id: 'thinking', open: 'history', link: 'history', cam: { at: [-14, 3, 46], d: 88, az: PI + 0.2, pol: 0.72 },
    name: { en: 'Thinking School', th: 'โรงเรียนส่งเสริมการคิด' },
    body: {
      en: 'Here you also learn how you learn. Lessons use thinking tools, so finishing a task matters less than how you think about it. The University of Exeter accredited it in 2013, a first in Asia.',
      th: 'ที่นี่นักเรียนได้เรียนรู้วิธีเรียนรู้ของตัวเอง บทเรียนใช้เครื่องมือช่วยคิด วิธีคิดจึงสำคัญกว่าแค่ทำงานให้เสร็จ มหาวิทยาลัยเอ็กซิเตอร์รับรองเมื่อ พ.ศ. 2556 เป็นแห่งแรกในเอเชีย',
    },
    links: [[{ en: 'How it works', th: 'แนวทางการสอน' }, 'abouts/thinking-school'], [{ en: 'Vision and mission', th: 'วิสัยทัศน์และพันธกิจ' }, 'abouts/vision-mission']],
    look: { en: 'Look inside the library', th: 'ดูข้างในห้องสมุด' },
  },
  {
    id: 'holistic', open: 'pool', link: 'pool', cam: { at: [-60, 5, 43], d: 70, az: -0.62, pol: 0.74 },
    name: { en: 'Holistic education', th: 'การศึกษาแบบองค์รวม' },
    body: {
      en: 'Sport, music and art run from Nursery to Year 13. Around them sit Scouts, the Duke of Edinburgh’s Award, charity work, summer camps and internships.',
      th: 'กีฬา ดนตรี และศิลปะ มีตั้งแต่เนิร์สเซอรีถึง Year 13 พร้อมด้วยลูกเสือ รางวัล Duke of Edinburgh งานจิตอาสา ค่ายฤดูร้อน และการฝึกงาน',
    },
    links: [[{ en: 'Sports', th: 'กีฬา' }, 'holistic-educations/sports'], [{ en: 'Music', th: 'ดนตรี' }, 'holistic-educations/music'], [{ en: 'Arts', th: 'ศิลปะ' }, 'holistic-educations/arts'], [{ en: 'After school', th: 'กิจกรรมหลังเลิกเรียน' }, 'holistic-educations/after-school']],
    look: { en: 'Look inside the pool', th: 'ดูข้างในสระว่ายน้ำ' },
  },
  {
    id: 'stages', open: 'playground', link: 'playground', cam: { at: [13.5, 1, -29], d: 52, az: -0.12, pol: 0.86 },
    name: { en: 'Foundation', th: 'ปฐมวัย' }, ages: { en: 'ages 2 to 5', th: 'วัย 2 ถึง 5 ปี' },
    body: {
      en: 'The youngest students follow their curiosity. Learning is led by the child, with the Thai and UK curricula side by side.',
      th: 'น้องเล็กที่สุดได้เรียนรู้จากความอยากรู้อยากเห็น โดยมีเด็กเป็นศูนย์กลาง ควบคู่ทั้งหลักสูตรไทยและสหราชอาณาจักร',
    },
    links: [[{ en: 'Foundation', th: 'ระดับปฐมวัย' }, 'academics/foundation']],
    look: { en: 'Look around the playground', th: 'ดูสนามเด็กเล่น' },
  },
  {
    id: 'primary', open: 'courts', link: 'courts', cam: { at: [56, 1, 12], d: 74, az: PI + 0.2, pol: 0.74 },
    name: { en: 'Primary', th: 'ประถมศึกษา' }, ages: { en: 'ages 6 to 11', th: 'วัย 6 ถึง 11 ปี' },
    body: {
      en: 'A balanced timetable in English and Thai that builds independence and problem solving, with plenty of clubs around it.',
      th: 'ตารางเรียนที่สมดุลทั้งภาษาอังกฤษและภาษาไทย ฝึกการพึ่งพาตัวเองและการแก้ปัญหา พร้อมชมรมหลากหลาย',
    },
    links: [[{ en: 'Primary', th: 'ระดับประถมศึกษา' }, 'academics/primary'], [{ en: 'Academic support', th: 'การช่วยเหลือด้านการเรียน' }, 'academics/academic-support']],
    look: { en: 'Shoot a hoop on the primary court', th: 'ชู้ตบาสที่สนามประถม' },
  },
  {
    id: 'secondary', open: 'tower', link: 'tower', cam: { at: [55, 2, 59], d: 100, az: 0.42, pol: 0.7 },
    name: { en: 'Secondary', th: 'มัธยมศึกษา' }, ages: { en: 'ages 12 to 18', th: 'วัย 12 ถึง 18 ปี' },
    body: {
      en: 'A British curriculum with Thai values, leading to Cambridge IGCSEs and A Levels. Careers and university guidance comes with it.',
      th: 'หลักสูตรอังกฤษควบคู่กับคุณค่าความเป็นไทย ต่อยอดสู่ IGCSE และ A Level ของเคมบริดจ์ พร้อมการแนะแนวอาชีพและมหาวิทยาลัย',
    },
    links: [[{ en: 'Secondary', th: 'ระดับมัธยมศึกษา' }, 'academics/secondary'], [{ en: 'Results', th: 'ผลการเรียน' }, 'academics/results-achievement'], [{ en: 'University destinations', th: 'มหาวิทยาลัยที่ศึกษาต่อ' }, 'academics/university-destinations']],
    look: { en: 'Look inside Building 12', th: 'ดูข้างในอาคาร 12' },
  },
]
export const HERO = { at: [4, 0, 8], d: 350, az: PI + 0.5, pol: 1.1 }
export const NIGHT = { at: [6, 0, -4], d: 325, az: PI + 0.42, pol: 1.12 }

// day = shown big at the top until that date has passed, then the block disappears by itself
export const OPEN_DAY = {
  day: '2027-01-15', url: FORM + '1FAIpQLSeEp7pfgRkVmhfJNZlz6xjyzpRUiK1BvGR2rG77wgRx2jDgNw/viewform',
  name: { en: 'Open Day', th: 'Open Day' },
  body: { en: 'Come and see how the school balances academics, a global outlook and Thai values.', th: 'มาดูว่าโรงเรียนผสมผสานวิชาการ มุมมองระดับสากล และคุณค่าความเป็นไทยอย่างไร' },
  cta: { en: 'Sign up for Open Day', th: 'ลงทะเบียน Open Day' },
}
export const VISITS = [
  {
    url: 'https://forms.gle/Whb1utFsF2SwiaGJ6', name: { en: 'School visit', th: 'เยี่ยมชมโรงเรียน' },
    when: { en: 'Monday to Friday, 08:30 to 11:30', th: 'จันทร์ถึงศุกร์ 08.30 - 11.30 น.' },
    body: { en: 'A private look around for parents.', th: 'พาผู้ปกครองเดินชมโรงเรียนแบบส่วนตัว' }, cta: { en: 'Book a visit', th: 'นัดเยี่ยมชม' },
  },
  {
    url: 'https://forms.gle/RVf1zwyQKZpmaJwMA', name: { en: 'Trial day', th: 'ทดลองเรียน' },
    when: { en: 'Until February 2027, 07:30 to 14:30', th: 'ถึงกุมภาพันธ์ 2570 เวลา 07.30 - 14.30 น.' },
    body: { en: 'New applicants join a class of their own age.', th: 'ผู้สมัครใหม่เข้าเรียนกับเพื่อนวัยเดียวกัน' }, cta: { en: 'Sign up for a trial', th: 'ลงทะเบียนทดลองเรียน' },
  },
  {
    url: FORM + '1FAIpQLSd51uqc9_vW5TXil2Qbj1vjp16xKDjkwI3SSd_S_CKqSkdtPw/viewform', name: { en: 'Little Titans Playgroup', th: 'Little Titans Playgroup' },
    when: { en: 'Ages 1 to 3', th: 'วัย 1 ถึง 3 ปี' },
    body: { en: 'Social, physical and early learning, all through play.', th: 'พัฒนาสังคม ร่างกาย และการเรียนรู้ผ่านการเล่น' }, cta: { en: 'Register for playgroup', th: 'ลงทะเบียน Playgroup' },
  },
]

// [date, English title, English page, Thai title, Thai page]
export const NEWS = [
  ['2026-06-12', 'Empowered Women, with BPWT', 'bpwt-empowered-women', 'สสธวท สตรีทรงพลัง', 'ssthwth-striithrngphlang'],
  ['2026-02-04', 'The school becomes an official HSK test centre', 'official-hsk-test-centre-accreditation', 'โรงเรียนเป็นศูนย์สอบ HSK อย่างเป็นทางการ'],
  ['2026-01-08', '100 Years of Amnuay Silpa Unity Football Tournament', '100-years-of-amnuay-silpa-unity-football-tournament', 'ฟุตบอลสามัคคี 100 ปี อำนวยศิลป์', '100-years-of-amnuay-silpa-unity-football-tournament'],
  ['2025-10-22', 'Congratulations to Team ANSwers', 'congratulations-to-team-answers-from-amnuay-silpa-school', 'ขอแสดงความยินดีกับทีม ANSwers', 'kh-aesdngkhwaamyindiikabthiim-answers'],
  ['2025-08-15', 'Best Partnership with the British Council', 'best-partnership-with-british-council', 'รางวัล Best Partnership กับ British Council', 'raangwal-best-partnership-kab-british-council'],
  ['2025-08-15', 'International Day', 'international-day-at-amnuay-silpa', 'กิจกรรม International Day', 'kicchkrrm-international-day'],
  ['2025-08-15', 'The ANS Rally 2025', 'the-ans-rally-2025', 'กิจกรรม ANS Rally 2025', 'kicchkrrm-ans-rally-2025'],
  ['2025-08-05', 'The principal is featured in Edarabia', 'a-voice-in-education---ans-principal-in-the-edarabia-feature', 'ผู้อำนวยการให้สัมภาษณ์กับ Edarabia', 'samphaasn-mr-andrew-parry-cchaak-edarabia'],
  ['2025-07-02', 'The ANS Rally 2024', 'the-ans-rally-2024', 'กิจกรรม ANS Rally 2024', 'kicchkrrm-ans-rally-2024'],
  ['2024-07-31', 'Stay & Play', 'stay-play', 'กิจกรรม Stay & Play', 'stay-play-th'],
  ['2024-07-31', 'ANS Sport Awards', 'ans-sport-awards', 'กิจกรรมมอบรางวัลด้านกีฬา', 'ans-sport-awards-th'],
]

export const YEARS = [
  [1926, { en: 'The school opens', th: 'ก่อตั้งโรงเรียน' }],
  [1953, { en: 'It moves to Phaya Thai', th: 'ย้ายมาที่พญาไท' }],
  [2013, { en: 'First Thinking School in Asia, University of Exeter', th: 'โรงเรียนส่งเสริมการคิดแห่งแรกในเอเชีย โดยมหาวิทยาลัยเอ็กซิเตอร์' }],
  [2017, { en: 'Advanced Thinking School status', th: 'ได้สถานะ Advanced Thinking School' }],
  [2021, { en: 'Accredited by the Council of International Schools', th: 'ได้รับการรับรองจาก Council of International Schools' }],
  [2022, { en: 'Full member of FOBISIA', th: 'เป็นสมาชิกเต็มรูปแบบของ FOBISIA' }],
  [2024, { en: 'Joins COBIS, the Council of British International Schools', th: 'เข้าร่วม COBIS สภาโรงเรียนนานาชาติอังกฤษ' }],
  [2026, { en: 'One hundred years old', th: 'ครบรอบ 100 ปี' }],
]

const D = (en, th, page) => [{ en, th }, page]
export const DIRECTORY = [
  [D('About', 'เกี่ยวกับโรงเรียน', 'about'), D('Our school', 'โรงเรียนของเรา', 'abouts/our-school'), D('Principal’s welcome', 'สารจากผู้อำนวยการ', 'abouts/principals-welcome'), D('Vision and mission', 'วิสัยทัศน์และพันธกิจ', 'abouts/vision-mission'), D('A great history', 'ประวัติโรงเรียน', 'abouts/a-great-history'), D('Thinking School', 'โรงเรียนส่งเสริมการคิด', 'abouts/thinking-school'), D('Accreditations', 'การรับรองมาตรฐาน', 'abouts/accreditations'), D('Our campus', 'อาคารสถานที่', 'abouts/our-campus'), D('Wellbeing and safeguarding', 'สวัสดิภาพนักเรียน', 'abouts/wellbeing-safeguarding')],
  [D('Admissions', 'รับสมัครนักเรียน', 'admissions'), D('Visits and open days', 'เยี่ยมชมและ Open Day', 'admissions/visits-open-days'), D('Fees and entry guide', 'ค่าเล่าเรียนและการสมัคร', 'admissions/fees-entry-guide'), D('Term dates', 'วันเปิดปิดภาคเรียน', 'admissions/term-dates'), D('School prospectus', 'เอกสารแนะนำโรงเรียน', 'admissions/school-prospectus'), D('Scholarships', 'ทุนการศึกษา', 'admissions/scholarships')],
  [D('Academic', 'วิชาการ', 'academic'), D('Foundation', 'ปฐมวัย', 'academics/foundation'), D('Primary', 'ประถมศึกษา', 'academics/primary'), D('Secondary', 'มัธยมศึกษา', 'academics/secondary'), D('Academic support', 'การช่วยเหลือด้านการเรียน', 'academics/academic-support'), D('Mandarin', 'ภาษาจีนกลาง', 'academics/mandarin-as-a-third-language'), D('Results and achievement', 'ผลการเรียนและความสำเร็จ', 'academics/results-achievement'), D('Careers and guidance', 'แนะแนวอาชีพ', 'academics/career-and-guidance'), D('University destinations', 'มหาวิทยาลัยที่ศึกษาต่อ', 'academics/university-destinations'), D('Use of technology', 'การใช้เทคโนโลยี', 'academics/use-of-technology')],
  [D('Holistic education', 'การศึกษาแบบองค์รวม', 'holistic-education'), D('Sports', 'กีฬา', 'holistic-educations/sports'), D('Music', 'ดนตรี', 'holistic-educations/music'), D('Arts', 'ศิลปะ', 'holistic-educations/arts'), D('After school', 'กิจกรรมหลังเลิกเรียน', 'holistic-educations/after-school'), D('Duke of Edinburgh’s Award', 'รางวัล Duke of Edinburgh', 'holistic-educations/duke-of-edinburgh'), D('Scouts', 'ลูกเสือ', 'holistic-educations/scouts'), D('Leadership and charity', 'ผู้นำนักเรียนและจิตอาสา', 'holistic-educations/student-leadership-and-charity-service'), D('Summer camps', 'ค่ายฤดูร้อน', 'holistic-educations/summer-camps'), D('Educational visits', 'ทัศนศึกษา', 'holistic-educations/educational-visit'), D('Internships', 'การฝึกงาน', 'holistic-educations/student-internships'), D('Enrichment', 'กิจกรรมเสริมทักษะ', 'holistic-educations/enrichment-programme')],
  [D('Our community', 'ชุมชนของเรา', 'our-community'), D('Governance', 'การบริหาร', 'our-communities/governance'), D('Leadership team', 'ทีมผู้บริหาร', 'our-communities/leadership-team'), D('Parents, teachers and students', 'สมาคมผู้ปกครอง ครู และนักเรียน', 'our-communities/parent-teachers-association'), D('Alumni', 'ศิษย์เก่า', 'our-communities/ans-alumni'), D('Working at ANS', 'ร่วมงานกับเรา', 'our-communities/working-at-ans')],
  [D('More', 'อื่น ๆ', ''), D('Parent portal', 'พอร์ทัลผู้ปกครอง', 'https://parents.amnuaysilpa.ac.th/'), D('News and media', 'ข่าวและสื่อ', 'news'), D('FAQs', 'คำถามที่พบบ่อย', 'faqs'), D('Contact', 'ติดต่อ', 'contact'), D('Self assessment report', 'รายงานการประเมินตนเอง', 'https://cdn.prod.website-files.com/63e226b64be6f6653c1dd35a/686b58827f5de306520b7d29_%E0%B8%9B%E0%B9%89%E0%B8%B2%E0%B8%A2%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%81%E0%B8%B2%E0%B8%A8.pdf'), D('Privacy policy', 'นโยบายความเป็นส่วนตัว', SITE + 'privacy-policy')],
]
