export const MAIN_NAV = [
  { label: 'Home', to: '/' },
  { label: 'Sports', to: '/sports' },
  { label: 'Bookings', to: '/bookings' },
  { label: 'Fee Structure', to: '/fee-structure' },
  { label: 'Enquiry', to: '/enquiry' },
  { label: 'Membership', to: '/membership' },
  { label: 'Press Note', to: '/press-note' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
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
  phone: '9509999677',
  phoneSecondary: '9468896904',
  memberSecretary: '+91 90017 77127',
  email: 'societykhelgaon@gmail.com',
  address:
    'Maharana Pratap KhelGaon, Shyam Nagar, Chitrakoot Nagar, Udaipur, Rajasthan 313004',
} as const;
