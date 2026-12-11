import { defaultLocale, getMessages } from '@/i18n'

/*
 * Structural rather than tied to Event, so courses use the same badge. Two
 * components that both render a price would drift apart.
 */
export type Priced = { isFree?: boolean | null; amount?: number | null } | null

const euro = new Intl.NumberFormat(defaultLocale, {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})

/*
 * Courses word it differently from events. The internal regulation (art. 4.4)
 * makes the board fix every course's tariff before the course is announced, so
 * a course always says what it costs, and says so in full: "Bijdrage: € 10 per
 * cursusdeel", "Deelname is kosteloos", or, while the board has not decided,
 * that the tariff will be announced. An event keeps its short "Gratis" or "€ 10"
 * and shows nothing when no price is known.
 */
type Wording = 'event' | 'course'

/** The price, worded for an event or a course. */
export function PriceBadge({ price, wording = 'event' }: { price?: Priced; wording?: Wording }) {
  const messages = getMessages()
  const course = wording === 'course'

  if (price?.isFree) {
    return (
      <span className="shrink-0 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
        {course ? messages.coursesFree : messages.eventsFree}
      </span>
    )
  }

  if (typeof price?.amount === 'number') {
    const amount = euro.format(price.amount)
    return (
      <span className="shrink-0 rounded-full bg-cta px-3 py-1 text-xs font-medium text-cta-foreground">
        {course
          ? `${messages.coursesContributionPrefix} ${amount} ${messages.coursesContributionSuffix}`
          : amount}
      </span>
    )
  }

  if (course) {
    return (
      <span className="shrink-0 rounded-full border border-border px-3 py-1 text-xs font-medium">
        {messages.coursesContributionPending}
      </span>
    )
  }

  return null
}
