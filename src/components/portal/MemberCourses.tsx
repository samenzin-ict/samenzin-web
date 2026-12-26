import { Suspense } from 'react'

import { CourseProgressList } from '@/components/portal/CourseProgressList'
import type { Messages } from '@/i18n'
import { getMoodleCourseId, getMoodleCourses, isMoodleEnabled } from '@/lib/moodle'
import { getPayloadClient } from '@/lib/payload'
import type { CourseEnrolment, Member } from '@/payload-types'

type Props = { messages: Messages; member: Member; enrolments: CourseEnrolment[] }

/**
 * Everything the member follows, on the site and in Moodle, as one list.
 *
 * The site's own list is on screen at once and Moodle's part follows, so a slow
 * or absent Moodle never holds up the page.
 */
export function MemberCourses(props: Props) {
  const siteOnly = <CourseProgressList messages={props.messages} enrolments={props.enrolments} />

  if (!isMoodleEnabled()) return siteOnly

  return (
    <Suspense fallback={props.enrolments.length > 0 ? siteOnly : null}>
      <WithMoodle {...props} />
    </Suspense>
  )
}

async function WithMoodle({ messages, member, enrolments }: Props) {
  const moodleCourses = await getMoodleCourses(member)

  if (!moodleCourses) {
    return (
      <div className="space-y-4">
        <p className="rounded-md border border-border bg-secondary p-3 text-sm">
          {messages.portalLearningUnavailable}
        </p>
        {enrolments.length > 0 ? (
          <CourseProgressList messages={messages} enrolments={enrolments} />
        ) : null}
      </div>
    )
  }

  const payload = await getPayloadClient()
  const { docs: siteCourses } =
    moodleCourses.length > 0
      ? await payload.find({
          collection: 'courses',
          where: { registrationUrl: { like: '/course/view.php' } },
          overrideAccess: false,
          user: member,
          depth: 1,
          pagination: false,
        })
      : { docs: [] }

  return (
    <CourseProgressList
      messages={messages}
      enrolments={enrolments}
      moodle={moodleCourses.map((course) => ({
        ...course,
        siteCourse:
          siteCourses.find(
            ({ registrationUrl }) => getMoodleCourseId(registrationUrl) === course.id,
          ) ?? null,
      }))}
    />
  )
}
