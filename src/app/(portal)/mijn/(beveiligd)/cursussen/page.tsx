import type { Metadata } from 'next'
import Link from 'next/link'

import { CourseProgressList } from '@/components/portal/CourseProgressList'
import { Button } from '@/components/ui/button'
import { getMessages } from '@/i18n'
import { getEnrolments } from '@/lib/portal'
import { requireMember } from '@/lib/member-auth'
import { isMoodleEnabled } from '@/lib/moodle'
import { getPayloadClient } from '@/lib/payload'

import { openLearningEnvironment } from './actions'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Mijn cursussen',
  robots: { index: false, follow: false },
}

/** The courses this member is following, with progress. ROADMAP 3.4. */
export default async function PortalCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ leeromgeving?: string | string[] }>
}) {
  const member = await requireMember()
  const payload = await getPayloadClient()
  const messages = getMessages()
  const enrolments = await getEnrolments(payload, member)
  const learningFailed = (await searchParams).leeromgeving === 'mislukt'

  return (
    <section className="space-y-6">
      <h1 className="font-heading text-3xl sm:text-4xl">{messages.portalCoursesTitle}</h1>

      {isMoodleEnabled() ? (
        <div className="space-y-3 rounded-lg border border-border bg-card p-5">
          <p>{messages.portalLearningBody}</p>
          {learningFailed ? (
            <p role="alert" className="font-medium text-destructive">
              {messages.portalLearningError}
            </p>
          ) : null}
          <form action={openLearningEnvironment}>
            <Button type="submit" variant="cta">
              {messages.portalLearningOpen}
            </Button>
          </form>
        </div>
      ) : null}

      <CourseProgressList messages={messages} enrolments={enrolments} />

      <p>
        <Link
          href="/mijn/certificaten"
          className="text-accent underline underline-offset-4"
        >
          {messages.portalCertificatesLink}
        </Link>
      </p>
    </section>
  )
}
