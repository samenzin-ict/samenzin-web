import { EnrolPanel } from '@/components/courses/EnrolPanel'
import { OpenMoodleButton } from '@/components/courses/OpenMoodleButton'
import type { Messages } from '@/i18n'
import { getMoodleCourses, isMoodleCourseOpen } from '@/lib/moodle'
import type { Member } from '@/payload-types'

/**
 * Enrolling in a course that lives in Moodle, for a signed-in member.
 *
 * The ordinary panel does the enrolling, in both places at once. It is left out
 * when Moodle does not let people join freely (a paid course) or does not
 * answer: then the only way in is through Moodle.
 */
export async function MoodleCoursePanel({
  messages,
  member,
  moodleCourseId,
  courseId,
  slug,
  enrolment,
}: {
  messages: Messages
  member: Member
  moodleCourseId: number
  courseId: number
  slug: string
  enrolment: { id: number; progress: number } | null
}) {
  const courses = await getMoodleCourses(member)
  const following = courses?.find(({ id }) => id === moodleCourseId)
  const canEnrol =
    !enrolment && !following && courses !== null && (await isMoodleCourseOpen(moodleCourseId))

  return (
    <div className="space-y-3">
      {enrolment || canEnrol ? (
        <EnrolPanel
          messages={messages}
          courseId={courseId}
          slug={slug}
          enrolment={
            enrolment && {
              id: enrolment.id,
              progress: following?.progress ?? enrolment.progress,
            }
          }
          isMember
        />
      ) : following ? (
        <p className="rounded-md border border-border bg-secondary p-3 text-sm">
          {messages.coursesEnrolled}
          {following.progress ? ` ${messages.coursesEnrolProgress}: ${following.progress}%.` : ''}
        </p>
      ) : null}

      {canEnrol ? null : (
        <OpenMoodleButton
          label={messages.coursesOpenLearning}
          courseId={moodleCourseId}
          className="w-full"
        />
      )}
    </div>
  )
}
