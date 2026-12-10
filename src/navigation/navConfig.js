// Navigation per account type. Each role sees only the sections relevant to it.
export const NAV_ROLES = ['attendee', 'organizer', 'admin']

export const ROLE_META = {
  attendee: { label: 'Attendee', icon: 'person', badge: null },
  organizer: { label: 'Organizer', icon: 'storefront', badge: 'Organizer' },
  admin: { label: 'Admin', icon: 'shield_person', badge: 'Admin' },
}

const DISCOVER = { label: 'Discover', to: '/', icon: 'explore', alsoActiveFor: ['/events/'] }

export const NAV_BY_ROLE = {
  attendee: [DISCOVER, { label: 'My tickets', to: '/tickets', icon: 'confirmation_number' }],
  organizer: [
    DISCOVER,
    { label: 'Studio', to: '/organizer', icon: 'dashboard', alsoActiveFor: ['/organizer/'] },
    { label: 'Check-in', to: '/check-in', icon: 'qr_code_scanner' },
  ],
  admin: [
    DISCOVER,
    { label: 'Moderation', to: '/admin', icon: 'admin_panel_settings' },
    { label: 'Check-in', to: '/check-in', icon: 'qr_code_scanner' },
  ],
}
