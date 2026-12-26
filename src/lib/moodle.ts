import { cache } from 'react'

import type { Member } from '@/payload-types'

/**
 * The learning environment: a separate Moodle on its own subdomain.
 *
 * The site does not depend on it. Without MOODLE_URL and MOODLE_TOKEN every
 * function here says "off" and the pages render as they did before Moodle
 * existed. With Moodle down, reads give up after a few seconds and return null,
 * and the page shows what the site itself knows.
 *
 * A course is connected by putting its Moodle address in the Aanmeldlink.
 */

const READ_TIMEOUT_MS = 3_000
const WRITE_TIMEOUT_MS = 8_000

/** Moodle's built-in student role. It has this id in every installation. */
const STUDENT_ROLE_ID = 5

type MoodleConfig = { url: URL; token: string }
type MoodleMember = Pick<Member, 'id' | 'name' | 'email'>

export type MoodleCourse = {
  id: number
  title: string
  /** Null when the course does not track completion. */
  progress: number | null
}

const getConfig = (): MoodleConfig | null => {
  const url = process.env.MOODLE_URL?.trim()
  const token = process.env.MOODLE_TOKEN?.trim()

  if (!url || !token || !URL.canParse(url)) return null

  return { url: new URL(url), token }
}

export const isMoodleEnabled = (): boolean => getConfig() !== null

const isMoodleUrl = (link: string | null | undefined): link is string => {
  const config = getConfig()

  if (!config || !link || !URL.canParse(link)) return false

  return new URL(link).origin === config.url.origin
}

/** The Moodle course an Aanmeldlink leads to, or null when it leads elsewhere. */
export const getMoodleCourseId = (link: string | null | undefined): number | null => {
  if (!isMoodleUrl(link)) return null

  const url = new URL(link)
  const id = Number(url.searchParams.get('id'))

  return url.pathname.endsWith('/course/view.php') && Number.isInteger(id) && id > 0 ? id : null
}

type MoodleResult<T> = { ok: true; data: T } | { ok: false }

/**
 * One web service call. A failure is logged without the request, which holds
 * the token and the member's details.
 */
async function callMoodle<T>(
  wsfunction: string,
  params: Record<string, string | number>,
  timeout: number,
): Promise<MoodleResult<T>> {
  const config = getConfig()

  if (!config) return { ok: false }

  const body = new URLSearchParams({
    wstoken: config.token,
    wsfunction,
    moodlewsrestformat: 'json',
  })
  for (const [key, value] of Object.entries(params)) body.set(key, String(value))

  try {
    const response = await fetch(new URL('/webservice/rest/server.php', config.url), {
      method: 'POST',
      body,
      cache: 'no-store',
      signal: AbortSignal.timeout(timeout),
    })
    const data = (await response.json()) as T & { exception?: string; errorcode?: string }

    if (!response.ok || data?.exception) {
      console.error('Moodle refused', wsfunction, response.status, data?.errorcode)
      return { ok: false }
    }

    return { ok: true, data }
  } catch (error) {
    console.error(
      'Moodle could not be reached',
      wsfunction,
      error instanceof Error ? error.name : 'unknown',
    )
    return { ok: false }
  }
}

const accountName = (member: MoodleMember): string => `member-${member.id}`

/** Moodle insists on two names; a member has one field. */
const splitName = (name: string): { firstname: string; lastname: string } => {
  const [firstname = '-', ...rest] = name.trim().split(/\s+/).filter(Boolean)

  return { firstname, lastname: rest.join(' ') || '-' }
}

/**
 * Asks Moodle for a sign-in link for this member. It works once, for a minute.
 * Moodle creates the account when there is none yet.
 *
 * The account is found by `idnumber`, never by e-mail address: anybody can
 * register in Moodle, so an address there proves nothing about who a member
 * is. When the address is already taken by such an account Moodle refuses, and
 * an administrator has to link the two by hand.
 */
export async function requestMoodleLogin(
  member: MoodleMember,
  courseId?: number | null,
): Promise<string | null> {
  const config = getConfig()

  if (!config) return null

  const { firstname, lastname } = splitName(member.name)
  const result = await callMoodle<{ loginurl?: string }>(
    'auth_userkey_request_login_url',
    {
      'user[idnumber]': accountName(member),
      'user[username]': accountName(member),
      'user[email]': member.email,
      'user[firstname]': firstname,
      'user[lastname]': lastname,
    },
    WRITE_TIMEOUT_MS,
  )

  if (!result.ok || !isMoodleUrl(result.data.loginurl)) return null

  const loginUrl = new URL(result.data.loginurl)

  if (courseId) {
    loginUrl.searchParams.set(
      'wantsurl',
      new URL(`/course/view.php?id=${courseId}`, config.url).toString(),
    )
  }

  return loginUrl.toString()
}

/** The member's Moodle user id; null without an account. */
async function findUserId(member: MoodleMember): Promise<MoodleResult<number | null>> {
  const account = accountName(member)
  const result = await callMoodle<{ id: number; idnumber?: string }[]>(
    'core_user_get_users_by_field',
    { field: 'idnumber', 'values[0]': account },
    READ_TIMEOUT_MS,
  )

  if (!result.ok) return result

  return { ok: true, data: result.data.find((user) => user.idnumber === account)?.id ?? null }
}

async function readCourses(userId: number): Promise<MoodleCourse[] | null> {
  const result = await callMoodle<{ id: number; fullname: string; progress?: number | null }[]>(
    'core_enrol_get_users_courses',
    { userid: userId, returnusercount: 0 },
    READ_TIMEOUT_MS,
  )

  if (!result.ok) return null

  return result.data.map(({ id, fullname, progress }) => ({
    id,
    title: fullname,
    progress: typeof progress === 'number' ? Math.round(progress) : null,
  }))
}

/**
 * The courses this member follows in Moodle, however they got there. Null when
 * Moodle did not answer, which is not the same as following nothing.
 */
export const getMoodleCourses = cache(
  async (member: MoodleMember): Promise<MoodleCourse[] | null> => {
    const user = await findUserId(member)

    if (!user.ok) return null

    return user.data === null ? [] : readCourses(user.data)
  },
)

/**
 * Whether anybody may join this course freely. False for a course that costs
 * money, needs a key or is closed: the site must never enrol around that, so
 * the member is sent to Moodle instead. Null when Moodle did not answer.
 */
export async function isMoodleCourseOpen(courseId: number): Promise<boolean | null> {
  const result = await callMoodle<
    { type: string; status: boolean | string; wsfunction?: string }[]
  >('core_enrol_get_course_enrolment_methods', { courseid: courseId }, READ_TIMEOUT_MS)

  if (!result.ok) return null

  // `status` holds the reason when joining is not possible; `wsfunction` is set
  // when a key is required.
  return result.data.some(
    ({ type, status, wsfunction }) =>
      type === 'self' && (status === true || status === '1') && !wsfunction,
  )
}

/** Enrols the member as a student, if the course is open. True when they are in. */
export async function enrolInMoodle(member: MoodleMember, courseId: number): Promise<boolean> {
  let user = await findUserId(member)

  if (user.ok && user.data === null) {
    // Asking for a sign-in link is what creates the account.
    if (!(await requestMoodleLogin(member))) return false
    user = await findUserId(member)
  }

  if (!user.ok || user.data === null) return false

  const courses = await readCourses(user.data)

  if (!courses) return false
  if (courses.some(({ id }) => id === courseId)) return true
  if (!(await isMoodleCourseOpen(courseId))) return false

  const result = await callMoodle<null>(
    'enrol_manual_enrol_users',
    {
      'enrolments[0][roleid]': STUDENT_ROLE_ID,
      'enrolments[0][userid]': user.data,
      'enrolments[0][courseid]': courseId,
    },
    WRITE_TIMEOUT_MS,
  )

  return result.ok
}

/**
 * Takes the member out of a course they have not started. True when they are
 * out. Moodle keeps an enrolment that did not come from the site, in which case
 * this is false and the member leaves the course in Moodle itself.
 */
export async function withdrawFromMoodle(member: MoodleMember, courseId: number): Promise<boolean> {
  const user = await findUserId(member)

  if (!user.ok) return false
  if (user.data === null) return true

  const courses = await readCourses(user.data)

  if (!courses) return false

  const course = courses.find(({ id }) => id === courseId)

  if (!course) return true
  if (course.progress) return false

  const result = await callMoodle<null>(
    'enrol_manual_unenrol_users',
    { 'enrolments[0][userid]': user.data, 'enrolments[0][courseid]': courseId },
    WRITE_TIMEOUT_MS,
  )

  if (!result.ok) return false

  const left = await readCourses(user.data)

  return left !== null && !left.some(({ id }) => id === courseId)
}
