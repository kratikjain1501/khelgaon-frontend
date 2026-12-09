export const MAIN_NAV = [
  { label: 'Home', to: '/', shortLabel: 'Home' },
  { label: 'Sports', to: '/sports', shortLabel: 'Sports', accent: true },
  { label: 'Bookings', to: '/bookings', shortLabel: 'Book', accent: true },
  { label: 'Fee Structure', to: '/fee-structure', shortLabel: 'Fees' },
  { label: 'Enquiry', to: '/enquiry', shortLabel: 'Enquiry' },
  { label: 'Membership', to: '/membership', shortLabel: 'Member' },
  { label: 'Press Note', to: '/press-note', shortLabel: 'Press' },
  { label: 'Gallery', to: '/gallery', shortLabel: 'Gallery' },
  { label: 'About', to: '/about', shortLabel: 'About' },
  { label: 'Contact', to: '/contact', shortLabel: 'Contact' },
] as const;

export const FOOTER_NAV = [
  { label: 'About Us', to: '/about' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Membership', to: '/membership' },
  { label: 'Fee Structure', to: '/fee-structure' },
  { label: 'Games', to: '/sports' },
  { label: 'Enquiry', to: '/enquiry' },
  { label: 'Contact Us', to: '/contact' },
] as const;

export const SOCIAL_LINKS = [
  {
    label: 'Facebook',
    href: 'http://www.facebook.com/khelgaonudaipur',
  },
  {
    label: 'Instagram',
    href: 'http://www.instagram.com/mpkhelgaonsociety',
  },
] as const;

export const CONTACT_INFO = {
  phone: '9461537904',
  email: 'societykhelgaon@gmail.com',
  address:
    'Maharana Pratap KhelGaon, Shyam Nagar, Chitrakoot Nagar, Udaipur, Rajasthan 313004',
} as const;
