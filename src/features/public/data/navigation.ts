/**
 * Information pages in the header menu. Enrollment and slot booking are not
 * listed here: the header shows them once as its two action buttons.
 */
export const MAIN_NAV = [
  { label: 'Home', to: '/', shortLabel: 'Home' },
  { label: 'Sports', to: '/sports', shortLabel: 'Sports' },
  { label: 'Fee Structure', to: '/fee-structure', shortLabel: 'Fees' },
  { label: 'Slot Availability', to: '/slot-availability', shortLabel: 'Slots' },
  { label: 'Membership', to: '/membership', shortLabel: 'Member' },
  { label: 'Achievements', to: '/achievements', shortLabel: 'Awards' },
  { label: 'Gallery', to: '/gallery', shortLabel: 'Gallery' },
  { label: 'Press Note', to: '/press-note', shortLabel: 'Press' },
  { label: 'Enquiry', to: '/enquiry', shortLabel: 'Enquiry' },
  { label: 'About', to: '/about', shortLabel: 'About' },
  { label: 'Contact', to: '/contact', shortLabel: 'Contact' },
] as const;

export const FOOTER_NAV = [
  { label: 'About Us', to: '/about' },
  { label: 'Achievements', to: '/achievements' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Membership', to: '/membership' },
  { label: 'Fee Structure', to: '/fee-structure' },
  { label: 'Slot Availability', to: '/slot-availability' },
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
  email: 'societykhelgaon@gmail.com',
  address:
    'Maharana Pratap KhelGaon, Shyam Nagar, Chitrakoot Nagar, Udaipur, Rajasthan 313004',
} as const;
