'use server'

import { redirect } from 'next/navigation'

import { requireMember } from '@/lib/member-auth'
import { requestMoodleLogin } from '@/lib/moodle'
import { getCourseBySlug } from '@/lib/payload'

/**
 * Signs the member in to the learning environment and sends them there.
 *
 * The form may name a course, never an address: the address is read from the
 * published course, so this cannot be used to redirect somebody elsewhere.
 */
export async function openLearningEnvironment(formData: FormData): Promise<void> {
  const member = await requireMember()
  const slug = formData.get('course')
  const course = typeof slug === 'string' && slug ? await getCourseBySlug(slug) : null
  const loginUrl = await requestMoodleLogin(member, course?.registrationUrl)

  redirect(loginUrl ?? '/mijn/cursussen?leeromgeving=mislukt')
}
