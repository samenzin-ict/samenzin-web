/**
 * The main menu, as the board agreed it on 2026-10-14.
 *
 * Shared by the demo seed and by scripts/apply-menu-and-homepage.ts, so a
 * fresh install and production show the same menu. After this it is
 * maintained in the admin panel, under Instellingen → Menu.
 *
 * Five items in the bar, the way https://stipstudenten.nl/ does it: what
 * belongs together sits in a submenu. Artikelen and Nieuws sit under Over ons,
 * which keeps the bar at five. They, and Cursussen, are hidden by the header
 * for as long as nothing is published there
 * (src/lib/navigation.ts). Lid worden is gone: membership is not requested
 * through the site (src/lib/membership.ts).
 *
 * Studieondersteuning sits under Meedoen since 2026-12-02: the ANBI letter says
 * the conditions and the way to apply are published, and a page that can only
 * be found through the project grid is not published in any useful sense.
 */
export const MAIN_NAVIGATION = [
  {
    label: 'Over ons',
    children: [
      { label: 'Wie wij zijn', url: '/over-ons' },
      { label: 'Artikelen', url: '/artikelen' },
      { label: 'Nieuws', url: '/nieuws' },
      { label: 'ANBI', url: '/anbi' },
    ],
  },
  { label: 'Projecten', url: '/projecten' },
  {
    label: 'Activiteiten',
    children: [
      { label: 'Cursussen en lessenreeksen', url: '/cursussen' },
      { label: 'Agenda', url: '/agenda' },
    ],
  },
  {
    label: 'Meedoen',
    children: [
      { label: 'Studieondersteuning', url: '/projecten/studieondersteuning' },
      { label: 'Vrijwilliger worden', url: '/vrijwilligers' },
      { label: 'Doneren', url: '/doneren' },
    ],
  },
  { label: 'Contact', url: '/contact' },
]
