export type NewsItem = {
  id: string;
  date: string;
  category: string;
  title: string;
  shortDescription: string;
  description: string[];
  image: string;
  imageAlt: string;
};

export const NEWS_ITEMS: NewsItem[] = [
  {
    id: 'indoor-hall-foundation',
    date: '15 March 2023',
    category: 'Infrastructure',
    title: 'Foundation Stone Laid for Rajasthan\'s Largest Indoor Multipurpose Hall',
    shortDescription:
      'Hon\'ble Chief Minister laid the foundation for a ₹23 crore international-standard indoor hall at MPKG Udaipur.',
    description: [
      'A solid foundation is being laid for the thrill of international-level sports competitions in Udaipur. After the foundation stone for the construction of an international-level multipurpose indoor hall at Maharana Pratap Khelgaon was laid by the Hon\'ble Chief Minister, the concrete process has started to build Rajasthan\'s largest multipurpose indoor hall at a cost of ₹23 crores.',
      'In the next one and a half years, this hall will be made available to players. The facility is designed to host Pro Kabaddi, Volleyball, Basketball, Handball, and other indoor disciplines at national and international standards.',
      'The project strengthens MPKG\'s vision of polishing sports talent and realising the dream of leading athletes onto international platforms from Udaipur itself.',
    ],
    image:
      'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=1200&q=80',
    imageAlt: 'Sports infrastructure development at MPKG',
  },
  {
    id: 'archery-academy-training',
    date: '8 August 2024',
    category: 'Training',
    title: 'Archery Academy Nurtures National-Level Talent',
    shortDescription:
      'Fifteen archers from across Rajasthan are undergoing intensive training at MPKG\'s dedicated archery range.',
    description: [
      'Maharana Pratap Khel Gaon\'s Archery Academy continues to serve as a centre of excellence for budding archers. Currently, 15 candidates from different districts of Rajasthan are receiving structured training aimed at national-level competitions.',
      'The academy benefits from a dedicated range, qualified coaching staff, and a campus environment that allows athletes to train consistently without leaving Udaipur.',
      'Parents and coaches are encouraged to visit the facility and enquire about enrollment for upcoming batches through the MPKG office or online enquiry form.',
    ],
    image:
      'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=1200&q=80',
    imageAlt: 'Archery training at MPKG',
  },
  {
    id: 'roll-ball-competition',
    date: '22 January 2024',
    category: 'Events',
    title: 'Roll Ball Competition Successfully Organized at MPKG',
    shortDescription:
      'Teams from across Rajasthan participated in a vibrant roll ball tournament hosted on the Khelgaon campus.',
    description: [
      'Maharana Pratap Khel Gaon hosted a successful roll ball competition with enthusiastic participation from teams across Rajasthan. The event showcased the growing popularity of roll ball as a discipline and MPKG\'s capability to organise district- and state-level tournaments.',
      'The competition was conducted on dedicated courts with proper officiating, medical support, and spectator arrangements. Several young athletes received recognition for outstanding performance.',
      'MPKG Society remains committed to hosting more such events to give local talent regular competitive exposure.',
    ],
    image:
      'https://images.unsplash.com/photo-1517466787929-bc90951fe097?w=1200&q=80',
    imageAlt: 'Roll ball and team sports at MPKG',
  },
  {
    id: 'solar-power-campus',
    date: '5 June 2024',
    category: 'Sustainability',
    title: '20 KV Solar Installation Powers Khelgaon Campus',
    shortDescription:
      'Sustainable energy initiatives now support daily operations across the Maharana Pratap Khelgaon campus.',
    description: [
      'In line with sustainable development goals, Maharana Pratap Khelgaon has installed 20 KV solar panels to provide self-sustaining energy to the campus. This reduces operational costs and ensures critical facilities — including lighting, pumps, and administrative blocks — remain functional with a smaller carbon footprint.',
      'The initiative reflects MPKG Society\'s long-term commitment to building a modern sports village that is environmentally responsible as well as athlete-friendly.',
      'Future expansion plans include augmenting renewable capacity as new facilities come online on the Chitrakoot Nagar campus.',
    ],
    image:
      'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=1200&q=80',
    imageAlt: 'Solar-powered sports campus',
  },
  {
    id: 'swimming-pool-membership',
    date: '12 November 2024',
    category: 'Membership',
    title: 'Olympic-Standard Swimming Pool Sessions Open for Enrollment',
    shortDescription:
      'Morning and evening batches available with flexible monthly, quarterly, and yearly membership plans.',
    description: [
      'MPKG\'s Olympic-standard swimming pool is now accepting enrollments for morning and evening sessions. Flexible membership plans — monthly, quarterly, and yearly — are available for students, adults, senior citizens, and specially-abled swimmers at concessional rates.',
      'Certified instructors supervise all batches. Separate time slots ensure comfortable training for beginners and advanced swimmers alike.',
      'Visit the Fee Structure page on this website or contact the Khelgaon office for timings, fees, and registration formalities.',
    ],
    image:
      'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=1200&q=80',
    imageAlt: 'Olympic swimming pool at MPKG Udaipur',
  },
];

export function getNewsById(newsId: string): NewsItem | undefined {
  return NEWS_ITEMS.find((item) => item.id === newsId);
}
