const AMHARIC_MONTHS = [
  'መስከረም',
  'ጥቅምት',
  'ኅዳር',
  'ታኅሣሥ',
  'ጥር',
  'የካቲት',
  'መጋቢት',
  'ሚያዝያ',
  'ግንቦት',
  'ሰኔ',
  'ሐምሌ',
  'ነሐሴ',
  'ጳጉሜን',
];

const AMHARIC_DAYS = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'];

const HIJRI_MONTHS_AR = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];

const HIJRI_DAYS_AR = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

function gregorianToJDN(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

function jdnToEthiopic(jdn) {
  const r = (jdn - 1723856) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  const year =
    4 * Math.floor((jdn - 1723856) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460);
  const month = Math.floor(n / 30) + 1;
  const day = (n % 30) + 1;
  return { year, month, day };
}

function gregorianToEthiopian(date) {
  const jdn = gregorianToJDN(date.getFullYear(), date.getMonth() + 1, date.getDate());
  return jdnToEthiopic(jdn);
}

function gregorianToHijri(date) {
  const jd = gregorianToJDN(date.getFullYear(), date.getMonth() + 1, date.getDate());

  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  let month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  if (month < 1) month = 1;
  if (month > 12) month = 12;
  return { year, month, day };
}

export function toISODate(value = new Date()) {
  const d = value instanceof Date ? value : new Date(value);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function monthKeyFromDate(value = new Date()) {
  return toISODate(value).slice(0, 7);
}

export function parseDate(value) {
  if (!value) return new Date();
  if (value instanceof Date) return value;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(value);
}

export function formatDateBundle(value = new Date()) {
  const date = parseDate(value);
  const iso = toISODate(date);
  const weekday = date.getDay();
  const eth = gregorianToEthiopian(date);
  const hijri = gregorianToHijri(date);
  const amharicDate = `${AMHARIC_DAYS[weekday]}፣ ${eth.day} ${AMHARIC_MONTHS[eth.month - 1]} ${eth.year} ዓ.ም.`;
  const arabicDate = `${HIJRI_DAYS_AR[weekday]}، ${hijri.day} ${HIJRI_MONTHS_AR[hijri.month - 1]} ${hijri.year} هـ`;
  return {
    iso,
    gregorian: date.toLocaleDateString('en-GB', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    monthKey: iso.slice(0, 7),
    amharicDate,
    arabicDate,
    amharicDay: AMHARIC_DAYS[weekday],
    ethiopian: eth,
    hijri,
  };
}

export function formatDisplayDate(value) {
  if (!value) return '—';
  const b = formatDateBundle(value);
  return `${b.amharicDate} · ${b.arabicDate} · ${b.iso}`;
}

export const SESSION_TIME = 'ከሰኞ እስከ ጁሙዓ - ከዐስር ሰላት በኋላ';

export const WEEKDAYS_AM = AMHARIC_DAYS;
