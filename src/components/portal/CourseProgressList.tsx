import Image from 'next/image'
import Link from 'next/link'

import { OpenMoodleButton } from '@/components/courses/OpenMoodleButton'
import type { Messages } from '@/i18n'
import { getMoodleCourseId, type MoodleCourse } from '@/lib/moodle'
import type { Course, CourseEnrolment } from '@/payload-types'

/** A course followed in Moodle, with its page on this site when it has one. */
export type LinkedMoodleCourse = MoodleCourse & { siteCourse: Course | null }

type Row = {
  key: string
  title: string
  course: Course | null
  /** Null when nobody keeps track of it. */
  progress: number | null
  certificateId: number | null
  moodleCourseId: number | null
}

/**
 * One row per course. A course followed in both places is one course, and then
 * Moodle's progress counts, because that is where the lessons are.
 */
const toRows = (enrolments: CourseEnrolment[], moodle: LinkedMoodleCourse[]): Row[] => {
  const fromSite = enrolments.flatMap((enrolment): Row[] => {
    const course = typeof enrolment.course === 'object' ? enrolment.course : null

    if (!course) return []

    const moodleCourseId = getMoodleCourseId(course.registrationUrl)
    const following = moodle.find(({ id }) => id === moodleCourseId)

    return [
      {
        key: `site-${enrolment.id}`,
        title: course.title,
        course,
        progress: following?.progress ?? enrolment.progress ?? 0,
        certificateId: enrolment.completedAt ? enrolment.id : null,
        moodleCourseId,
      },
    ]
  })

  const fromMoodle = moodle
    .filter(({ id }) => !fromSite.some((row) => row.moodleCourseId === id))
    .map(({ id, title, progress, siteCourse }): Row => ({
      key: `moodle-${id}`,
      title: siteCourse?.title ?? title,
      course: siteCourse,
      progress,
      certificateId: null,
      moodleCourseId: id,
    }))

  return [...fromSite, ...fromMoodle]
}

/**
 * The "Mijn cursussen" row of docs/design/08: a card each, with a progress bar.
 *
 * A finished course also offers its certificate (ROADMAP 3.6). That link is
 * here rather than behind a fifth tab, which is where Mijn uren already set the
 * precedent: the mockup draws four tabs and this belongs to the course anyway.
 */
export function CourseProgressList({
  messages,
  enrolments,
  moodle = [],
}: {
  messages: Messages
  enrolments: CourseEnrolment[]
  moodle?: LinkedMoodleCourse[]
}) {
  const rows = toRows(enrolments, moodle)

  if (rows.length === 0) return <p>{messages.portalCoursesEmpty}</p>

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map(({ key, title, course, certificateId, moodleCourseId, ...row }) => {
        const image = typeof course?.image === 'object' ? course.image : null
        const progress = row.progress === null ? null : Math.max(0, Math.min(100, row.progress))

        return (
          <li key={key} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
            <div className="flex items-start gap-3">
              {image?.url ? (
                <Image
                  src={image.url}
                  alt={image.alt ?? ''}
                  width={64}
                  height={64}
                  className="size-16 shrink-0 rounded-md object-cover"
                />
              ) : (
                <span aria-hidden className="size-16 shrink-0 rounded-md bg-muted" />
              )}

              <span className="flex-1">
                {course ? (
                  <Link
                    href={`/cursussen/${course.slug}`}
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    {title}
                  </Link>
                ) : (
                  <span className="font-semibold text-primary">{title}</span>
                )}
                {course?.excerpt ? (
                  <span className="mt-1 block text-sm">{course.excerpt}</span>
                ) : null}
              </span>
            </div>

            {/*
              The bar is decoration: the figure beside it is the real content,
              and it carries the label. A native <progress> would announce its
              value as well, so a screen reader would hear the percentage
              twice; aria-hidden leaves one clear reading.
            */}
            {progress === null ? null : (
              <div className="flex items-center gap-3">
                <progress
                  aria-hidden
                  value={progress}
                  max={100}
                  className="h-2 flex-1 overflow-hidden rounded-full [&::-moz-progress-bar]:bg-accent [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-accent"
                />
                <span className="text-sm">
                  <span className="sr-only">{messages.portalCoursesProgress}: </span>
                  {progress}%
                </span>
              </div>
            )}

            {/*
              Offered only once the course is actually finished. `completedAt`
              is the test rather than the percentage, because it is the date the
              certificate carries: no date, nothing to put on it.
            */}
            {certificateId ? (
              <Link
                href={`/mijn/certificaten/${certificateId}`}
                className="text-sm text-accent underline underline-offset-4"
              >
                {messages.portalCertificateView}
              </Link>
            ) : null}

            {moodleCourseId ? (
              <OpenMoodleButton
                label={messages.coursesOpenLearning}
                courseId={moodleCourseId}
                courseTitle={title}
              />
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
