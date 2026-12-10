export const SUBMISSIONS = [
  {
    id: 's1',
    title: 'Winter Hackathon 2025',
    organizer: 'Robotics Club',
    venue: 'Auditorium AN010',
    date: 'Dec 14',
    seats: 250,
    pricing: 'Free / Grant Funded',
    priceLabel: 'Free',
    description: 'Technology, hardware hacking, and deep learning algorithms sprint over 48 hours for engineering students.',
    flag: null,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAZwhy6a3re4qsL9XF0ngb7-7E3a8-fjX55n8B01_iPcko-GxDZbmslYJtNqMvicyox86jWfdUtIFDw80pRiNBSwCx4bmchMPVectpu71JO0m5gWuuM95yoN6pb5SyAaw_iFqPZhg8W5UXpHorANuiH1iH1_1M5qSU34qYxtwyKlllwNMKBRQCUBq-rlMFRCiqbWdwsc6sHG9rwVFOUE7H8a476xQUCFvpyMxhgTHlF',
  },
  {
    id: 's2',
    title: 'Global Tech Summit',
    organizer: 'Tech Hub',
    venue: 'External venue',
    date: 'Dec 15',
    seats: 500,
    pricing: '120.00 EUR',
    priceLabel: '120 EUR',
    description:
      'Paid external course pitching speculative crypto futures. Third-party ticketing external redirects detected.',
    flag: {
      label: 'Commercial',
      detail: '120 EUR fee violates non-commercial guidelines',
      suggestedReason: 'Violates the student union non-commercial policy',
    },
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBLsPmzNPDcT2mC9rSMVHcMsrZnhYvJ-0wBwtW0SSntOj2d9nr0bXZkoBi2YNN-z6fK6D1mec5NiWMlP5aDDPChklFN0UJsPbRejzXX29SZlQCzhk_EEWtY3ugvEp2DplVk5Teb1_sAPQRMIVlJESIxm24zHPRimsWThi2McsDRf9n1tfsT3lluizrZVMUXzsNovHJTYEteluCdGtZJ1lA4nnLBGe8dEEMZ07D19oxb',
  },
  {
    id: 's3',
    title: 'Hardware Workshop & Lab',
    organizer: 'Engineering Dept',
    venue: 'Lab PR705',
    date: 'Nov 28',
    seats: 45,
    pricing: 'Free for enrolled students',
    priceLabel: 'Free',
    description: 'Hands-on practical training with micro-ROS on ESP32 connected to Linux workstations.',
    flag: null,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAuTcNU9wPo3VLe_rIkzFboJAZtgtkQA38W-mHZpQ7-37PcrsOArVHShEsZpjJHs5EdGcMrawLrWivBEc1viFAgQ-VVkk4HFd4Drb0OCzx_KRGJuE1ZQfwY1qz5YFCZlm-Il0MgXPjt8gU01WhI8dINBg7Iaza0iYzB5tueyi6x7tAbHUq7V5SVkEMF02Hlk7Zsyh4h0kVAND3nmrKcInrnJK3XRXRkpVnurXEH7uqf',
  },
]

export const HIGH_CAPACITY_SEATS = 200

export const REJECT_PRESETS = [
  { label: 'Commercial event', reason: 'Violates the student union non-commercial policy' },
  { label: 'No faculty sponsor', reason: 'Missing an approval letter from a faculty sponsor' },
  { label: 'Venue conflict', reason: 'The venue is already booked at the requested time' },
]

export const ROLES = [
  { id: 'Attendee', label: 'Attendee', description: 'Browse, checkout, join waitlists, and view personal QR pass wallet.' },
  {
    id: 'Organizer',
    label: 'Organizer',
    description: 'Create events, configure ticket tiers, live sales dashboard, ticket QR scan check-in.',
  },
  { id: 'Admin', label: 'Admin', description: 'Moderation queue, user banning, role elevation, and rule audits.' },
]

export const USERS = [
  {
    id: 'u1',
    name: 'Alex Morgan',
    email: 'alex@campus.edu',
    role: 'Attendee',
    affiliation: 'Computer Science Dept. (Year 3)',
    registered: 'Jun 6 · 21:00',
    blocked: false,
  },
  {
    id: 'u2',
    name: 'David Vance',
    email: 'vance@events.com',
    role: 'Organizer',
    affiliation: 'Tech Club President',
    affiliationNote: '+40 721 345 678',
    registered: 'May 18 · 10:24',
    blocked: false,
  },
  {
    id: 'u3',
    name: 'Spam Bot 404',
    email: 'bot@scam.org',
    role: 'Attendee',
    affiliation: 'Suspicious IP Range (Blocked by CloudFlare)',
    registered: 'Dec 12 · 03:14',
    blocked: true,
  },
  {
    id: 'u4',
    name: 'Miruna-Antonia Bratan',
    email: 'miruna.bratan@campus.edu',
    role: 'Admin',
    roleNote: 'Student B',
    affiliation: 'Core Dev • Security & QR Auth',
    registered: 'Oct 1 · 08:00',
    blocked: false,
    protected: true,
  },
  {
    id: 'u5',
    name: 'Chaabane Aya',
    email: 'aya.chaabane@campus.edu',
    role: 'Admin',
    roleNote: 'Student A',
    affiliation: 'Core Dev • Ticketing & Checkout',
    registered: 'Oct 1 · 08:00',
    blocked: false,
    protected: true,
  },
]

export const BASE_STATS = { activeUsers: 128, liveEvents: 34 }

export const POLICIES = [
  {
    icon: 'rule',
    iconClass: 'bg-primary-fixed text-primary',
    title: 'Event review',
    body: 'New events stay hidden from attendees until an admin approves them. Rejected events must include a reason, which is emailed to the organizer.',
  },
  {
    icon: 'manage_accounts',
    iconClass: 'bg-secondary-fixed text-secondary',
    title: 'Roles & access',
    body: 'Organizers can create events, manage tickets and run check-in. Only admins can review events, change roles and block accounts.',
  },
  {
    icon: 'sync',
    iconClass: 'bg-tertiary-fixed text-on-tertiary-fixed',
    title: 'Instant updates',
    body: 'Role changes and blocks take effect right away for everyone, without needing to reload the page.',
  },
]

export const INITIAL_AUDIT = [
  { id: 'l3', icon: 'verified_user', tone: 'text-tertiary', text: 'Promoted David Vance to Organizer', time: 'Jun 6 · 21:00' },
  { id: 'l2', icon: 'block', tone: 'text-error', text: 'Blocked suspicious IP range (Spam Bot 404)', time: 'May 18 · 10:24' },
  { id: 'l1', icon: 'policy', tone: 'text-primary', text: 'Policy revision: Campus venue check guidelines', time: 'Apr 22 · 15:40' },
]

export const nowStamp = () => {
  const d = new Date()
  return `${d.toLocaleString('en-US', { month: 'short' })} ${d.getDate()} · ${d.toTimeString().slice(0, 5)}`
}
