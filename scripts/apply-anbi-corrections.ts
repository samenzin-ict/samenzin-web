/**
 * Brings the site in line with the reply to the Belastingdienst's ANBI
 * "voornemen tot afwijzing" (December 2026). The letter says the corrections
 * are visible on the site, and the inspector will look.
 *
 *   bash scripts/load.sh --uploads apply-anbi-corrections.ts dev                   # dry run
 *   APPLY=1 bash scripts/load.sh --uploads apply-anbi-corrections.ts dev           # writes
 *   APPLY=1 bash scripts/load.sh --uploads apply-anbi-corrections.ts production
 *
 * Without APPLY=1 nothing is written: every change is listed with whether it
 * found its target. Run the dry run first on every database and read it.
 *
 * The Dutch texts come from "Website — ANBI için yapılması gerekenler", version
 * 2 of 1 December 2026, and must match the beleidsplan and the huishoudelijk
 * reglement word for word. Do not polish them here; change the documents first.
 * Changes marked PROPOSAL are not in that document: they remove the leftovers
 * of the dropped student housing plan that it did not give text for, and were
 * written to be approved by the board before production.
 *
 * Content is changed where it lives, not rebuilt: a rule rewrites a sentence or
 * a list item it recognises and leaves the rest of the field alone, so edits
 * made in the admin panel since the Word files were loaded survive. Every rule
 * is written so that it no longer matches once applied, which makes a second
 * run a no-op.
 *
 * Needs the migration 20261202_215208_anbi_trade_name_project_link on the
 * target database, which the deploy of this commit runs.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import config from '@payload-config'
import { getPayload } from 'payload'

import type { AnbiGegeven, Page, Project, SiteSetting } from '../src/payload-types'
import { toLexical, type TextBlock } from './lexical'
import { MAIN_NAVIGATION } from './navigation'

const APPLY = process.env.APPLY === '1'
const dirname = path.dirname(fileURLToPath(import.meta.url))
const BANNER = path.resolve(dirname, '..', '.devseed', 'project-images', 'cursussen-en-lessenreeksen.png')

// ---------------------------------------------------------------------------
// Texts. Verbatim from the document unless marked PROPOSAL.
// ---------------------------------------------------------------------------

/** Item 1: the activity list on /anbi. */
const ACTIVITY_STUDY =
  'Studieondersteuning voor studerenden bij wie werk en studie financieel niet langer te verenigen zijn. De stichting voldoet studiekosten waar mogelijk rechtstreeks aan de onderwijsinstelling of de leverancier. Aan de ondersteuning is geen tegenprestatie verbonden: van de student wordt geen vrijwilligerswerk, presentatie, verslag of andere prestatie verlangd. De voorwaarden en de aanvraagroute staan op de pagina Studieondersteuning.'

/** Item 6. */
const ACTIVITY_RETREATS =
  "Meerdaagse retraites en bezinningsprogramma's over zingeving, ethiek en samenleven. De deelnemersbijdrage ligt niet boven de integrale kostprijs. Een deel van de beschikbare plaatsen wordt aangeboden tegen een gereduceerd tarief of kosteloos; niemand wordt om financiële redenen van deelname uitgesloten. Daarvoor zijn geen financiële stukken nodig."

/** Item 3a. */
const ACTIVITY_ROOMS =
  'Ruimten voor bezinning en gebed, en op termijn zalen en een bibliotheek die ten dienste staan van de eigen activiteiten van de stichting. In deze beleidsperiode betreft dit onderdeel in hoofdzaak voorbereiding, haalbaarheidsonderzoek en de opbouw van een bestemmingsreserve. De stichting zal in deze beleidsperiode geen woonruimte verwerven of verhuren.'

/** Item 7. */
const INCOME_SPREAD =
  'De stichting streeft ernaar dat geen enkele inkomstenbron duurzaam meer dan veertig procent van de totale baten uitmaakt. In de opbouwfase is het aandeel van de giften onvermijdelijk hoger; de begroting laat zien dat dit aandeel tot 2029 geleidelijk daalt naarmate de subsidies, de deelnemersbijdragen en de opbrengst van publicaties toenemen.'

/** Item 8, the whole Beloningsbeleid section. */
const REMUNERATION = [
  'Bestuurders ontvangen voor hun werkzaamheden geen beloning. Zij hebben uitsluitend recht op vergoeding van werkelijk gemaakte en met bewijsstukken onderbouwde onkosten. De stichting kent geen vacatiegeld toe.',
  'Ook commissieleden, de docenten van de cursussen en lessenreeksen en overige vrijwilligers ontvangen geen beloning. Voor hen geldt vergoeding van werkelijk gemaakte onkosten en, indien het bestuur daartoe besluit, een forfaitaire vrijwilligersvergoeding binnen de grensbedragen van de vrijwilligersregeling van de Belastingdienst en binnen het in de begroting beschikbare bedrag. Een toekenning geschiedt uitsluitend bij bestuursbesluit en wordt in de notulen vastgelegd.',
  'De stichting heeft geen personeel in dienst.',
]

/** Item 9. */
const TRADE_NAME = 'SAMENZIN'

/** Item 2: the body of /projecten/studieondersteuning. */
const STUDY_BODY: TextBlock[] = [
  { type: 'h2', text: 'Studieondersteuning — voorwaarden en aanvraag' },
  {
    type: 'p',
    text: 'De stichting ondersteunt studerenden bij wie de studieresultaten in gevaar komen doordat werk en studie financieel niet langer te verenigen zijn. De regeling staat open voor iedere studerende die aan de onderstaande voorwaarden voldoet.',
  },
  {
    type: 'p',
    text: [
      { text: 'Voor wie.', bold: true },
      { text: ' Een aanvraag wordt in behandeling genomen wanneer aan alle onderstaande voorwaarden is voldaan:' },
    ],
  },
  {
    type: 'ul',
    items: [
      'je staat ingeschreven bij een erkende onderwijsinstelling in Nederland;',
      'je werkt gemiddeld meer dan twaalf uur per week naast je studie, gerekend over de laatste drie maanden;',
      'je besteedbaar inkomen na vaste lasten is onvoldoende om je studiekosten te dragen;',
      'je hebt een beroep gedaan op de voorzieningen waarop je recht hebt, waaronder studiefinanciering en de aanvullende beurs — aangevraagd, toegekend of gemotiveerd afgewezen;',
      'er is geen onherstelbare studieachterstand; voortzetting van de opleiding is reëel.',
    ],
  },
  { type: 'p', text: 'Het bestuur weegt je studievoortgang en je financiële noodzaak in onderlinge samenhang.' },
  {
    type: 'p',
    text: [
      { text: 'Wat de stichting doet.', bold: true },
      {
        text: ' Wij voldoen studiekosten waar mogelijk rechtstreeks aan de instelling of de leverancier: collegegeld of lesgeld, boeken en leermiddelen, een voor de opleiding noodzakelijke laptop en reiskosten naar de opleiding. Is rechtstreekse betaling niet passend, dan ontvang je zelf een bijdrage. De ondersteuning is aanvullend: zij treedt niet in de plaats van inkomen of studiefinanciering.',
      },
    ],
  },
  {
    type: 'p',
    text: [
      { text: 'Geen tegenprestatie.', bold: true },
      {
        text: ' Er staat niets tegenover. Wij verlangen geen presentatie, geen verslag en geen inzet voor de stichting. Je bent welkom als vrijwilliger, maar dat staat volledig los van de ondersteuning en is nooit een voorwaarde.',
      },
    ],
  },
  {
    type: 'p',
    text: [
      { text: 'Wie geen aanvraag kan doen.', bold: true },
      {
        text: ' Ondersteuning wordt niet toegekend aan een bestuurder van de stichting, aan een bloed- of aanverwant tot en met de tweede graad van een bestuurder, of aan een lid van diens huishouden.',
      },
    ],
  },
  { type: 'p', text: [{ text: 'Hoe de aanvraag verloopt.', bold: true }] },
  {
    type: 'ol',
    items: [
      'Je stuurt een e-mail naar studie@samenzin.org met je naam, je opleiding en in het kort je situatie. Stuur in deze eerste mail nog geen bewijsstukken mee.',
      'Wij nodigen je uit voor een gesprek.',
      'Het bestuur beslist. De beoordeling en de uitkomst leggen wij schriftelijk vast.',
      'Bij toekenning ontvang je een toekenningsbrief met de begin- en einddatum, het doel van de bijdrage en de voorwaarden voor beëindiging.',
    ],
  },
  { type: 'p', text: 'Een aanvraag op voordracht van een derde is mogelijk, maar niet vereist.' },
  {
    type: 'p',
    text: [
      { text: 'Vertrouwelijkheid.', bold: true },
      {
        text: ' Je aanvraag wordt alleen ingezien door de bestuurders die erover beslissen. De identiteit van ondersteunde studenten maken wij niet openbaar. Gegevens van een niet toegekende aanvraag verwijderen wij kort na het besluit.',
      },
    ],
  },
  {
    type: 'p',
    text: [
      { text: 'Let op.', bold: true },
      {
        text: ' Ga zelf na welke gevolgen een bijdrage heeft voor je eigen situatie, bijvoorbeeld voor toeslagen of een uitkering binnen het huishouden. Wij wijzen je daar bij een toekenning ook schriftelijk op.',
      },
    ],
  },
]

/** Item 15: the programme description on the retreats project. */
const RETREAT_PROGRAMME =
  'Een meerdaags programma met lezingen, gespreksgroepen, stilte en persoonlijke bezinning. Het programma is inhoudelijk van aard en dient de vorming en de levensbeschouwelijke verdieping van de deelnemers; het strekt niet tot vermaak, vakantie of recreatie.'

/** Item 3b: the former student housing project. */
const ROOMS = {
  oldSlug: 'studentenhuisvesting-en-ruimten-voor-bezinning',
  slug: 'ruimten-voor-bezinning-en-gebed',
  title: 'Ruimten voor bezinning en gebed',
  excerpt:
    'Ruimten waar mensen in rust tot bezinning en gebed kunnen komen, en op termijn zalen en een bibliotheek voor de eigen activiteiten van de stichting. Open voor iedere belangstellende, ongeacht herkomst of overtuiging.',
  body: [
    'Tot de langetermijnplannen van de stichting behoort het tot stand brengen van ruimten waar mensen in rust tot bezinning en gebed kunnen komen. Dit onderdeel vloeit rechtstreeks voort uit de statutaire doelstelling: artikel 2 lid 2 van de statuten noemt het oprichten en in stand houden van een moskee en/of gebedsruimte uitdrukkelijk. De ruimten staan open voor iedere belangstellende, ongeacht herkomst of overtuiging; er geldt geen lidmaatschap en geen toelatingsvoorwaarde.',
    "Daarnaast beoogt de stichting op termijn te beschikken over zalen en een bibliotheek die ten dienste staan van haar eigen activiteiten: de cursussen en lessenreeksen, de bezinningsprogramma's, de ontmoetingsactiviteiten en het Taalmaatje.",
    'In deze beleidsperiode betreft het werk in hoofdzaak voorbereiding en haalbaarheidsonderzoek: locatiekeuze, financieringsvormen, juridische structuur en de fiscale gevolgen. Vanaf 2027 bouwt de stichting daarnaast een bestemmingsreserve op uit giften die de gever uitdrukkelijk voor dit doel bestemt. De stichting zal in deze beleidsperiode geen woonruimte verwerven of verhuren.',
  ],
}

/** Item 5: the eighth project card, which points at /cursussen. */
const COURSES_PROJECT = {
  slug: 'cursussen-en-lessenreeksen',
  title: 'Cursussen en lessenreeksen',
  excerpt:
    'Lessenreeksen en cursussen die voor iedere belangstellende openstaan: Koranisch Arabisch, Sira, en cursussen over taal, opvoeding en samenleven.',
  linkTo: '/cursussen',
  /** Between Publicaties and Sociale evenementen, as in the beleidsplan. */
  after: 'publicaties',
}

/** Item 4: the introduction on /cursussen, the "Activiteiten" page. */
const COURSES_PAGE = {
  slug: 'cursussen',
  title: 'Cursussen en lessenreeksen',
  body: [
    {
      type: 'p',
      text: 'De stichting verzorgt lessenreeksen en cursussen die voor iedere belangstellende openstaan. Er geldt geen lidmaatschap en geen toelatingsvoorwaarde, ongeacht herkomst of overtuiging.',
    },
    {
      type: 'p',
      text: [
        { text: 'Koranisch Arabisch.', bold: true },
        {
          text: ' Een reeks lessen in opeenvolgende niveaus, waarin deelnemers de taal van de Koran leren lezen en begrijpen. De reeks is opgebouwd uit afgeronde cursusdelen met een vast aantal bijeenkomsten. Status: loopt.',
        },
      ],
    },
    {
      type: 'p',
      text: [
        { text: 'Sira — de levensbeschrijving van de profeet.', bold: true },
        {
          text: ' Een reeks lezingen over de geschiedenis en de ethische betekenis van het leven van de profeet Mohammed, met aandacht voor wat daaruit volgt voor het samenleven in Nederland. Status: loopt.',
        },
      ],
    },
    {
      type: 'p',
      text: [
        { text: 'In ontwikkeling.', bold: true },
        { text: ' De stichting ontwikkelt daarnaast cursussen op het gebied van taal, opvoeding, zingeving en samenleven.' },
      ],
    },
    {
      type: 'p',
      text: [
        { text: 'Deelname en kosten.', bold: true },
        {
          text: ' Een deel van de cursussen wordt kosteloos aangeboden. Bij de overige voldoen deelnemers ten hoogste een bescheiden bijdrage die niet boven de kostprijs ligt. Niemand wordt om financiële redenen van deelname uitgesloten: wie de bijdrage niet kan voldoen, neemt kosteloos of tegen een gereduceerd tarief deel. Daarvoor zijn geen financiële stukken nodig; een verklaring volstaat. Met cursussen wordt geen winst beoogd.',
        },
      ],
    },
    {
      type: 'p',
      text: [
        { text: 'Aanmelden.', bold: true },
        {
          text: ' De data en de aanmelding worden aangekondigd op deze pagina en via onze sociale kanalen. Vragen? Mail naar info@samenzin.org.',
        },
      ],
    },
  ] satisfies TextBlock[],
}

/** Item 3c: the long-term line on /over-ons. */
const OVER_ONS_LONG_TERM =
  'Op termijn wil de stichting beschikken over ruimten voor bezinning en gebed, en over zalen en een bibliotheek voor haar eigen activiteiten. De stichting zal in deze beleidsperiode geen woonruimte verwerven of verhuren.'

// ---------------------------------------------------------------------------
// Rewriting strings inside stored content
// ---------------------------------------------------------------------------

type Rule = {
  /** What the report calls it. */
  name: string
  pattern: RegExp
  replacement: string
  /** PROPOSAL: not in the document, needs the board's approval. */
  proposal?: boolean
}

type Hits = Map<Rule, number>

/**
 * Applies the rules to every string in a value: the text nodes of a Lexical
 * document and plain text fields alike. Returns a new value and counts hits.
 */
const rewrite = <T>(value: T, rules: Rule[], hits: Hits): T => {
  if (typeof value === 'string') {
    let text: string = value
    for (const rule of rules) {
      if (rule.pattern.test(text)) {
        hits.set(rule, (hits.get(rule) ?? 0) + 1)
        text = text.replace(rule.pattern, rule.replacement)
      }
    }
    return text as T
  }
  if (Array.isArray(value)) return value.map((item: unknown) => rewrite(item, rules, hits)) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, rewrite(item, rules, hits)]),
    ) as T
  }
  return value
}

/** All the text in a value, for "is this already done?" checks. */
const textOf = (value: unknown): string => {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.map(textOf).join(' ')
  if (value && typeof value === 'object') return Object.values(value).map(textOf).join(' ')
  return ''
}

const report: string[] = []
let unmatched = 0

/** Reports each rule: applied, already done, or not found. */
const note = (where: string, rules: Rule[], hits: Hits, after: unknown) => {
  const text = textOf(after)
  for (const rule of rules) {
    const count = hits.get(rule) ?? 0
    const tag = rule.proposal ? ' [PROPOSAL]' : ''
    if (count > 0) report.push(`  change   ${where}: ${rule.name}${tag}`)
    else if (text.includes(rule.replacement.slice(0, 60))) report.push(`  done     ${where}: ${rule.name}${tag}`)
    else {
      report.push(`  MISSING  ${where}: ${rule.name}${tag} — not found, check by hand`)
      unmatched += 1
    }
  }
}

const line = (status: 'change' | 'done' | 'MISSING', text: string) => {
  report.push(`  ${status.padEnd(8)} ${text}`)
  if (status === 'MISSING') unmatched += 1
}

// ---------------------------------------------------------------------------

const payload = await getPayload({ config })
console.log(APPLY ? 'Writing.\n' : 'Dry run: nothing is written. Set APPLY=1 to write.\n')

// --- /anbi -----------------------------------------------------------------

{
  const anbi: AnbiGegeven = await payload.findGlobal({ slug: 'anbi-gegevens', depth: 0, overrideAccess: true })
  const data: Partial<AnbiGegeven> = {}

  const activityRules: Rule[] = [
    { name: 'activiteit Studiebeurzen → Studieondersteuning (1)', pattern: /^Studiebeurzen\b[\s\S]*$/, replacement: ACTIVITY_STUDY },
    { name: 'activiteit Retraites: "ten minste 20%" → "een deel" (6)', pattern: /^Retraites en bezinningsprogramma[’']s\s+—[\s\S]*$/, replacement: ACTIVITY_RETREATS },
    { name: 'activiteit Studentenhuisvesting → ruimten voor bezinning (3a)', pattern: /^Studentenhuisvesting\b[\s\S]*$/, replacement: ACTIVITY_ROOMS },
  ]
  const incomeRules: Rule[] = [
    { name: 'inkomstenbron 40% als streven (7)', pattern: /Er wordt naar gestreefd dat geen enkele inkomstenbron[^.]*\./, replacement: INCOME_SPREAD },
    { name: '"geoormerkte giften voor het huisvestingsfonds"', pattern: /geoormerkte giften voor het huisvestingsfonds/, replacement: 'geoormerkte giften voor een bepaald project', proposal: true },
  ]
  const assetRules: Rule[] = [
    { name: '"iedere toegekende studiebeurs"', pattern: /iedere toegekende studiebeurs/, replacement: 'iedere toegekende studieondersteuning', proposal: true },
    { name: '"bestemmingsreserve huisvesting"', pattern: /een bestemmingsreserve huisvesting waarvan/, replacement: 'een bestemmingsreserve voor ruimten voor bezinning en gebed, waarvan', proposal: true },
  ]
  const boardRules: Rule[] = [
    { name: 'commissie huisvesting', pattern: /, vrouwenwerking en huisvesting\./, replacement: ' en vrouwenwerking.', proposal: true },
  ]
  const supportRules: Rule[] = [
    {
      name: 'gift voor het huisvestingsfonds',
      pattern: /^Wilt u specifiek aan de toekomstige studentenhuisvesting bijdragen[\s\S]*$/,
      replacement:
        'Wilt u specifiek bijdragen aan de toekomstige ruimten voor bezinning en gebed, vermeld dan “ruimten voor bezinning” bij uw overboeking. Deze giften worden apart geadministreerd en uitsluitend aan dat doel besteed.',
      proposal: true,
    },
  ]

  const fields = [
    ['policyActivities', activityRules],
    ['policyIncome', incomeRules],
    ['policyAssets', assetRules],
    ['boardComposition', boardRules],
    ['supportText', supportRules],
  ] as const

  for (const [field, rules] of fields) {
    const hits: Hits = new Map()
    const after = rewrite(anbi[field], rules, hits)
    note(`/anbi ${field}`, rules, hits, after)
    if (hits.size > 0) Object.assign(data, { [field]: after })
  }

  if (textOf(anbi.remunerationPolicy).includes('forfaitaire vrijwilligersvergoeding')) {
    line('done', '/anbi beloningsbeleid (8)')
  } else {
    data.remunerationPolicy = toLexical(REMUNERATION.map((text) => ({ type: 'p', text })))
    line('change', '/anbi beloningsbeleid (8)')
  }

  if (anbi.tradeName === TRADE_NAME) line('done', '/anbi gebruikte naam SAMENZIN (9)')
  else {
    data.tradeName = TRADE_NAME
    line('change', '/anbi gebruikte naam SAMENZIN (9)')
  }

  if (APPLY && Object.keys(data).length > 0) {
    await payload.updateGlobal({ slug: 'anbi-gegevens', data, overrideAccess: true })
  }
}

// --- projects --------------------------------------------------------------

const findProject = async (slug: string): Promise<Project | undefined> =>
  (
    await payload.find({
      collection: 'projects',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
    })
  ).docs[0]

const saveProject = async (id: number, data: Partial<Project>) => {
  if (APPLY) {
    await payload.update({ collection: 'projects', id, data: { ...data, _status: 'published' }, overrideAccess: true })
  }
}

// Item 2: Studieondersteuning.
{
  const project = await findProject('studieondersteuning')
  if (!project) line('MISSING', '/projecten/studieondersteuning (2)')
  else if (textOf(project.body).includes('Hoe de aanvraag verloopt')) line('done', '/projecten/studieondersteuning: voorwaarden en aanvraag (2)')
  else {
    // "Voor wie" said "op voordracht"; the body now covers who may apply.
    const details = (project.details ?? []).filter((detail) => detail.label.trim().toLowerCase() !== 'voor wie')
    await saveProject(project.id, { body: toLexical(STUDY_BODY), details })
    line('change', '/projecten/studieondersteuning: voorwaarden en aanvraag, "Voor wie" weg (2)')
  }
}

// Item 15: the retreats project.
{
  const { docs } = await payload.find({
    collection: 'projects',
    where: { title: { like: 'Retraites en bezinningsprogramma' } },
    limit: 1,
    depth: 0,
    draft: true,
    overrideAccess: true,
  })
  const project = docs[0]
  const rules: Rule[] = [
    { name: '"ruimte om te ontspannen" → programma (15)', pattern: /^[^]*\bontspannen\b[^]*$/, replacement: RETREAT_PROGRAMME },
    { name: '"20%" → "een deel" (6)', pattern: /ten minste 20\s?%/gi, replacement: 'een deel' },
  ]
  if (!project) line('MISSING', 'project Retraites en bezinningsprogramma’s (15)')
  else {
    const hits: Hits = new Map()
    const body = rewrite(project.body, rules, hits)
    const details = rewrite(project.details, rules, hits)
    note(`/projecten/${project.slug}`, rules.slice(0, 1), hits, body)
    if ((hits.get(rules[1]) ?? 0) > 0) line('change', `/projecten/${project.slug}: "20%"`)
    if (hits.size > 0) await saveProject(project.id, { body, details })
  }
}

// Item 3b: student housing becomes the rooms for reflection and prayer.
{
  const old = await findProject(ROOMS.oldSlug)
  const current = await findProject(ROOMS.slug)
  if (current && !old) line('done', `/projecten/${ROOMS.slug} (3b)`)
  else if (!old) line('MISSING', `/projecten/${ROOMS.oldSlug} (3b)`)
  else {
    await saveProject(old.id, {
      title: ROOMS.title,
      slug: ROOMS.slug,
      excerpt: ROOMS.excerpt,
      body: toLexical(ROOMS.body.map((text) => ({ type: 'p', text }))),
      phase: 'in-voorbereiding',
    })
    line('change', `/projecten/${ROOMS.oldSlug} → /projecten/${ROOMS.slug}, titel, kaart en tekst (3b)`)
  }
}

// Item 5: the courses card, after Publicaties.
{
  const existing = await findProject(COURSES_PROJECT.slug)
  if (existing) line('done', `project ${COURSES_PROJECT.title} (5)`)
  else {
    const after = await findProject(COURSES_PROJECT.after)
    const order = (after?.order ?? 0) + 1

    if (APPLY) {
      // Make room: everything from that place onwards moves down one.
      const { docs } = await payload.find({
        collection: 'projects',
        where: { order: { greater_than_equal: order } },
        limit: 100,
        depth: 0,
        draft: true,
        overrideAccess: true,
      })
      for (const project of docs) {
        await payload.update({
          collection: 'projects',
          id: project.id,
          data: { order: (project.order ?? order) + 1 },
          overrideAccess: true,
        })
      }

      let image: number | undefined
      if (fs.existsSync(BANNER)) {
        const media = await payload.create({
          collection: 'media',
          data: { alt: `Decoratief patroon in de huisstijl bij ${COURSES_PROJECT.title}` },
          filePath: BANNER,
          overrideAccess: true,
        })
        image = media.id
      }

      await payload.create({
        collection: 'projects',
        data: {
          title: COURSES_PROJECT.title,
          slug: COURSES_PROJECT.slug,
          excerpt: COURSES_PROJECT.excerpt,
          linkTo: COURSES_PROJECT.linkTo,
          phase: 'loopt',
          order,
          ...(image ? { image } : {}),
          _status: 'published',
        },
        overrideAccess: true,
      })
    }
    line(
      'change',
      `project ${COURSES_PROJECT.title}, plaats ${order}, verwijst naar ${COURSES_PROJECT.linkTo}${fs.existsSync(BANNER) ? '' : ' (zonder afbeelding: run make-project-images.py)'} (5)`,
    )
  }
}

// --- pages -----------------------------------------------------------------

const findPage = async (slug: string): Promise<Page | undefined> =>
  (
    await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
    })
  ).docs[0]

// Item 4: the introduction on /cursussen.
{
  const page = await findPage(COURSES_PAGE.slug)
  if (page) line('done', `/${COURSES_PAGE.slug} inleiding (4)`)
  else {
    if (APPLY) {
      await payload.create({
        collection: 'pages',
        data: {
          title: COURSES_PAGE.title,
          slug: COURSES_PAGE.slug,
          body: [{ blockType: 'richText', content: toLexical(COURSES_PAGE.body) }],
          _status: 'published',
        },
        overrideAccess: true,
      })
    }
    line('change', `/${COURSES_PAGE.slug} inleiding "Cursussen en lessenreeksen" (4)`)
  }
}

// Item 3c on /over-ons.
{
  const page = await findPage('over-ons')
  const rules: Rule[] = [
    { name: 'langetermijndoel zonder studentenhuisvesting (3c)', pattern: /^Op langere termijn willen wij studentenhuisvesting[\s\S]*$/, replacement: OVER_ONS_LONG_TERM },
  ]
  // The commission sentence on /over-ons is the ANBI field boardComposition,
  // which the board block reads; it is corrected above.
  if (!page) line('MISSING', '/over-ons')
  else {
    const hits: Hits = new Map()
    const body = rewrite(page.body, rules, hits)
    note('/over-ons', rules, hits, body)
    if (APPLY && hits.size > 0) {
      await payload.update({ collection: 'pages', id: page.id, data: { body, _status: 'published' }, overrideAccess: true })
    }
  }
}

// --- menu ------------------------------------------------------------------

// Items 4 and 10: the two submenus, from scripts/navigation.ts. The other
// entries are left as they are in the admin panel.
{
  const settings: SiteSetting = await payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: true })
  const menu = settings.mainNavigation ?? []
  let changed = false

  const next = menu.map((item) => {
    const children = MAIN_NAVIGATION.find((entry) => entry.label === item.label)?.children
    if (!children) return item
    const same = JSON.stringify((item.children ?? []).map(({ label, url }) => ({ label, url }))) === JSON.stringify(children)
    if (same) {
      line('done', `menu ${item.label}`)
      return item
    }
    changed = true
    line('change', `menu ${item.label}: ${children.map((child) => child.label).join(' · ')}`)
    return { ...item, children }
  })

  if (APPLY && changed) {
    await payload.updateGlobal({ slug: 'site-settings', data: { mainNavigation: next }, overrideAccess: true })
  }
}

// ---------------------------------------------------------------------------

console.log(report.join('\n'))
console.log(
  `\n${unmatched === 0 ? 'Every change found its target.' : `${unmatched} change(s) found no target; see MISSING above.`}`,
)
if (!APPLY) console.log('Dry run. Nothing was written.')
process.exit(0)
