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

export const SOCIETY_OBJECTIVES = [
  'To provide high-standard facilities and training for various sports to the citizens of Udaipur district, and to promote diverse sports and athletes.',
  'To develop the Khelgaon complex, implement innovations in sports, undertake new construction related to sports venues, conduct sports-related activities, and upgrade existing facilities.',
  'To generate independent sources of income for the maintenance and upkeep of the assets located within the Khelgaon sports complex.',
  'Organizing various sports competitions, as well as district, state, national, and international tournaments, from time to time.',
  'Developing a picturesque, natural, and healthy environment within the Khelgaon (sports complex) premises through regular tree plantation and cleanliness drives.',
  'Establishing well-organized vehicle parking facilities within the premises for athletes and visitors.',
  'Ensuring comprehensive security arrangements for the entire Khelgaon complex.',
  'To make the Society financially self-reliant for the well-organized operation of the Khelgaon sports complex.',
  'To undertake all incidental tasks necessary for the achievement of the aforementioned objectives.',
  'To enter into agreements with sports academies, societies, or institutions for the conduct of specific sports activities, with the aim of improving the operation of Khelgaon.',
] as const;

export const ABOUT_CONTENT = {
  title: 'About MPKG',
  subtitle: "Maharana Pratap Khel Gaon Society — Udaipur's Sports Village",
  established: {
    title: 'Maharana Pratap Khelgaon — Brief Overview',
    subtitle:
      'A solid foundation is being laid in Udaipur for the excitement of international-level sporting events.',
  },
  heroImage: {
    src: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=1200&q=80',
    alt: 'Maharana Pratap Khelgaon campus, Udaipur',
  },
  intro: [
    'To foster the development of sports in Udaipur city, the Udaipur Development Authority (UDA) is constructing Maharana Pratap Khelgaon in Chitrakoot Nagar. The Udaipur Development Authority has allotted 52.50 units of land to the Rajasthan State Sports Council for the Khelgaon, on a 99-year lease, free of cost.',
    'The government has made several significant announcements aimed at realizing the vision of hosting large-scale sports competitions at Maharana Pratap Khelgaon, nurturing sporting talent, and securing a prominent standing in international arenas.',
    'With the construction of an international-standard multipurpose indoor hall—an initiative spearheaded by the Honorable Chief Minister—the project for what will be Rajasthan’s largest multipurpose indoor hall at Maharana Pratap Khelgaon is now nearing completion.',
    'The successful operation of Khelgaon is primarily managed by the Maharana Pratap Khelgaon Society, an organization registered under the Rajasthan Societies Registration Act, 1958, and the Rajasthan Public Trusts Act, 1959.',
  ],
  stats: [] as const,
  vision:
    'To make Udaipur a sports hub where citizens receive high-quality training and facilities, athletes are promoted across disciplines, and the city hosts competitions from district level to international standards.',
  mission:
    'To operate Maharana Pratap Khelgaon in line with the Society’s objectives—developing infrastructure, running transparent enrollment and bookings, hosting tournaments, and maintaining a safe, sustainable campus.',
  timeline: [
    {
      year: 'UDA allotment',
      title: 'Land for Khelgaon',
      description:
        'Udaipur Development Authority allotted 52.50 units of land in Chitrakoot Nagar to the Rajasthan State Sports Council for Maharana Pratap Khelgaon on a 99-year lease, free of cost.',
    },
    {
      year: 'Society',
      title: 'MPKG Society registered',
      description:
        'Maharana Pratap Khelgaon Society was registered under the Rajasthan Societies Registration Act, 1958, and the Rajasthan Public Trusts Act, 1959, to manage operations of the sports complex.',
    },
    {
      year: 'Development',
      title: 'Sports infrastructure',
      description:
        'Outdoor and indoor sports facilities on campus continue to be developed and upgraded to support training, memberships, and competitions for athletes in Udaipur district.',
    },
    {
      year: 'Indoor hall',
      title: 'Multipurpose indoor complex',
      description:
        'Construction of an international-standard multipurpose indoor hall—Rajasthan’s largest multipurpose indoor hall at MPKG—is progressing under state leadership.',
    },
    {
      year: 'Today',
      title: 'Active sports ecosystem',
      description:
        'The Society manages training, enrollment, bookings, and events while working toward financial self-reliance and world-class sporting opportunities for the community.',
    },
  ],
  society: [
    'Maharana Pratap Khelgaon Society is responsible for the day-to-day management of the sports complex, including training programmes, memberships, competitions, and maintenance of campus assets.',
    'The Society works in coordination with public authorities and stakeholders to deliver safe facilities, clear processes for fees and enrollment, and regular sporting events for athletes and visitors.',
  ],
  highlights: [
    'High-standard sports facilities and coaching for citizens of Udaipur district.',
    'District, state, national, and international tournaments hosted from time to time.',
    'Tree plantation and cleanliness drives for a healthy campus environment.',
    'Parking, security, and visitor facilities across the sports complex.',
    'Partnerships with academies and institutions to strengthen specific sports programmes.',
    'Online enquiry, enrollment, and slot booking for easier access.',
  ],
  facilities: [
    'Outdoor courts and grounds for multiple disciplines',
    'Swimming pool and aquatic programmes',
    'Archery and shooting facilities',
    'Indoor sports infrastructure (including multipurpose hall project)',
    'Training areas for martial arts, boxing, and other disciplines',
    'Facilities upgraded on an ongoing basis as the campus develops',
  ],
  location:
    'Maharana Pratap Khelgaon, Chitrakoot Nagar, Udaipur, Rajasthan. For campus visits, membership enquiries, and event information, visit the Contact page or call the Society office.',
} as const;