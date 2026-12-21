import type { CollectionConfig } from 'payload'

import { isAdmin } from '@/access'
import type { Donation } from '@/payload-types'

/**
 * Mollie transaction records.
 *
 * Never publicly readable (ARCHITECTURE.md). Only an administrator can see
 * these: they hold what someone gave and, unless they chose otherwise, who
 * they are.
 *
 * Nothing here is written by a visitor. Records are created by the server when
 * a payment is started and updated only by the webhook, which re-fetches the
 * payment from Mollie before believing anything. The collection is closed to
 * the API entirely, the same way contact submissions are.
 *
 * Card and bank details never reach this application. The visitor pays on
 * Mollie's own checkout; we store an identifier and an outcome.
 *
 * Two deliberate limits:
 *
 * - One-off gifts only. Monthly and five-year periodic gifts need a mandate,
 *   which is ROADMAP 3.3, and a signed mandate has legal weight.
 * - `status` mirrors Mollie's own vocabulary rather than inventing a parallel
 *   one, so a record can always be compared with the Mollie dashboard.
 */
/**
 * "Export naar boekhouding" on the dashboard (docs/design/09).
 *
 * Returns the paid donations of a calendar month as CSV, which is what the
 * treasurer hands to the bookkeeper. Administrators only, and it goes through
 * the normal access check rather than trusting the caller: this is financial
 * and personal data in one file.
 *
 * Semicolon separated and UTF-8 with a BOM, because that is what Dutch Excel
 * opens correctly without an import dialogue.
 */
const csvCell = (value: unknown): string => {
  const text = value === null || value === undefined ? '' : String(value)

  // Guard against a leading =, +, - or @ being treated as a formula.
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text

  return `"${safe.replace(/"/g, '""')}"`
}

/**
 * How long a donation record is kept before the donor's name comes off it.
 *
 * Seven years, which is the fiscal retention obligation and what the published
 * privacyverklaring says. Counted from the end of the year of the gift, not
 * from the gift itself. Change this and the statement has to change with it.
 */
export const RETENTION_YEARS = 7

/** How long a gift that was started but never paid is kept before it is deleted. */
export const INTENT_RETENTION_MONTHS = 12

/**
 * The statuses of a gift where no money ever arrived. A charged-back gift is
 * not one of them: the money came and went, and both movements are in the
 * books.
 */
const NEVER_PAID: ReadonlySet<Donation['status']> = new Set([
  'open',
  'pending',
  'canceled',
  'expired',
  'failed',
])

export const isNeverPaid = (status: Donation['status'] | undefined): boolean =>
  status === undefined || NEVER_PAID.has(status)

const intentDeadline = (): string => {
  const date = new Date()
  date.setMonth(date.getMonth() + INTENT_RETENTION_MONTHS)
  return date.toISOString()
}

// 1 January, RETENTION_YEARS after the end of this year.
const fiscalDeadline = (): string =>
  new Date(Date.UTC(new Date().getFullYear() + RETENTION_YEARS + 1, 0, 1)).toISOString()

export const Donations: CollectionConfig = {
  slug: 'donations',
  labels: {
    singular: 'Donatie',
    plural: 'Donaties',
  },
  access: {
    // The donation flow writes with access overridden; nothing else may.
    create: isAdmin,
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  endpoints: [
    {
      path: '/export',
      method: 'get',
      handler: async (req) => {
        const { searchParams } = new URL(req.url ?? '', 'http://localhost')
        const month = searchParams.get('maand')
        const from = month ? new Date(`${month}-01T00:00:00.000Z`) : new Date()

        if (Number.isNaN(from.getTime())) {
          return Response.json({ error: 'Ongeldige maand.' }, { status: 400 })
        }

        from.setUTCDate(1)
        from.setUTCHours(0, 0, 0, 0)
        const to = new Date(from)
        to.setUTCMonth(to.getUTCMonth() + 1)

        const { docs } = await req.payload.find({
          collection: 'donations',
          where: {
            and: [
              { status: { equals: 'paid' } },
              { paidAt: { greater_than_equal: from.toISOString() } },
              { paidAt: { less_than: to.toISOString() } },
            ],
          },
          // Not overridden: an editor gets a 403 rather than a spreadsheet.
          overrideAccess: false,
          user: req.user,
          limit: 5000,
          depth: 0,
          sort: 'paidAt',
        })

        const header = ['Datum', 'Bedrag', 'Bestemming', 'Donateur', 'E-mailadres', 'Mollie-id']
        const rows = docs.map((d) =>
          [
            d.paidAt ? new Date(d.paidAt).toISOString().slice(0, 10) : '',
            typeof d.amount === 'number' ? d.amount.toFixed(2).replace('.', ',') : '',
            d.fund ?? 'Algemeen',
            d.anonymous ? 'Anoniem' : (d.donorName ?? ''),
            d.anonymous ? '' : (d.donorEmail ?? ''),
            d.molliePaymentId ?? '',
          ].map(csvCell).join(';'),
        )

        const csv = `\uFEFF${[header.map(csvCell).join(';'), ...rows].join('\r\n')}\r\n`
        const name = `donaties-${from.toISOString().slice(0, 7)}.csv`

        return new Response(csv, {
          headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="${name}"`,
          },
        })
      },
    },
  ],
  admin: {
    useAsTitle: 'molliePaymentId',
    defaultColumns: ['createdAt', 'amount', 'status', 'fund', 'donorName'],
    group: 'Financieel',
    description:
      'Donaties die via de website zijn gestart. Deze records bevatten persoonsgegevens en zijn niet openbaar. Naam en e-mailadres worden automatisch weggehaald zodra de wettelijke bewaartermijn is verstreken; het bedrag blijft bewaard.',
  },
  timestamps: true,
  hooks: {
    beforeChange: [
      /**
       * Two clocks, depending on whether money ever arrived.
       *
       * A gift that was paid falls under the seven-year fiscal obligation the
       * privacyverklaring names. Counted from the end of the year the gift was
       * made, which is how that period actually runs: a gift in 2026 is kept
       * through 2033 and may go from 1 January 2034. What happens then is
       * anonymising, not deleting. The amount, the date and the Mollie
       * reference are what the accountant and the ANBI figures need; the
       * donor's name and e-mail address are the personal data, and only those
       * are removed.
       *
       * A gift that was started but never paid is only an intention. There is
       * nothing to account for, so it is kept INTENT_RETENTION_MONTHS and then
       * deleted outright (ICT 7, December 2026). Every record starts on this
       * clock and moves to the fiscal one the moment it turns paid.
       *
       * See src/lib/retention.ts, which reads the status to decide between
       * deleting and anonymising.
       */
      ({ data, operation, originalDoc }) => {
        const status = (data?.status ?? originalDoc?.status) as Donation['status']

        if (operation === 'create') {
          return {
            ...data,
            deleteAfter: isNeverPaid(status) ? intentDeadline() : fiscalDeadline(),
          }
        }

        /*
         * Otherwise left alone on update. A null here is how an
         * already-anonymised gift is marked done, and recalculating would put
         * it back in the queue every single day.
         */
        if (isNeverPaid(originalDoc?.status) && !isNeverPaid(status)) {
          return { ...data, deleteAfter: fiscalDeadline() }
        }

        return data ?? originalDoc
      },
    ],
  },
  fields: [
    {
      name: 'molliePaymentId',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Mollie-betaalnummer',
      admin: {
        readOnly: true,
        description: 'Het nummer waarmee deze betaling in het Mollie-dashboard te vinden is.',
      },
    },
    {
      name: 'amount',
      type: 'number',
      required: true,
      label: 'Bedrag in euro',
      admin: { readOnly: true },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'open',
      index: true,
      label: 'Status',
      options: [
        { label: 'Gestart', value: 'open' },
        { label: 'In behandeling', value: 'pending' },
        { label: 'Betaald', value: 'paid' },
        { label: 'Geannuleerd', value: 'canceled' },
        { label: 'Verlopen', value: 'expired' },
        { label: 'Mislukt', value: 'failed' },
        /*
         * Ours, not Mollie's: Mollie keeps saying "paid" and reports the
         * reversal separately. A SEPA debit can be reversed by the donor's bank
         * for 8 weeks without a reason (13 months if unauthorised), so money
         * that arrived can still leave; it stops counting the moment it does.
         */
        { label: 'Teruggeboekt', value: 'charged_back' },
      ],
      admin: {
        readOnly: true,
        description:
          'Wordt automatisch bijgewerkt door Mollie. Alleen de status "Betaald" betekent dat het geld is ontvangen; "Teruggeboekt" betekent dat de bank het later heeft teruggehaald.',
      },
    },
    {
      /*
       * Which project the gift was earmarked for, as a relationship, so the
       * amounts on a project page can be counted rather than typed in.
       *
       * Optional: most gifts are general, and a donation whose project is
       * later deleted keeps its `fund` label below.
       */
      name: 'project',
      type: 'relationship',
      relationTo: 'projects',
      index: true,
      label: 'Project',
      admin: {
        readOnly: true,
        description:
          'Het project waarvoor de gever heeft gekozen. Leeg betekent een algemene gift. Betaalde giften worden bij het opgehaalde bedrag van het project geteld.',
      },
    },
    {
      /*
       * The project's title as it read at the time of the gift.
       *
       * Kept beside the relationship on purpose, not instead of it: a project
       * that is renamed or deleted would otherwise rewrite or erase history,
       * and this is a financial record the accountant may have to read years
       * from now.
       */
      name: 'fund',
      type: 'text',
      label: 'Bestemming',
      admin: {
        readOnly: true,
        description:
          'Waar de gever de gift aan wilde besteden, zoals het project toen heette. Leeg betekent algemeen.',
      },
    },
    {
      name: 'recurringDonation',
      type: 'relationship',
      relationTo: 'recurring-donations',
      index: true,
      label: 'Doorlopende gift',
      admin: {
        readOnly: true,
        description: 'Gevuld als deze betaling bij een maandelijkse of periodieke gift hoort.',
      },
    },
    {
      name: 'anonymous',
      type: 'checkbox',
      defaultValue: false,
      label: 'Anoniem gegeven',
      admin: {
        readOnly: true,
        description: 'Bij een anonieme gift zijn naam en e-mailadres niet opgeslagen.',
      },
    },
    {
      name: 'donorName',
      type: 'text',
      label: 'Naam',
      admin: {
        readOnly: true,
        description: 'Leeg bij een anonieme gift.',
      },
    },
    {
      name: 'donorEmail',
      type: 'email',
      label: 'E-mailadres',
      admin: {
        readOnly: true,
        description: 'Alleen gebruikt om een donatiebevestiging te sturen. Leeg bij een anonieme gift.',
      },
    },
    {
      name: 'paidAt',
      type: 'date',
      label: 'Betaald op',
      admin: {
        readOnly: true,
        date: { pickerAppearance: 'dayAndTime' },
      },
    },
    {
      name: 'deleteAfter',
      type: 'date',
      label: 'Opruimen na',
      admin: {
        position: 'sidebar',
        readOnly: true,
        date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' },
        description: `Automatisch ingevuld. Een betaalde gift: ${RETENTION_YEARS} jaar na het einde van het jaar waarin de gift is gedaan, zoals de wet voorschrijft; op die datum worden naam en e-mailadres weggehaald en blijven het bedrag, de datum en het Mollie-kenmerk staan voor de boekhouding. Een gift die nooit is betaald: ${INTENT_RETENTION_MONTHS} maanden na het starten, daarna wordt het hele record verwijderd.`,
      },
    },
  ],
}
