import type { CollectionConfig } from 'payload'

import { isAdminOrEditor, isEditorOfCommission, isPublishedOrOwnCommission } from '@/access'
import { commissionField } from '@/fields/commissions'
import { formatSlug } from '@/fields/slug'

/**
 * The foundation's projects: Taalmaatje, retraites, studentenhuisvesting and
 * the rest. ROADMAP 2.2, modelled on docs/design/06-projecten-*.png.
 *
 * Drafts are on, the read rule returns only published documents and preview
 * goes through the same checked route as Pages. Every collection added from
 * here on needs all three; without them a half-written project is reachable by
 * guessing its address.
 *
 * The funding figures are typed in by hand. They are not derived from the
 * Donations collection: a donation can be earmarked in ways the website does
 * not know about, and a bank transfer never passes through here at all. A
 * figure someone maintains deliberately is more honest than one that looks
 * automatic and is quietly wrong.
 */
export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: {
    singular: 'Project',
    plural: 'Projecten',
  },
  access: {
    read: isPublishedOrOwnCommission,
    create: isAdminOrEditor,
    // ROADMAP 2.8: an editor may change what their commission owns, and what
    // no commission owns.
    update: isEditorOfCommission,
    delete: isEditorOfCommission,
  },
  versions: {
    drafts: { validate: false },
    maxPerDoc: 50,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', '_status', 'updatedAt'],
    group: 'Content',
    description: 'De projecten van de stichting.',
    preview: (doc) => {
      const slug = typeof doc?.slug === 'string' ? doc.slug : ''

      if (!slug) return null

      const params = new URLSearchParams({
        path: `/projecten/${slug}`,
        previewSecret: process.env.PREVIEW_SECRET || '',
      })

      return `/preview?${params.toString()}`
    },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
      label: 'Titel',
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      localized: true,
      label: 'Adres van het project',
      admin: {
        position: 'sidebar',
        description:
          'Het deel van het webadres na /projecten/. Wordt automatisch ingevuld vanuit de titel. Wijzig dit niet meer zodra het project online staat.',
      },
      hooks: {
        beforeValidate: [formatSlug('title')],
      },
    },
    {
      name: 'category',
      type: 'text',
      localized: true,
      label: 'Categorie',
      admin: {
        position: 'sidebar',
        description: 'Het label op de kaart in het overzicht. Optioneel.',
      },
    },
    {
      /*
       * Running work and plans are told apart on the card itself.
       *
       * A young foundation is read closely by fondsen and by gemeenten, and the
       * question behind that reading is always the same: is this happening, or
       * is it an intention? Saying so plainly earns more trust than leaving a
       * plan to look like a service, and it is also the honest answer.
       *
       * Called `phase` and not `status` because Payload's drafts already own
       * that name: `_status` holds draft or published, and a second `status`
       * here collides with its enum type in Postgres.
       */
      name: 'phase',
      type: 'select',
      required: true,
      defaultValue: 'loopt',
      label: 'Status',
      options: [
        { label: 'Loopt', value: 'loopt' },
        { label: 'In voorbereiding', value: 'in-voorbereiding' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Wordt als label op de kaart en op de projectpagina getoond. Zet dit op "In voorbereiding" zolang er nog niets draait, ook als het plan vast staat.',
      },
    },
    {
      name: 'phaseNote',
      type: 'text',
      localized: true,
      label: 'Toelichting bij de status',
      admin: {
        position: 'sidebar',
        description:
          'Optioneel, bijvoorbeeld "eerste uitgave in voorbereiding". Staat alleen op de projectpagina, niet op de kaart: een kaarttekst blijft één regel.',
      },
    },
    {
      name: 'order',
      type: 'number',
      label: 'Volgorde',
      admin: {
        position: 'sidebar',
        description:
          'Bepaalt de plaats in het overzicht; lager staat vooraan. Leeg laten zet het project achteraan. De volgorde is inhoudelijk — wat loopt staat voorop — dus laat dit niet aan toeval over.',
      },
    },
    {
      /*
       * For a project whose text is a page of its own elsewhere on the site.
       * The card links there and /projecten/<slug> forwards to it, so the
       * text is written once.
       */
      name: 'linkTo',
      type: 'text',
      label: 'Verwijst naar',
      validate: (value: string | null | undefined) =>
        !value || /^\/[a-z0-9\-/]*$/.test(value) || 'Een adres op deze site, beginnend met /, bijvoorbeeld /cursussen.',
      admin: {
        position: 'sidebar',
        description:
          'Optioneel. Staat de tekst van dit project al op een andere pagina van de site, vul dan dat adres in (bijvoorbeeld /cursussen). De kaart verwijst er dan naartoe en de projectpagina stuurt bezoekers door.',
      },
    },
    {
      name: 'excerpt',
      type: 'textarea',
      localized: true,
      label: 'Korte omschrijving',
      admin: {
        description: 'Een of twee zinnen. Wordt getoond op de kaart in het overzicht.',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Afbeelding',
      admin: {
        description: 'Gebruikt op de kaart en als banner bovenaan de projectpagina.',
      },
    },
    {
      name: 'body',
      type: 'richText',
      localized: true,
      label: 'Tekst',
    },
    {
      /*
       * The short labelled lines the board's texts end with — "Voor wie:",
       * "Agenda:", "Meedoen:". They are the answers a reader actually came
       * for, and as trailing paragraphs they disappear into the prose. Held
       * apart so the page can put them where they can be found.
       */
      name: 'details',
      type: 'array',
      localized: true,
      label: 'Praktische gegevens',
      labels: { singular: 'Gegeven', plural: 'Praktische gegevens' },
      maxRows: 6,
      admin: {
        description:
          'Bijvoorbeeld "Voor wie" met daarachter voor wie het project bedoeld is. Wordt als een apart kader naast de tekst getoond.',
      },
      fields: [
        { name: 'label', type: 'text', required: true, label: 'Kop' },
        { name: 'text', type: 'textarea', required: true, label: 'Tekst' },
      ],
    },
    {
      name: 'facts',
      type: 'array',
      localized: true,
      label: 'Kerngegevens',
      labels: { singular: 'Gegeven', plural: 'Kerngegevens' },
      maxRows: 4,
      admin: {
        description: 'De rij met feiten onder de tekst. Bijvoorbeeld: 8 weken per traject.',
      },
      fields: [
        {
          name: 'icon',
          type: 'select',
          required: true,
          defaultValue: 'people',
          label: 'Pictogram',
          options: [
            { label: 'Mensen', value: 'people' },
            { label: 'Tijd', value: 'duration' },
            { label: 'Locatie', value: 'location' },
          ],
        },
        {
          name: 'label',
          type: 'text',
          required: true,
          label: 'Tekst',
        },
      ],
    },
    {
      name: 'funding',
      type: 'group',
      label: 'Inzamelingsdoel',
      admin: {
        description:
          'Laat het doelbedrag leeg om de voortgangsbalk te verbergen. Giften die via de website binnenkomen en op dit project zijn gekozen, worden automatisch opgeteld; vul hieronder alleen in wat daarbuiten is binnengekomen.',
      },
      fields: [
        {
          name: 'goal',
          type: 'number',
          min: 0,
          label: 'Doelbedrag in euro',
        },
        {
          name: 'raised',
          type: 'number',
          min: 0,
          defaultValue: 0,
          label: 'Buiten de website opgehaald, in euro',
          admin: {
            description:
              'Overboekingen, collectes en toezeggingen. Giften via de website komen hier automatisch bovenop, dus tel die hier niet bij op.',
          },
        },
      ],
    },
    {
      name: 'callToAction',
      type: 'group',
      localized: true,
      label: 'Oproep onderaan',
      admin: {
        description: 'De groene balk onderaan de pagina. Laat de kop leeg om hem te verbergen.',
      },
      fields: [
        { name: 'heading', type: 'text', label: 'Kop' },
        { name: 'label', type: 'text', label: 'Tekst op de knop' },
        { name: 'url', type: 'text', label: 'Adres' },
      ],
    },
    commissionField,
  ],
}
