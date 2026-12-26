'use server'

import { redirect } from 'next/navigation'

import { requireMember } from '@/lib/member-auth'
import { enrolInMoodle, getMoodleCourseId, requestMoodleLogin } from '@/lib/moodle'
import { getPayloadClient } from '@/lib/payload'
import { getEnrolments } from '@/lib/portal'

/**
 * Signs the member in to the learning environment and sends them there.
 *
 * First it passes on enrolments Moodle does not have yet: somebody may have
 * enrolled on the site before the course was connected.
 *
 * The form may name a course by number, never by address, so this cannot be
 * used to redirect somebody elsewhere.
 */
export async function openLearningEnvironment(formData: FormData): Promise<void> {
  const member = await requireMember()
  const requested = Number(formData.get('moodleCourse'))
  const courseId = Number.isInteger(requested) && requested > 0 ? requested : null

  const enrolments = await getEnrolments(await getPayloadClient(), member)
  const connected = enrolments.flatMap(({ course }) => {
    const id = typeof course === 'object' ? getMoodleCourseId(course.registrationUrl) : null
    return id ? [id] : []
  })

  // The first call may create the account, so it goes before the sign-in link
  // and the calls go one by one. One that fails is tried again next time.
  for (const id of connected) {
    if (!(await enrolInMoodle(member, id))) break
  }

  const loginUrl = await requestMoodleLogin(member, courseId)

  redirect(loginUrl ?? '/mijn/cursussen?leeromgeving=mislukt')
}
