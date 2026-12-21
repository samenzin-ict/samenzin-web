import type { CollectionConfig } from 'payload'

import { isVolunteerCoordinator } from '@/access'
import { getEmailMessages } from '@/i18n'
import { sendMail } from '@/lib/email'
import {
  AVAILABILITY_OPTIONS,
  CITY_OPTIONS,
  INTEREST_OPTIONS,
  LANGUAGE_LEVEL_OPTIONS,
  SKILL_OPTIONS,
} from '@/fields/volunteering'

/** How long an application is kept before it should be deleted. */
export const RETENTION_MONTHS = 6

/** How long a turned-down application is kept, counted from the decision. */
export const REJECTED_RETENTION_WEEKS = 4

/** How long a turned-down application is kept when the applicant agreed to it. */
export const REJECTED_KEPT_MONTHS = 12

/**
 * People offering to volunteer. ROADMAP 2.6.
 *
 * This holds personal data, so it is built the same way as contact messages
 * and for the same reasons:
 *
 * - Only what the intake form asks for. That used to be four fields; the
 *   maintainer then specified the form in
 *   docs/design/07-vrijwilliger-aanmeldformulier.png, which asks for a
 *   telephone number, interests, skills, Dutch level, city and availability,
 *   so those are here now. Still no date of birth and no VOG status: the
 *   coordinator gathers those in the intake conversation the form promises,
 *   and what is not collected cannot leak.
 * - Never publicly readable. Administrators and the vrijwilligers commission
 *   only, so a coordinator can work without an administrator account and no
 *   other editor can read applicants' details.
 * - Closed to the API. The public form writes through a server action that
 *   validates first and then overrides access.
 *
 * `status` is the one place an application's state lives. There used to be a
 * `handled` checkbox beside it, from before the status field existed; it ended
 * up meaning "goedgekeurd or afgewezen" and nothing read it, so it was two
 * sources of truth for one fact. Removed while no real application existed
 * yet, because dropping a column once they do is a migration that loses data.
 *
 * Retention (ICT 7, December 2026): six months from arrival while no decision
 * has been made, which also covers goedgekeurd, since an approved volunteer
 * then lives on as a member with its own clock (src/collections/Members.ts).
 * Afgewezen shortens it to four weeks from the decision, or twelve months when
 * the applicant ticked keepForFuture on the form. `deleteAfter` is filled in
 * when the application arrives and is shown in the list, so an overdue
 * record is visible rather than theoretical. Deleting is not automatic; run
 * `pnpm prune:expired`, and a daily Vercel cron job calls the same code.
 *
 * Its entry in the processing register is docs/verwerkingsregister.md.
 */
export const VolunteerApplications: CollectionConfig = {
  slug: 'volunteer-applications',
  labels: {
    singular: 'Aanmelding',
    plural: 'Vrijwilligersaanmeldingen',
  },
  access: {
    // The public form does not use this path.
    create: isVolunteerCoordinator,
    read: isVolunteerCoordinator,
    update: isVolunteerCoordinator,
    delete: isVolunteerCoordinator,
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'city', 'status', 'vogStatus', 'createdAt'],
    group: 'Mensen',
    description:
      'Aanmeldingen van mensen die vrijwilliger willen worden. Deze bevatten persoonsgegevens: verwijder ze zodra ze zijn afgehandeld, en in elk geval voor de datum in de kolom "Opruimen na".',
  },
  defaultSort: '-createdAt',
  timestamps: true,
  hooks: {
    beforeChange: [
      ({ data, operation }) => {
        if (operation !== 'create') return data

        // Worked out once, on arrival, so the date stays true even if the
        // retention period is changed later for new applications.
        const deleteAfter = new Date()
        deleteAfter.setMonth(deleteAfter.getMonth() + RETENTION_MONTHS)

        return { ...data, deleteAfter: deleteAfter.toISOString() }
      },
      /**
       * Moves the clock when a decision is made or taken back. Only on a
       * change of status, so other edits leave the date alone.
       */
      ({ data, operation, originalDoc }) => {
        if (operation !== 'update' || !originalDoc) return data

        const status = data.status ?? originalDoc.status
        if (status === originalDoc.status) return data

        if (status === 'afgewezen') {
          const deleteAfter = new Date()
          if (data.keepForFuture ?? originalDoc.keepForFuture) {
            deleteAfter.setMonth(deleteAfter.getMonth() + REJECTED_KEPT_MONTHS)
          } else {
            deleteAfter.setDate(deleteAfter.getDate() + REJECTED_RETENTION_WEEKS * 7)
          }
          return { ...data, deleteAfter: deleteAfter.toISOString() }
        }

        if (originalDoc.status === 'afgewezen') {
          // Decision taken back: back on the clock it arrived with.
          const deleteAfter = new Date(originalDoc.createdAt)
          deleteAfter.setMonth(deleteAfter.getMonth() + RETENTION_MONTHS)
          return { ...data, deleteAfter: deleteAfter.toISOString() }
        }

        return data
      },
    ],
    afterChange: [
      /**
       * Tells the applicant what was decided.
       *
       * Only on the two statuses that are a decision. "In gesprek" is an
       * internal note about where the coordinator has got to, and sending mail
       * for it would be noise.
       *
       * Fires on a change of status and not on every save, so correcting a
       * typo in somebody's telephone number does not tell them again that they
       * were turned down.
       */
      async ({ doc, previousDoc, operation, req }) => {
        if (operation !== 'update') return
        if (doc.status === previousDoc?.status) return
        if (doc.status !== 'goedgekeurd' && doc.status !== 'afgewezen') return

        const email = getEmailMessages()

        await sendMail(req.payload, {
          to: doc.email,
          template:
            doc.status === 'goedgekeurd'
              ? email.volunteerApproved({ name: doc.name })
              : email.volunteerRejected({ name: doc.name }),
        })
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Naam',
      maxLength: 200,
    },
    {
      name: 'email',
      type: 'email',
      required: true,
      label: 'E-mailadres',
    },
    {
      name: 'phone',
      type: 'text',
      label: 'Telefoonnummer',
      maxLength: 40,
    },
    {
      name: 'city',
      type: 'select',
      options: [...CITY_OPTIONS],
      index: true,
      label: 'Locatie',
    },
    {
      name: 'interests',
      type: 'select',
      hasMany: true,
      options: [...INTEREST_OPTIONS],
      index: true,
      label: 'Interesses',
    },
    {
      name: 'skills',
      type: 'select',
      hasMany: true,
      options: [...SKILL_OPTIONS],
      label: 'Vaardigheden',
    },
    {
      name: 'languageLevel',
      type: 'select',
      options: [...LANGUAGE_LEVEL_OPTIONS],
      label: 'Taalniveau Nederlands',
    },
    {
      name: 'availability',
      type: 'select',
      hasMany: true,
      options: [...AVAILABILITY_OPTIONS],
      label: 'Beschikbaarheid',
      admin: {
        description: 'Dagdelen die deze persoon heeft aangekruist.',
      },
    },
    {
      name: 'interest',
      type: 'relationship',
      relationTo: 'projects',
      label: 'Voorkeursproject',
      admin: {
        description:
          'Uit de oude versie van het formulier. Het huidige formulier vraagt naar interesses in plaats van een project.',
      },
    },
    {
      name: 'message',
      type: 'textarea',
      label: 'Bericht',
      maxLength: 5000,
    },
    {
      /*
       * Verklaring Omtrent het Gedrag. The dashboard in docs/design/09 shows
       * it per applicant, so it is tracked here. The certificate itself is
       * never uploaded: it is shown to a coordinator and the outcome recorded,
       * which is all the foundation needs to keep.
       */
      name: 'vogStatus',
      type: 'select',
      defaultValue: 'niet-gestart',
      index: true,
      label: 'VOG',
      options: [
        { label: 'Niet gestart', value: 'niet-gestart' },
        { label: 'Loopt', value: 'loopt' },
        { label: 'OK', value: 'ok' },
        { label: 'Niet nodig', value: 'niet-nodig' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Alleen de uitkomst. Upload de verklaring zelf niet.',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'aangemeld',
      index: true,
      label: 'Status',
      options: [
        { label: 'Aangemeld', value: 'aangemeld' },
        { label: 'In gesprek', value: 'in-gesprek' },
        { label: 'Goedgekeurd', value: 'goedgekeurd' },
        { label: 'Afgewezen', value: 'afgewezen' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Let op: bij Goedgekeurd en Afgewezen krijgt de aanmelder automatisch bericht. Aangemeld en In gesprek sturen niets.',
      },
    },

    {
      /*
       * The applicant's own choice on the form, so not something the
       * coordinator can tick for them.
       */
      name: 'keepForFuture',
      type: 'checkbox',
      defaultValue: false,
      label: 'Mag bij afwijzing 1 jaar bewaard blijven',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: `De aanmelder heeft hier zelf toestemming voor gegeven. Zonder toestemming wordt een afgewezen aanmelding na ${REJECTED_RETENTION_WEEKS} weken verwijderd.`,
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
        description: `Automatisch ingevuld: ${RETENTION_MONTHS} maanden na binnenkomst. Bij Afgewezen: ${REJECTED_RETENTION_WEEKS} weken na de beslissing, of ${REJECTED_KEPT_MONTHS} maanden als de aanmelder daar toestemming voor gaf.`,
      },
    },
  ],
}
