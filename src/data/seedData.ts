import {
  AppNotification,
  Barber,
  Booking,
  Branch,
  FAQItem,
  ServiceItem,
  ShopReview,
  StyleItem,
  UserProfile,
} from '../types/booking';
import { addDays, getTodayLocal } from '../utils/slotEngine';

export const HERO_IMAGE = '/images/hero-barbershop.webp';
export const SPOTLIGHT_IMAGE = '/images/spotlight-grooming.webp';

export const BRANCHES: Branch[] = [
  {
    id: 'olaya',
    name: { ar: 'فرع العليا', en: 'Al Olaya Lounge' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    address: {
      ar: 'طريق الأمير محمد بن عبدالعزيز (التحلية)، حي العليا، الرياض',
      en: 'Prince Mohammed Bin Abdulaziz St (Tahlia), Al Olaya, Riyadh',
    },
    phone: '+966 11 482 9010',
    whatsapp: '966501234567',
    mapUrl: 'https://maps.google.com/?q=Al+Olaya+Riyadh',
    rating: 4.9,
    reviewCount: 648,
    coordinatesLabel: '24.6967° N, 46.6852° E',
    hoursSummary: { ar: 'يومياً 10:00 ص – 11:00 م', en: 'Daily 10:00 AM – 11:00 PM' },
    weeklyHours: [
      { dayIndex: 0, open: '10:00', close: '23:00' },
      { dayIndex: 1, open: '10:00', close: '23:00' },
      { dayIndex: 2, open: '10:00', close: '23:00' },
      { dayIndex: 3, open: '10:00', close: '23:00' },
      { dayIndex: 4, open: '10:00', close: '23:00' },
      { dayIndex: 5, open: '13:00', close: '23:00' },
      { dayIndex: 6, open: '10:00', close: '23:00' },
    ],
  },
  {
    id: 'hittin',
    name: { ar: 'فرع حطين', en: 'Hittin Lounge' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    address: {
      ar: 'البوليفارد، طريق الأمير تركي الأول، حي حطين، الرياض',
      en: 'Prince Turki Al-Awwal Rd, Hittin District, Riyadh',
    },
    phone: '+966 11 519 4400',
    whatsapp: '966509876543',
    mapUrl: 'https://maps.google.com/?q=Hittin+Riyadh',
    rating: 4.9,
    reviewCount: 412,
    coordinatesLabel: '24.7652° N, 46.6025° E',
    hoursSummary: { ar: 'يومياً 10:00 ص – 11:00 م', en: 'Daily 10:00 AM – 11:00 PM' },
    weeklyHours: [
      { dayIndex: 0, open: '10:00', close: '23:00' },
      { dayIndex: 1, open: '10:00', close: '23:00' },
      { dayIndex: 2, open: '10:00', close: '23:00' },
      { dayIndex: 3, open: '10:00', close: '23:00' },
      { dayIndex: 4, open: '10:00', close: '23:00' },
      { dayIndex: 5, open: '13:00', close: '23:00' },
      { dayIndex: 6, open: '10:00', close: '23:00' },
    ],
  },
];

export const STYLES: StyleItem[] = [
  {
    id: 'textured-crop',
    name: { ar: 'تكستشرد كروب', en: 'Textured Crop' },
    category: 'skin-fade',
    image: '/images/style-textured-crop.webp',
    shortDesc: {
      ar: 'مقدمة متدرجة غير لامعة مع فيد متوسط حاد',
      en: 'Matte textured fringe paired with a crisp mid fade',
    },
    fullDesc: {
      ar: 'قصة عصرية تمنح الشعر كثافة طبيعية وحركة في الأعلى مع تدرج متقن من الجوانب. مناسبة جداً للشعر الكثيف والمستقيم وسهلة التصفيف يومياً ببودرة أو واكس مطفي.',
      en: 'A contemporary low-maintenance cut combining choppy matte texture on top with a seamless side gradient. Built for sharp silhouettes with minimal morning styling.',
    },
    faceShapes: [
      { ar: 'بيضاوي', en: 'Oval' },
      { ar: 'مربع', en: 'Square' },
      { ar: 'ماسي', en: 'Diamond' },
    ],
    linkedServiceId: 'srv-skin-fade',
    durationMinutes: 45,
    price: 110,
    trending: true,
    tags: [{ ar: 'عصري', en: 'Modern' }, { ar: 'الأكثر طلباً', en: 'Trending' }],
  },
  {
    id: 'mid-fade',
    name: { ar: 'ميد سكن فيد', en: 'Mid Skin Fade' },
    category: 'skin-fade',
    image: '/images/style-mid-fade.webp',
    shortDesc: {
      ar: 'تدرج سلس من الصفر بالموس مع تحديد دقيق',
      en: 'Seamless zero-skin gradient with razor detailing',
    },
    fullDesc: {
      ar: 'تدرج دقيق يبدأ من منتصف الرأس ويندمج بنعومة فائقة نحو الأعلى. يتم إنهاؤه بماكينة الشيفير والموس الياباني لضمان حدود نظيفة تدوم طويلاً.',
      en: 'A high-precision razor fade transitioning cleanly from zero around the mid-line into tailored length on top for a balanced, ultra-clean finish.',
    },
    faceShapes: [
      { ar: 'بيضاوي', en: 'Oval' },
      { ar: 'دائري', en: 'Round' },
      { ar: 'مربع', en: 'Square' },
    ],
    linkedServiceId: 'srv-skin-fade',
    durationMinutes: 45,
    price: 110,
    trending: true,
    tags: [{ ar: 'دقيق', en: 'Sharp' }, { ar: 'موس', en: 'Razor' }],
  },
  {
    id: 'low-taper',
    name: { ar: 'لو تيبر فيد', en: 'Low Taper' },
    category: 'haircuts',
    image: '/images/style-low-taper.webp',
    shortDesc: {
      ar: 'تدرج ناعم حول السوالف ومؤخرة الرقبة',
      en: 'Clean temple and neckline taper with natural volume',
    },
    fullDesc: {
      ar: 'خيار راقٍ يحافظ على امتلاء الشعر في الجوانب والأعلى، مع تنظيف وتدرج أنيق عند السوالف وأسفل الرقبة فقط لمظهر أنيق وطبيعي.',
      en: 'An understated editorial silhouette that preserves natural fullness while tightening only the temples and nape with surgical softness.',
    },
    faceShapes: [
      { ar: 'بيضاوي', en: 'Oval' },
      { ar: 'مستطيل', en: 'Oblong' },
      { ar: 'قلب', en: 'Heart' },
    ],
    linkedServiceId: 'srv-signature-cut',
    durationMinutes: 30,
    price: 90,
    trending: true,
    tags: [{ ar: 'أنيق', en: 'Clean' }, { ar: 'طبيعي', en: 'Natural' }],
  },
  {
    id: 'buzz-cut',
    name: { ar: 'باز كات احترافي', en: 'Precision Buzz Cut' },
    category: 'haircuts',
    image: '/images/style-buzz-cut.webp',
    shortDesc: {
      ar: 'قصة قصيرة جداً مع تحديد هندسي حاد',
      en: 'Architectural short buzz with razor-crisp hairline',
    },
    fullDesc: {
      ar: 'بساطة فاخرة تعتمد على دقة تحديد الجبهة والصدغين وتدرج السوالف، مثالية لمن يبحث عن إطلالة واثقة ومرتبة دون عناء تصفيف.',
      en: 'Minimalist confidence defined by geometric hairline alignment and a subtle temple fade. Effortless, bold, and refined.',
    },
    faceShapes: [
      { ar: 'مربع', en: 'Square' },
      { ar: 'بيضاوي', en: 'Oval' },
      { ar: 'ماسي', en: 'Diamond' },
    ],
    linkedServiceId: 'srv-signature-cut',
    durationMinutes: 30,
    price: 90,
    trending: true,
    tags: [{ ar: 'سريع', en: 'Sharp' }, { ar: 'كلاسيكي', en: 'Minimal' }],
  },
  {
    id: 'slick-back',
    name: { ar: 'سليك باك كلاسيكي', en: 'Classic Slick Back' },
    category: 'haircuts',
    image: '/images/style-slick-back.webp',
    shortDesc: {
      ar: 'تمشيط للخلف بلمعة هادئة وجوانب متدرجة',
      en: 'Swept-back satin finish with tailored tapered sides',
    },
    fullDesc: {
      ar: 'إطلالة الجنتلمان الكلاسيكية بلمسة عصرية: شعر متوسط الطول ممشط للخلف باستخدام بوماد مائي فاخر، مع جوانب مقصوصة بالمقص لتوازن مثالي.',
      en: 'Timeless gentleman elegance executed with scissor-over-comb balance and finished with water-based satin pomade for lasting hold.',
    },
    faceShapes: [
      { ar: 'بيضاوي', en: 'Oval' },
      { ar: 'مربع', en: 'Square' },
    ],
    linkedServiceId: 'srv-scissor-cut',
    durationMinutes: 45,
    price: 120,
    trending: true,
    tags: [{ ar: 'فاخر', en: 'Gentleman' }, { ar: 'رسمي', en: 'Formal' }],
  },
  {
    id: 'executive-scissor',
    name: { ar: 'قصة تنفيذية بالمقص', en: 'Executive Scissor Cut' },
    category: 'haircuts',
    image: '/images/style-executive-scissor.webp',
    shortDesc: {
      ar: 'تشكيل كامل بالمقص مع فرق جانبي متوازن',
      en: 'All-scissor bespoke tailoring with refined side part',
    },
    fullDesc: {
      ar: 'تجربة تفصيل كاملة للشعر باستخدام المقص فقط بما يتوافق مع اتجاه نمو الشعر وكثافته، تمنحك مظهراً تنفيذياً متقناً يدوم حتى عند نمو الشعر.',
      en: 'Bespoke all-scissor craftsmanship contoured to your natural growth patterns so your haircut grows out cleanly week after week.',
    },
    faceShapes: [
      { ar: 'الكل', en: 'All Shapes' },
    ],
    linkedServiceId: 'srv-scissor-cut',
    durationMinutes: 45,
    price: 120,
    trending: false,
    tags: [{ ar: 'مقص يدوي', en: 'Hand Scissored' }],
  },
  {
    id: 'beard-sculpt',
    name: { ar: 'نحت اللحية الملكي', en: 'Royal Beard Sculpt' },
    category: 'beard',
    image: '/images/style-beard-sculpt.webp',
    shortDesc: {
      ar: 'تدرج كثافة اللحية مع منشفة بخار وزيت أرغان',
      en: 'Precision razor cheek lines, hot towel & beard oil',
    },
    fullDesc: {
      ar: 'تشكيل هندسي للحية والشارب بما يناسب خط الفك، يتبعه كمادات بخار دافئة وتحديد دقيق بالموس وترطيب بزيوت طبيعية فاخرة.',
      en: 'Architectural beard shaping tailored to your jawline, completed with an aromatic steamed towel, straight-razor finish, and botanical beard oil.',
    },
    faceShapes: [
      { ar: 'الكل', en: 'All Shapes' },
    ],
    linkedServiceId: 'srv-royal-beard',
    durationMinutes: 30,
    price: 75,
    trending: true,
    tags: [{ ar: 'بخار دافئ', en: 'Hot Towel' }, { ar: 'موس', en: 'Razor' }],
  },
  {
    id: 'vip-ritual',
    name: { ar: 'طقس أوبسيديان VIP', en: 'Obsidian VIP Ritual' },
    category: 'vip',
    image: '/images/style-vip-ritual.webp',
    shortDesc: {
      ar: 'باقة كاملة تشمل الشعر واللحية والبخار وتنظيف البشرة',
      en: 'Full haircut, royal beard, steam facial & scalp massage',
    },
    fullDesc: {
      ar: 'جلسة الاسترخاء والعناية القصوى في جرومر: قصة شعر متكاملة، نحت لحية ملكي، ماسك الفحم المنشط، جلسة بخار، ومساج مريح للرأس والكتفين مع ضيافة خاصة.',
      en: 'Our flagship 90-minute grooming immersion combining a bespoke haircut, royal beard sculpt, charcoal detox mask, hot towel steam, and scalp massage.',
    },
    faceShapes: [
      { ar: 'الكل', en: 'All Shapes' },
    ],
    linkedServiceId: 'srv-vip-obsidian',
    durationMinutes: 90,
    price: 260,
    trending: false,
    tags: [{ ar: 'تجربة كاملة', en: 'Full Experience' }, { ar: 'VIP', en: 'VIP' }],
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'srv-signature-cut',
    name: { ar: 'قصة شعر سيغنتشر', en: 'Signature Haircut' },
    category: 'haircuts',
    image: '/images/style-low-taper.webp',
    shortDesc: {
      ar: 'استشارة، غسيل، قصة دقيقة، وتصفيف احترافي',
      en: 'Consultation, wash, tailored cut & matte finish styling',
    },
    fullDesc: {
      ar: 'تتضمن استشارة شخصية لتحديد الأنسب لشكل الوجه، غسيل شعر بشامبو فاخر، قص دقيق وتحديد الرقبة، ثم تصفيف نهائي بالمنتجات المناسبة.',
      en: 'Includes personal face-shape consultation, invigorating wash, precision cut, clean neck taper, and editorial styling.',
    },
    durationMinutes: 30,
    price: 90,
    popular: true,
    includes: [
      { ar: 'استشارة مخصصة', en: 'Consultation' },
      { ar: 'غسيل وتجفيف', en: 'Wash & Blow-dry' },
      { ar: 'تصفيف فاخر', en: 'Styling' },
    ],
  },
  {
    id: 'srv-skin-fade',
    name: { ar: 'سكن فيد بالموس', en: 'Precision Skin Fade' },
    category: 'skin-fade',
    image: '/images/style-mid-fade.webp',
    shortDesc: {
      ar: 'تدرج سلس من الصفر بالموس مع تحديد الجبهة',
      en: 'Zero-gap razor gradient fade with sharp line-up',
    },
    fullDesc: {
      ar: 'تدرج احترافي من الصفر باستخدام أحدث ماكينات الفيد والشيفير الياباني، مع دمج فائق النعومة وتصفيف علوي.',
      en: 'Master-level zero fade executed with micro-foil shavers and seamless scissor blending on top.',
    },
    durationMinutes: 45,
    price: 110,
    popular: true,
    includes: [
      { ar: 'تدرج من الصفر', en: 'Zero Foil Fade' },
      { ar: 'تحديد بالموس', en: 'Razor Line-up' },
      { ar: 'غسيل وتصفيف', en: 'Wash & Style' },
    ],
  },
  {
    id: 'srv-scissor-cut',
    name: { ar: 'قصة تنفيذية بالمقص', en: 'Executive Scissor Cut' },
    category: 'haircuts',
    image: '/images/style-executive-scissor.webp',
    shortDesc: {
      ar: 'قص يدوي متقن بالكامل للشعر المتوسط والطويل',
      en: '100% bespoke scissor tailoring for medium & long hair',
    },
    fullDesc: {
      ar: 'عمل فني دقيق بالمقص الياباني يمنح الشعر توازناً وكثافة طبيعية ويبقى مرتباً لفترة أطول.',
      en: 'Hand-scissored tailoring shaped carefully to your head structure for timeless balance and effortless grow-out.',
    },
    durationMinutes: 45,
    price: 120,
    includes: [
      { ar: 'مقص ياباني بالكامل', en: 'All-Scissor Craft' },
      { ar: 'مساج سريع للفروة', en: 'Quick Scalp Massage' },
    ],
  },
  {
    id: 'srv-royal-beard',
    name: { ar: 'تحديد ونحت اللحية الملكي', en: 'Royal Beard Sculpt & Hot Towel' },
    category: 'beard',
    image: '/images/style-beard-sculpt.webp',
    shortDesc: {
      ar: 'تشذيب وتحديد بالموس مع كمادات بخار وزيت لحية',
      en: 'Geometric sculpting, steamed towels, straight razor & oil',
    },
    fullDesc: {
      ar: 'نحت دقيق للحية والشارب بما يبرز ملامح الفك، تليها كمادات ساخنة لفتح المسام وحلاقة ناعمة وترطيب ببلسم عضوي.',
      en: 'Symmetrical beard shaping paired with aromatic hot towels, crisp cheek-line razor detailing, and nourishing botanical oil.',
    },
    durationMinutes: 30,
    price: 75,
    popular: true,
    includes: [
      { ar: 'منشفة بخار', en: 'Hot Towel Steam' },
      { ar: 'تحديد موس ناعم', en: 'Straight Razor' },
      { ar: 'زيت أرغان فاخر', en: 'Beard Oil Finish' },
    ],
  },
  {
    id: 'srv-express-shave',
    name: { ar: 'حلاقة تقليدية بالمنشفة الساخنة', en: 'Traditional Hot-Towel Shave' },
    category: 'beard',
    image: '/images/style-beard-sculpt.webp',
    shortDesc: {
      ar: 'حلاقة ناعمة كاملة بالموس مع كمادات دافئة وباردة',
      en: 'Full close razor shave with hot & cold towel ritual',
    },
    fullDesc: {
      ar: 'حلاقة كلاسيكية فائقة النعومة باستخدام رغوة الصندل الغنية وموس حاد مع كمادات باردة لتهدئة البشرة بعد الحلاقة.',
      en: 'A soothing close shave using rich sandalwood lather, dual passes with a fresh blade, and chilled calming compress.',
    },
    durationMinutes: 30,
    price: 70,
  },
  {
    id: 'srv-cut-beard-duo',
    name: { ar: 'باقة الشعر واللحية المتكاملة', en: 'Haircut & Beard Duo' },
    category: 'vip',
    image: '/images/style-textured-crop.webp',
    shortDesc: {
      ar: 'قصة شعر أو فيد + نحت اللحية الملكي بسعر مخفض',
      en: 'Signature cut or skin fade paired with royal beard sculpt',
    },
    fullDesc: {
      ar: 'الباقة الأكثر طلباً في جرومر: تجمع بين القصة المثالية أو السكن فيد مع العناية الكاملة باللحية وكمادات البخار.',
      en: 'Our most booked combination delivering a crisp haircut or skin fade alongside the full royal beard experience.',
    },
    durationMinutes: 60,
    price: 155,
    popular: true,
    includes: [
      { ar: 'قصة شعر / فيد', en: 'Haircut or Fade' },
      { ar: 'نحت لحية ملكي', en: 'Royal Beard' },
      { ar: 'غسيل وتصفيف', en: 'Wash & Style' },
    ],
  },
  {
    id: 'srv-vip-obsidian',
    name: { ar: 'تجربة أوبسيديان VIP الكاملة', en: 'The Obsidian VIP Package' },
    category: 'vip',
    image: '/images/style-vip-ritual.webp',
    shortDesc: {
      ar: 'شعر + لحية + تنظيف بشرة بالفحم + مساج رأس وكتفين',
      en: 'Cut, beard sculpt, charcoal facial, steam & scalp massage',
    },
    fullDesc: {
      ar: 'جلسة فاخرة متكاملة لمدة 90 دقيقة تمنحك مظهراً متجدداً بالكامل مع ضيافة قهوة مختصة أو شاي فاخر.',
      en: 'A 90-minute signature transformation featuring haircut, beard ritual, purifying charcoal facial, steam therapy, and espresso hospitality.',
    },
    durationMinutes: 90,
    price: 260,
    popular: true,
    includes: [
      { ar: 'قصة شعر + لحية', en: 'Cut & Beard' },
      { ar: 'تنظيف بشرة عميق', en: 'Charcoal Facial' },
      { ar: 'مساج رأس وكتفين', en: 'Head & Shoulder Massage' },
      { ar: 'ضيافة خاصة', en: 'Specialty Drink' },
    ],
  },
  {
    id: 'srv-charcoal-facial',
    name: { ar: 'تنظيف بشرة بالفحم والبخار', en: 'Charcoal Detox Facial' },
    category: 'skincare',
    image: '/images/style-vip-ritual.webp',
    shortDesc: {
      ar: 'بخار لطيف، تقشير، ماسك الفحم الأسود وترطيب عميق',
      en: 'Steam opening, exfoliation, black charcoal mask & hydration',
    },
    fullDesc: {
      ar: 'ينقي المسام ويزيل الدهون الزائدة والشوائب ويترك البشرة منتعشة ومشرقة بتقنية مناسبة لبشرة الرجال.',
      en: 'Draws out impurities, softens tired skin, and restores a healthy matte glow formulated specifically for men’s skin.',
    },
    durationMinutes: 30,
    price: 95,
    includes: [
      { ar: 'تفتيح بالبخار', en: 'Steam Therapy' },
      { ar: 'ماسك الفحم', en: 'Charcoal Mask' },
      { ar: 'سيروم مرطب', en: 'Hydrating Serum' },
    ],
  },
  {
    id: 'srv-eye-recovery',
    name: { ar: 'جلسة نضارة البشرة والعيون', en: 'Express Glow & Eye Recovery' },
    category: 'skincare',
    image: '/images/style-vip-ritual.webp',
    shortDesc: {
      ar: 'لصقات كولاجين للعين مع تقشير خفيف ومساج بارد',
      en: 'Cooling eye patches, gentle scrub & revitalizing mist',
    },
    fullDesc: {
      ar: 'مثالية قبل المناسبات والاجتماعات المهمة لإزالة آثار الإرهاق ومنح الوجه مظهر الحيوية خلال 30 دقيقة.',
      en: 'The ideal pre-event refresh reducing under-eye puffiness and fatigue in just 30 focused minutes.',
    },
    durationMinutes: 30,
    price: 85,
  },
  {
    id: 'srv-kids-cut',
    name: { ar: 'قصة أطفال أنيقة', en: 'Junior Gentleman Cut' },
    category: 'kids',
    image: '/images/style-buzz-cut.webp',
    shortDesc: {
      ar: 'حلاقة مريحة ولطيفة للأطفال حتى 12 عاماً',
      en: 'Patient, crisp grooming for young gentlemen up to age 12',
    },
    fullDesc: {
      ar: 'تعامل لطيف وأجواء مريحة مع قصة مرتبة وعصرية تلائم طبيعة شعر الطفل وتسهل تصفيفه.',
      en: 'Relaxed, patient attention resulting in a clean, easy-to-style haircut kids and parents love.',
    },
    durationMinutes: 30,
    price: 60,
  },
];

export const BARBERS: Barber[] = [
  {
    id: 'barber-tariq',
    name: { ar: 'طارق المنصور', en: 'Tariq Al-Mansour' },
    title: { ar: 'كبير خبراء الفيد', en: 'Master Fade Director' },
    specialty: { ar: 'سكن فيد وتكستشرد كروب', en: 'Skin Fade & Textured Crop' },
    specialtyTag: 'skin-fade',
    branchIds: ['olaya', 'hittin'],
    avatar: '/images/barber-1.webp',
    bio: {
      ar: 'أكثر من 10 سنوات خبرة في التدرجات الحادة والقصات العصرية المستوحاة من صالونات لندن ودبي، مع دقة متناهية في رسم الحدود.',
      en: 'Over 10 years specializing in razor-sharp gradients and modern European textured crops, trained in London and Dubai.',
    },
    experienceYears: 10,
    rating: 4.9,
    reviewCount: 214,
    languages: [
      { ar: 'العربية', en: 'Arabic' },
      { ar: 'الإنجليزية', en: 'English' },
    ],
    workingDays: [0, 1, 2, 3, 4, 5, 6],
    shiftStart: '10:00',
    shiftEnd: '23:00',
    breakSlots: ['14:00', '14:30'],
    portfolio: [
      '/images/style-textured-crop.webp',
      '/images/style-mid-fade.webp',
      '/images/style-low-taper.webp',
    ],
    featured: true,
    reviews: [
      {
        id: 'rev-t1',
        author: { ar: 'سلطان العتيبي', en: 'Sultan Al-Otaibi' },
        rating: 5,
        date: '2026-12-20',
        serviceName: { ar: 'سكن فيد بالموس', en: 'Precision Skin Fade' },
        comment: {
          ar: 'أفضل تدرج فيد جربته في الرياض، دقيق جداً ويفهم المطلوب من أول مرة.',
          en: 'Best skin fade in Riyadh. Incredible blending precision and zero rush.',
        },
      },
      {
        id: 'rev-t2',
        author: { ar: 'فهد الشمري', en: 'Fahad Al-Shammari' },
        rating: 5,
        date: '2026-12-14',
        serviceName: { ar: 'باقة الشعر واللحية', en: 'Haircut & Beard Duo' },
        comment: {
          ar: 'التزام بالمواعيد وأسلوب راقٍ، النتيجة دايماً فوق التوقعات.',
          en: 'Always on time, calm atmosphere, and consistently sharp results.',
        },
      },
    ],
  },
  {
    id: 'barber-karim',
    name: { ar: 'كريم حداد', en: 'Karim Haddad' },
    title: { ar: 'أخصائي اللحية والموس', en: 'Beard & Razor Specialist' },
    specialty: { ar: 'نحت اللحية والحلاقة بالبخار', en: 'Royal Beard & Hot Towel' },
    specialtyTag: 'beard',
    branchIds: ['olaya'],
    avatar: '/images/barber-2.webp',
    bio: {
      ar: 'متخصص في نحت اللحى الكلاسيكية وتحديد الخطوط الهندسية الدقيقة بالموس الياباني مع طقوس البخار الدافئ.',
      en: 'Dedicated artisan in architectural beard sculpting, jawline balancing, and classic straight-razor hot-towel rituals.',
    },
    experienceYears: 11,
    rating: 4.9,
    reviewCount: 186,
    languages: [
      { ar: 'العربية', en: 'Arabic' },
      { ar: 'الإنجليزية', en: 'English' },
      { ar: 'الفرنسية', en: 'French' },
    ],
    workingDays: [0, 1, 2, 3, 4, 6],
    shiftStart: '11:00',
    shiftEnd: '23:00',
    breakSlots: ['15:00', '15:30'],
    portfolio: [
      '/images/style-beard-sculpt.webp',
      '/images/style-slick-back.webp',
      '/images/style-vip-ritual.webp',
    ],
    featured: true,
    reviews: [
      {
        id: 'rev-k1',
        author: { ar: 'ماجد الدوسري', en: 'Majed Al-Dosari' },
        rating: 5,
        date: '2026-12-22',
        serviceName: { ar: 'تحديد ونحت اللحية الملكي', en: 'Royal Beard Sculpt' },
        comment: {
          ar: 'تحديد اللحية خيالي والمنشفة الساخنة مع الزيت تعطي استرخاء تام.',
          en: 'Flawless symmetry on the beard and the steamed towel ritual feels incredible.',
        },
      },
      {
        id: 'rev-k2',
        author: { ar: 'ناصر القحطاني', en: 'Nasser Al-Qahtani' },
        rating: 4.8,
        date: '2026-12-10',
        serviceName: { ar: 'سليك باك كلاسيكي', en: 'Classic Slick Back' },
        comment: {
          ar: 'شغل احترافي ونظيف جداً، أنصح فيه لأصحاب اللحى الطويلة.',
          en: 'True master with a razor. My go-to barber for beard maintenance.',
        },
      },
    ],
  },
  {
    id: 'barber-omar',
    name: { ar: 'عمر الحربي', en: 'Omar Al-Harbi' },
    title: { ar: 'خبير القصات التنفيذية', en: 'Executive Scissor Master' },
    specialty: { ar: 'القص بالمقص والسليك باك', en: 'Scissor Cuts & Slick Back' },
    specialtyTag: 'haircuts',
    branchIds: ['olaya', 'hittin'],
    avatar: '/images/barber-3.webp',
    bio: {
      ar: 'مختص في القصات الكلاسيكية والتنفيذية باستخدام المقص فقط للشعر المتوسط والطويل، يمنحك إطلالة أنيقة تدوم أسابيع.',
      en: 'Focused on tailored all-scissor cuts and classic gentleman silhouettes engineered to grow out impeccably.',
    },
    experienceYears: 9,
    rating: 4.8,
    reviewCount: 149,
    languages: [
      { ar: 'العربية', en: 'Arabic' },
      { ar: 'الإنجليزية', en: 'English' },
    ],
    workingDays: [0, 2, 3, 4, 5, 6],
    shiftStart: '10:00',
    shiftEnd: '22:00',
    breakSlots: ['13:30', '14:00'],
    portfolio: [
      '/images/style-executive-scissor.webp',
      '/images/style-slick-back.webp',
      '/images/style-low-taper.webp',
    ],
    featured: true,
    reviews: [
      {
        id: 'rev-o1',
        author: { ar: 'عبدالرحمن السبيعي', en: 'Abdulrahman Al-Subaie' },
        rating: 5,
        date: '2026-12-18',
        serviceName: { ar: 'قصة تنفيذية بالمقص', en: 'Executive Scissor Cut' },
        comment: {
          ar: 'فنان في المقص، أول مرة أطلع بقصة مرتبة حتى بعد ٣ أسابيع.',
          en: 'Rare scissor control. The cut still holds its exact shape three weeks later.',
        },
      },
    ],
  },
  {
    id: 'barber-youssef',
    name: { ar: 'يوسف نصار', en: 'Youssef Nassar' },
    title: { ar: 'مصمم القصات العصرية', en: 'Modern Style Architect' },
    specialty: { ar: 'لو تيبر، باز كات، تكستشر', en: 'Low Taper, Buzz & Crop' },
    specialtyTag: 'skin-fade',
    branchIds: ['hittin'],
    avatar: '/images/barber-4.webp',
    bio: {
      ar: 'يواكب أحدث صيحات الحلاقة الشبابية العالمية، يتميز بسرعة الإتقان واختيار القصة الأنسب لشكل الوجه وكثافة الشعر.',
      en: 'Brings global streetwear grooming energy with sharp geometric line-ups, low tapers, and effortless modern texture.',
    },
    experienceYears: 6,
    rating: 4.7,
    reviewCount: 112,
    languages: [
      { ar: 'العربية', en: 'Arabic' },
      { ar: 'الإنجليزية', en: 'English' },
    ],
    workingDays: [0, 1, 2, 4, 5, 6],
    shiftStart: '12:00',
    shiftEnd: '23:00',
    breakSlots: ['16:00', '16:30'],
    portfolio: [
      '/images/style-buzz-cut.webp',
      '/images/style-textured-crop.webp',
      '/images/style-mid-fade.webp',
    ],
    reviews: [
      {
        id: 'rev-y1',
        author: { ar: 'خالد المطيري', en: 'Khalid Al-Mutairi' },
        rating: 4.8,
        date: '2026-12-21',
        serviceName: { ar: 'لو تيبر فيد', en: 'Low Taper' },
        comment: {
          ar: 'يوسف ذوقه ممتاز واقترح علي قصة ناسبت وجهي جداً.',
          en: 'Great eye for face proportions and super clean taper detail.',
        },
      },
    ],
  },
  {
    id: 'barber-faisal',
    name: { ar: 'فيصل العتيبي', en: 'Faisal Al-Otaibi' },
    title: { ar: 'مدير تجربة VIP', en: 'VIP Grooming Director' },
    specialty: { ar: 'باقات VIP والعناية بالبشرة', en: 'VIP Rituals & Skin Care' },
    specialtyTag: 'vip',
    branchIds: ['olaya', 'hittin'],
    avatar: '/images/barber-5.webp',
    bio: {
      ar: 'خبرة تمتد لـ 13 عاماً في تقديم تجارب العناية المتكاملة لكبار الشخصيات والمناسبات، يجمع بين دقة القص وهدوء الضيافة.',
      en: 'Thirteen years leading VIP grooming sessions for executives and special occasions, blending master barbering with restorative skincare.',
    },
    experienceYears: 13,
    rating: 5.0,
    reviewCount: 271,
    languages: [
      { ar: 'العربية', en: 'Arabic' },
      { ar: 'الإنجليزية', en: 'English' },
    ],
    workingDays: [0, 1, 2, 3, 4, 5, 6],
    shiftStart: '12:00',
    shiftEnd: '23:00',
    breakSlots: ['17:00', '17:30'],
    portfolio: [
      '/images/style-vip-ritual.webp',
      '/images/style-low-taper.webp',
      '/images/style-beard-sculpt.webp',
    ],
    featured: true,
    reviews: [
      {
        id: 'rev-f1',
        author: { ar: 'تركي البقمي', en: 'Turki Al-Buqami' },
        rating: 5,
        date: '2026-12-25',
        serviceName: { ar: 'تجربة أوبسيديان VIP', en: 'Obsidian VIP Package' },
        comment: {
          ar: 'تجربة خمس نجوم بكل معنى الكلمة. خصوصية، نظافة، واهتمام بأصغر تفصيلة.',
          en: 'Genuine five-star hospitality. Privacy, precision, and total relaxation from start to finish.',
        },
      },
      {
        id: 'rev-f2',
        author: { ar: 'سعد الجبر', en: 'Saad Al-Jabr' },
        rating: 5,
        date: '2026-12-12',
        serviceName: { ar: 'باقة الشعر واللحية', en: 'Haircut & Beard Duo' },
        comment: {
          ar: 'فيصل يتقن كل التفاصيل بدون استثناء، الحجز معه يستحق كل ريال.',
          en: 'Unmatched consistency and calm precision. Worth every single minute.',
        },
      },
    ],
  },
];

export const SHOP_REVIEWS: ShopReview[] = [
  {
    id: 'sr-1',
    author: { ar: 'عبدالعزيز الشهري', en: 'Abdulaziz Al-Shehri' },
    rating: 5,
    date: '2026-12-24',
    branchId: 'olaya',
    barberName: { ar: 'طارق المنصور', en: 'Tariq Al-Mansour' },
    comment: {
      ar: 'المكان فخم وهادئ، وفكرة عرض الأوقات المتاحة والمشغولة لحظياً وفرت علي الكثير من الانتظار.',
      en: 'Sleek dark lounge with zero waiting. Seeing live available vs. booked slots makes scheduling effortless.',
    },
  },
  {
    id: 'sr-2',
    author: { ar: 'راشد الماجد', en: 'Rashed Al-Majed' },
    rating: 5,
    date: '2026-12-21',
    branchId: 'olaya',
    barberName: { ar: 'فيصل العتيبي', en: 'Faisal Al-Otaibi' },
    comment: {
      ar: 'تجربة أوبسيديان VIP لا تُقارن. تنظيف البشرة والمنشفة الساخنة مع القهوة المختصة مستوى عالمي.',
      en: 'The Obsidian VIP Package is world-class. Hot towels, charcoal detox, and impeccable fade.',
    },
  },
  {
    id: 'sr-3',
    author: { ar: 'وليد الغامدي', en: 'Waleed Al-Ghamdi' },
    rating: 4.9,
    date: '2026-12-19',
    branchId: 'hittin',
    barberName: { ar: 'يوسف نصار', en: 'Youssef Nassar' },
    comment: {
      ar: 'النظافة والأدوات المعقمة تعطي ثقة كاملة، والقصة طلعت مطابقة للصورة المرجعية.',
      en: 'Spotless tools and great attention to detail. Matched my reference style down to the texture.',
    },
  },
  {
    id: 'sr-4',
    author: { ar: 'بدر العنزي', en: 'Badr Al-Anazi' },
    rating: 5,
    date: '2026-12-16',
    branchId: 'olaya',
    barberName: { ar: 'كريم حداد', en: 'Karim Haddad' },
    comment: {
      ar: 'كريم أفضل من يضبط اللحية بدون مبالغة. الدقة في التحديد والالتزام بالوقت ممتازان.',
      en: 'Karim’s beard symmetry is unmatched. Smooth straight-razor finish without irritation.',
    },
  },
];

export const FAQS: FAQItem[] = [
  {
    id: 'faq-1',
    question: {
      ar: 'كيف يتم تحديث الأوقات المتاحة والمشغولة؟',
      en: 'How are available and booked time slots updated?',
    },
    answer: {
      ar: 'جميع الأوقات مرتبطة لحظياً بجدول كل حلاق. فور تأكيد حجزك يُقفل الوقت مباشرة كـ "مشغول"، وإذا ألغيت الموعد يُحرر الوقت تلقائياً ليعود متاحاً للآخرين.',
      en: 'Every slot reflects live barber schedules. Confirming a booking locks the slot immediately as Booked, and cancelling releases it back to Available right away.',
    },
  },
  {
    id: 'faq-2',
    question: {
      ar: 'هل يمكنني حجز أكثر من خدمة في نفس الموعد؟',
      en: 'Can I combine multiple services in one appointment?',
    },
    answer: {
      ar: 'نعم بالتأكيد. يقوم النظام تلقائياً بجمع المدة المطلوبة (مثلاً 60 دقيقة للشعر واللحية) ويحجب أي وقت لا يكفي لتغطية المدة كاملةً بشكل متواصل.',
      en: 'Yes. The booking engine automatically totals your duration (e.g. 60 min for Haircut + Beard) and prevents selecting slots right before an existing booking when there is not enough continuous time.',
    },
  },
  {
    id: 'faq-3',
    question: {
      ar: 'ما هي سياسة الإلغاء أو إعادة الجدولة؟',
      en: 'What is the cancellation and reschedule policy?',
    },
    answer: {
      ar: 'يمكنك تعديل موعدك أو إلغاؤه مجاناً من قسم "حجوزاتي" قبل موعد الحضور بساعتين على الأقل.',
      en: 'You can reschedule or cancel free of charge directly from "My Bookings" at least 2 hours prior to your visit.',
    },
  },
  {
    id: 'faq-4',
    question: {
      ar: 'ما هي وسائل الدفع المتوفرة في الصالون؟',
      en: 'Which payment methods are accepted?',
    },
    answer: {
      ar: 'نوفر الدفع في الصالون نقداً أو عبر مدى وApple Pay وبطاقات الائتمان، مع خيار معاينة الدفع الإلكتروني أثناء الحجز.',
      en: 'We accept Cash, Mada, Apple Pay, and major cards at the lounge, plus an online payment preview option during booking.',
    },
  },
];

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'عبدالله السديري',
  phone: '+966 55 412 8890',
  memberTier: { ar: 'عضو بلاك VIP', en: 'Obsidian Black Member' },
  visitsCount: 7,
};

export const generateInitialSeedBookings = (): Booking[] => {
  const today = getTodayLocal();
  const tomorrow = addDays(today, 1);
  const dayAfter = addDays(today, 2);
  const fiveDaysAgo = addDays(today, -5);
  const nowIso = new Date().toISOString();

  return [
    // Personal User Bookings (visible in "My Bookings")
    {
      id: 'bk-user-upcoming-1',
      refCode: '#GRM-8421',
      branchId: 'olaya',
      barberId: 'barber-tariq',
      serviceIds: ['srv-cut-beard-duo'],
      styleId: 'textured-crop',
      date: tomorrow,
      startTime: '18:00',
      durationMinutes: 60,
      totalPrice: 155,
      customerName: 'عبدالله السديري',
      customerPhone: '+966 55 412 8890',
      notes: 'فيد متوسط من الجوانب والحفاظ على طول الشعر من الأعلى',
      paymentMethod: 'shop',
      status: 'upcoming',
      isSeedSystemBooking: false,
      createdAt: nowIso,
    },
    {
      id: 'bk-user-completed-1',
      refCode: '#GRM-7194',
      branchId: 'olaya',
      barberId: 'barber-faisal',
      serviceIds: ['srv-vip-obsidian'],
      styleId: 'vip-ritual',
      date: fiveDaysAgo,
      startTime: '20:00',
      durationMinutes: 90,
      totalPrice: 260,
      customerName: 'عبدالله السديري',
      customerPhone: '+966 55 412 8890',
      notes: 'تجربة ممتازة مع ضيافة إسبريسو',
      paymentMethod: 'online_preview',
      status: 'completed',
      isSeedSystemBooking: false,
      createdAt: nowIso,
    },

    // System Seed Bookings — TODAY (creates rich live Available vs Booked/Busy contrast across ALL barbers!)
    // Tariq (10:00-23:00, break 14:00-14:30)
    { id: 'sys-t-1', refCode: '#GRM-3101', branchId: 'olaya', barberId: 'barber-tariq', serviceIds: ['srv-skin-fade'], date: today, startTime: '10:30', durationMinutes: 60, totalPrice: 110, customerName: 'سعود الدوسري', customerPhone: '+966 50 111 2201', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-t-2', refCode: '#GRM-3102', branchId: 'olaya', barberId: 'barber-tariq', serviceIds: ['srv-signature-cut'], date: today, startTime: '12:30', durationMinutes: 30, totalPrice: 90, customerName: 'محمد الشهري', customerPhone: '+966 50 111 2202', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-t-3', refCode: '#GRM-3103', branchId: 'olaya', barberId: 'barber-tariq', serviceIds: ['srv-cut-beard-duo'], date: today, startTime: '16:00', durationMinutes: 60, totalPrice: 155, customerName: 'فهد القحطاني', customerPhone: '+966 50 111 2203', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-t-4', refCode: '#GRM-3104', branchId: 'olaya', barberId: 'barber-tariq', serviceIds: ['srv-royal-beard'], date: today, startTime: '19:00', durationMinutes: 30, totalPrice: 75, customerName: 'عادل الحارثي', customerPhone: '+966 50 111 2204', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-t-5', refCode: '#GRM-3105', branchId: 'olaya', barberId: 'barber-tariq', serviceIds: ['srv-cut-beard-duo'], date: today, startTime: '20:30', durationMinutes: 60, totalPrice: 155, customerName: 'تركي السبيعي', customerPhone: '+966 50 111 2205', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },

    // Karim (11:00-23:00, break 15:00-15:30)
    { id: 'sys-k-1', refCode: '#GRM-3201', branchId: 'olaya', barberId: 'barber-karim', serviceIds: ['srv-royal-beard'], date: today, startTime: '11:30', durationMinutes: 30, totalPrice: 75, customerName: 'وليد العنزي', customerPhone: '+966 50 222 3301', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-k-2', refCode: '#GRM-3202', branchId: 'olaya', barberId: 'barber-karim', serviceIds: ['srv-cut-beard-duo'], date: today, startTime: '13:00', durationMinutes: 60, totalPrice: 155, customerName: 'يزيد البقمي', customerPhone: '+966 50 222 3302', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-k-3', refCode: '#GRM-3203', branchId: 'olaya', barberId: 'barber-karim', serviceIds: ['srv-express-shave'], date: today, startTime: '17:30', durationMinutes: 30, totalPrice: 70, customerName: 'حمد الزهراني', customerPhone: '+966 50 222 3303', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-k-4', refCode: '#GRM-3204', branchId: 'olaya', barberId: 'barber-karim', serviceIds: ['srv-cut-beard-duo'], date: today, startTime: '19:30', durationMinutes: 60, totalPrice: 155, customerName: 'صالح الغامدي', customerPhone: '+966 50 222 3304', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },

    // Omar (10:00-22:00, break 13:30-14:00)
    { id: 'sys-o-1', refCode: '#GRM-3301', branchId: 'olaya', barberId: 'barber-omar', serviceIds: ['srv-scissor-cut'], date: today, startTime: '10:00', durationMinutes: 60, totalPrice: 120, customerName: 'أحمد العسيري', customerPhone: '+966 50 333 4401', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-o-2', refCode: '#GRM-3302', branchId: 'olaya', barberId: 'barber-omar', serviceIds: ['srv-signature-cut'], date: today, startTime: '15:30', durationMinutes: 30, totalPrice: 90, customerName: 'باسم الراجحي', customerPhone: '+966 50 333 4402', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-o-3', refCode: '#GRM-3303', branchId: 'olaya', barberId: 'barber-omar', serviceIds: ['srv-scissor-cut'], date: today, startTime: '18:30', durationMinutes: 60, totalPrice: 120, customerName: 'راكان العتيبي', customerPhone: '+966 50 333 4403', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },

    // Youssef (12:00-23:00, break 16:00-16:30)
    { id: 'sys-y-1', refCode: '#GRM-3401', branchId: 'hittin', barberId: 'barber-youssef', serviceIds: ['srv-skin-fade'], date: today, startTime: '12:30', durationMinutes: 60, totalPrice: 110, customerName: 'نواف المطيري', customerPhone: '+966 50 444 5501', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-y-2', refCode: '#GRM-3402', branchId: 'hittin', barberId: 'barber-youssef', serviceIds: ['srv-signature-cut'], date: today, startTime: '18:00', durationMinutes: 30, totalPrice: 90, customerName: 'زياد الحربي', customerPhone: '+966 50 444 5502', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-y-3', refCode: '#GRM-3403', branchId: 'hittin', barberId: 'barber-youssef', serviceIds: ['srv-cut-beard-duo'], date: today, startTime: '21:00', durationMinutes: 60, totalPrice: 155, customerName: 'هشام العمري', customerPhone: '+966 50 444 5503', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },

    // Faisal (12:00-23:00, break 17:00-17:30)
    { id: 'sys-f-1', refCode: '#GRM-3501', branchId: 'olaya', barberId: 'barber-faisal', serviceIds: ['srv-vip-obsidian'], date: today, startTime: '13:00', durationMinutes: 90, totalPrice: 260, customerName: 'خالد التميمي', customerPhone: '+966 50 555 6601', paymentMethod: 'online_preview', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-f-2', refCode: '#GRM-3502', branchId: 'olaya', barberId: 'barber-faisal', serviceIds: ['srv-vip-obsidian'], date: today, startTime: '19:00', durationMinutes: 90, totalPrice: 260, customerName: 'فيصل السلمان', customerPhone: '+966 50 555 6602', paymentMethod: 'online_preview', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },

    // TOMORROW system bookings
    { id: 'sys-tm-1', refCode: '#GRM-4101', branchId: 'olaya', barberId: 'barber-tariq', serviceIds: ['srv-skin-fade'], date: tomorrow, startTime: '11:00', durationMinutes: 60, totalPrice: 110, customerName: 'عمر الدوسري', customerPhone: '+966 50 666 7701', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-tm-2', refCode: '#GRM-4102', branchId: 'olaya', barberId: 'barber-karim', serviceIds: ['srv-royal-beard'], date: tomorrow, startTime: '16:30', durationMinutes: 30, totalPrice: 75, customerName: 'إبراهيم الصالح', customerPhone: '+966 50 666 7702', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-tm-3', refCode: '#GRM-4103', branchId: 'olaya', barberId: 'barber-faisal', serviceIds: ['srv-cut-beard-duo'], date: tomorrow, startTime: '20:00', durationMinutes: 60, totalPrice: 155, customerName: 'مشعل العبدالله', customerPhone: '+966 50 666 7703', paymentMethod: 'online_preview', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-tm-4', refCode: '#GRM-4104', branchId: 'hittin', barberId: 'barber-youssef', serviceIds: ['srv-skin-fade'], date: tomorrow, startTime: '17:00', durationMinutes: 60, totalPrice: 110, customerName: 'طلال المالكي', customerPhone: '+966 50 666 7704', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-tm-5', refCode: '#GRM-4105', branchId: 'olaya', barberId: 'barber-omar', serviceIds: ['srv-scissor-cut'], date: tomorrow, startTime: '14:30', durationMinutes: 60, totalPrice: 120, customerName: 'رامي القحطاني', customerPhone: '+966 50 666 7705', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },

    // Day after tomorrow
    { id: 'sys-da-1', refCode: '#GRM-5101', branchId: 'olaya', barberId: 'barber-tariq', serviceIds: ['srv-cut-beard-duo'], date: dayAfter, startTime: '15:00', durationMinutes: 60, totalPrice: 155, customerName: 'زياد السليم', customerPhone: '+966 50 777 8801', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
    { id: 'sys-da-2', refCode: '#GRM-5102', branchId: 'olaya', barberId: 'barber-faisal', serviceIds: ['srv-vip-obsidian'], date: dayAfter, startTime: '18:30', durationMinutes: 90, totalPrice: 260, customerName: 'محمد الرشيد', customerPhone: '+966 50 777 8802', paymentMethod: 'shop', status: 'upcoming', isSeedSystemBooking: true, createdAt: nowIso },
  ];
};

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: { ar: 'تذكير بموعدك القادم', en: 'Upcoming Appointment Reminder' },
    message: {
      ar: 'لديك حجز #GRM-8421 مع طارق المنصور غداً الساعة 6:00 مساءً.',
      en: 'Your booking #GRM-8421 with Tariq Al-Mansour is tomorrow at 6:00 PM.',
    },
    timestamp: '2026-12-29T20:00:00',
    read: false,
    type: 'reminder',
    targetTab: 'bookings',
  },
  {
    id: 'notif-2',
    title: { ar: 'باقة أوبسيديان VIP الجديدة', en: 'New Obsidian VIP Package' },
    message: {
      ar: 'استمتع بتجربة 90 دقيقة تشمل الفحم المنشط والمنشفة الساخنة وضيافة القهوة.',
      en: 'Experience 90 minutes of haircut, royal beard, charcoal detox & espresso.',
    },
    timestamp: '2026-12-29T14:30:00',
    read: false,
    type: 'system',
    targetTab: 'explore',
  },
];
