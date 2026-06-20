/** @deprecated Use `usePublicSportsMeta()` — sports come from API. */
export const SPORTS_LIST = [
  {
    name: 'Basketball',
    image:
      'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=600&q=80',
  },
  {
    name: 'Volleyball',
    image:
      'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=600&q=80',
  },
  {
    name: 'Tennis',
    image:
      'https://images.unsplash.com/photo-1622279457126-a79205a86012?w=600&q=80',
  },
  {
    name: 'Kho-Kho',
    image:
      'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=600&q=80',
  },
  {
    name: 'Kabaddi',
    image:
      'https://images.unsplash.com/photo-1574629810360-7abca9b57333?w=600&q=80',
  },
  {
    name: 'Handball',
    image:
      'https://images.unsplash.com/photo-1517466787929-bc90951fe097?w=600&q=80',
  },
  {
    name: 'Archery',
    image:
      'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=600&q=80',
  },
  {
    name: 'Rifle Shooting',
    image:
      'https://images.unsplash.com/photo-1595590423168-6649a0d7a55f?w=600&q=80',
  },
  {
    name: 'Judo – Karate',
    image:
      'https://images.unsplash.com/photo-1555597673-b21d5c935865?w=600&q=80',
  },
  {
    name: 'Boxing',
    image:
      'https://images.unsplash.com/photo-1549719386-74dfcf70f154?w=600&q=80',
  },
  {
    name: 'Swimming',
    image:
      'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=600&q=80',
  },
  {
    name: 'Squash',
    image:
      'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=600&q=80',
  },
] as const;

/** @deprecated Use `usePublicSportsMeta().names` — enquiry games from API. */
export const ENQUIRY_GAMES = [
  'SWIMMING',
  'JUDO',
  'SQUASH',
  'GYM',
  'TENNIS',
  'BASKETBALL',
  'ARCHERY',
  'YOGA',
  'SHOOTING',
  'SKATING',
  'BOXING',
  'ZUMBA',
  'CRICKET',
  'HORSE RIDING',
] as const;

export const SWIMMING_FEES = [
  { category: 'Student', monthly: 1700, quarterly: 4500, yearly: 12000 },
  { category: 'Adult', monthly: 2000, quarterly: 5400, yearly: 14000 },
  { category: 'Handicapped', monthly: 1000, quarterly: 2700, yearly: 6500 },
  { category: 'Senior Citizens', monthly: 1000, quarterly: 2700, yearly: 6500 },
] as const;

export const SWIMMING_TIMINGS = {
  morning: [
    '6:00 AM TO 6:45 AM',
    '6:50 AM TO 7:35 AM',
    '7:40 AM TO 8:25 AM',
    '8:30 AM TO 9:15 AM',
  ],
  evening: [
    '4:00 PM TO 4:45 PM',
    '4:50 PM TO 5:35 PM',
    '5:40 PM TO 6:25 PM',
    '6:30 PM TO 7:15 PM',
  ],
} as const;

export const GALLERY_IMAGES = [
  {
    src: 'https://images.unsplash.com/photo-1574629810360-7abca9b57333?w=800&q=80',
    alt: 'Kabaddi training',
  },
  {
    src: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&q=80',
    alt: 'Swimming pool',
  },
  {
    src: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800&q=80',
    alt: 'Archery range',
  },
  {
    src: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&q=80',
    alt: 'Basketball court',
  },
  {
    src: 'https://images.unsplash.com/photo-1622279457126-a79205a86012?w=800&q=80',
    alt: 'Tennis courts',
  },
] as const;

export const ABOUT_CONTENT = {
  title: 'About MPKG',
  subtitle: 'Maharana Pratap Khel Gaon Society — Udaipur\'s Sports Village',
  established: {
    title: 'Khelgaon ka safar — Udaipur se international manch tak',
    subtitle:
      'Chitrakoot Nagar mein 250 Bigha par bana yeh sports village Rajasthan ke khiladiyon ke liye ek nayi pehchaan ban raha hai.',
  },
  heroImage: {
    src: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=1200&q=80',
    alt: 'Maharana Pratap Khelgaon campus, Udaipur',
  },
  intro: [
    'Maharana Pratap Khelgaon (MPKG) Udaipur ke Chitrakoot Nagar mein sthapit ek vishal sports village hai jahan sarkar, samaj aur khiladi milkar rajya ke sports ecosystem ko majboot kar rahe hain. Yahan ka lakshya sirf maidan banana nahi — balki yuva talent ko structured training, regular competition aur international exposure dena hai.',
    'MPKG Society ka gathan Rajasthan State Sports Council ke vision ke anusaar kiya gaya hai. Society ka registration Registrar of Institutions, Udaipur ke paas complete hai aur campus ka vikas City Development Trust, Udaipur ki technical guidance mein ho raha hai.',
    '250 Bigha campus par aaj kai outdoor aur indoor disciplines ke liye dedicated facilities operational hain — swimming pool se lekar archery range, kabaddi, volleyball, tennis, judo-karate, boxing, skating aur roll ball tak. Saath hi ₹23 crore ke international-standard multipurpose indoor hall ka nirman bhi tezi se aage badh raha hai.',
  ],
  stats: [
    { value: '250 Bigha', label: 'Campus area in Chitrakoot Nagar' },
    { value: '₹23 Cr', label: 'Indoor multipurpose hall project' },
    { value: '20 KV', label: 'Solar power for self-sustaining campus' },
    { value: '12+', label: 'Sports disciplines on campus' },
  ],
  vision:
    'Udaipur ko ek aisa sports hub banana jahan har background ka yuva apni kshamta ko pehchaan sake, national aur international level par pratispardha kare, aur samaj ke liye garv ka karan bane.',
  mission:
    'Quality infrastructure, affordable coaching, transparent enrollment, regular tournaments aur community engagement ke madhyam se MPKG ko Rajasthan ke sabse trusted community sports destinations mein se ek banana.',
  timeline: [
    {
      year: '2010s',
      title: 'Land allotment & vision',
      description:
        'City Development Trust, Udaipur ne Rajasthan State Sports Council ke liye Chitrakoot Nagar mein 250 Bigha zameen allot ki. Isi ke saath Maharana Pratap Khelgaon ka concept Udaipur ke sports vikas ki disha tay karne laga.',
    },
    {
      year: 'Society formation',
      title: 'MPKG Society registered',
      description:
        'Maharana Pratap Khelgaon Society ka gathan hua aur sports activities ko vyavasthit roop se chalane ke liye society ko Registrar of Institutions, Udaipur ke under register kiya gaya.',
    },
    {
      year: 'Campus development',
      title: 'Outdoor facilities operational',
      description:
        'Handball, volleyball, kho-kho, synthetic tennis, basketball, squash, judo-karate, boxing, skating, roll ball, swimming pool aur archery range jaise facilities campus par develop kiye gaye. Khiladiyon ke liye training batches aur membership programmes shuru hue.',
    },
    {
      year: '2023',
      title: 'Indoor hall foundation stone',
      description:
        'Maananiya Mukhyamantri ke haathon international-level multipurpose indoor hall ki neev rakhi gayi — Rajasthan ka sabse bada indoor complex, jisme Pro Kabaddi, Volleyball, Basketball aur anya indoor sports host kiye ja sakenge.',
    },
    {
      year: 'Aaj',
      title: 'Growing sports ecosystem',
      description:
        'Archery academy, roll ball competitions, swimming memberships, solar-powered campus operations aur regular society-led events ke saath MPKG Udaipur ke yuva khiladiyon ke liye ek active training aur competition hub ban chuka hai.',
    },
  ],
  society: [
    'Maharana Pratap Khelgaon Society campus par hone wali sabhi training, membership, competition aur maintenance activities ko manage karti hai. Society ka uddeshya khiladiyon ke liye safe, affordable aur professionally run sports environment banana hai.',
    'Campus ka technical planning aur vikas City Development Trust, Udaipur ki guidance mein hota hai. Trust ne MPKG ko Rajasthan State Sports Council ke liye muft bhumi allot ki, jis se large-scale community sports infrastructure sambhav ho saka.',
    'Society members, coaches aur administrative staff milkar enrollment, fee collection, slot booking, event hosting aur facility upkeep ko transparent processes ke through handle karte hain — taaki parents aur athletes dono ko clear information aur reliable service mile.',
  ],
  highlights: [
    '20 KV solar panels campus ko self-sustaining energy dete hain — sustainable sports infrastructure ki disha mein ek mahatvapurn kadam.',
    'Olympic-standard swimming pool par morning aur evening batches — students, adults, senior citizens aur specially-abled swimmers ke liye alag-alag plans.',
    'Archery Academy mein Rajasthan ke kai jilon se candidates national-level training le rahe hain.',
    'Roll ball, kabaddi aur anya team sports par district- aur state-level competitions regularly host kiye jaate hain.',
    '₹23 crore indoor hall project ke poore hone ke baad MPKG Pro Kabaddi aur anya national leagues ke liye bhi ready platform ban jayega.',
    'Online enquiry, enrollment aur booking systems ke through society ne digital access ko bhi saral banaya hai.',
  ],
  facilities: [
    'Two handball courts',
    'Two volleyball courts',
    'Kho-Kho ground',
    'Synthetic lawn tennis courts',
    'Basketball courts',
    'Two squash courts',
    'Judo & Karate dojo',
    'Boxing ring & training area',
    'Skating / Roll ball courts',
    'Olympic-standard swimming pool',
    'Archery range & academy',
    'Rifle shooting facilities',
    'Upcoming ₹23 Cr indoor multipurpose hall',
  ],
  location:
    'Maharana Pratap Khelgaon, Chitrakoot Nagar, Udaipur, Rajasthan. Campus visits, membership enquiries aur event information ke liye Contact page par jaayein ya society office se sampark karein.',
} as const;
