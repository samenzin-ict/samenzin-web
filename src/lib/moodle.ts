import type { Member } from '@/payload-types'

/**
 * The learning environment: a separate Moodle on its own subdomain.
 *
 * The site does not depend on it. Without MOODLE_URL and MOODLE_TOKEN every
 * function here says "off" and the pages render exactly as they did before
 * Moodle existed. No page calls Moodle while rendering, so an outage is only
 * noticed by a member who presses the button.
 */

const REQUEST_TIMEOUT_MS = 8_000

type MoodleConfig = { url: URL; token: string }

const getConfig = (): MoodleConfig | null => {
  const url = process.env.MOODLE_URL?.trim()
  const token = process.env.MOODLE_TOKEN?.trim()

  if (!url || !token || !URL.canParse(url)) return null

  return { url: new URL(url), token }
}

export const isMoodleEnabled = (): boolean => getConfig() !== null

/** Whether an editor's Aanmeldlink points into our own Moodle. */
export const isMoodleUrl = (link: string | null | undefined): link is string => {
  const config = getConfig()

  if (!config || !link || !URL.canParse(link)) return false

  return new URL(link).origin === config.url.origin
}

/** Moodle insists on two names; a member has one field. */
const splitName = (name: string): { firstname: string; lastname: string } => {
  const [firstname = '-', ...rest] = name.trim().split(/\s+/).filter(Boolean)

  return { firstname, lastname: rest.join(' ') || '-' }
}

/**
 * Asks Moodle for a sign-in link for this member. It works once, for a minute.
 *
 * The account is found by `idnumber`, never by e-mail address: anybody can
 * register in Moodle, so an address there proves nothing about who a member
 * is. When the address is already taken by such an account Moodle refuses, and
 * an administrator has to link the two by hand.
 *
 * Returns null on any failure. The reason goes to the log without the request,
 * which holds the token and the member's details.
 */
export async function requestMoodleLogin(
  member: Pick<Member, 'id' | 'name' | 'email'>,
  target?: string | null,
): Promise<string | null> {
  const config = getConfig()

  if (!config) return null

  const account = `member-${member.id}`
  const { firstname, lastname } = splitName(member.name)

  try {
    const response = await fetch(new URL('/webservice/rest/server.php', config.url), {
      method: 'POST',
      body: new URLSearchParams({
        wstoken: config.token,
        wsfunction: 'auth_userkey_request_login_url',
        moodlewsrestformat: 'json',
        'user[idnumber]': account,
        'user[username]': account,
        'user[email]': member.email,
        'user[firstname]': firstname,
        'user[lastname]': lastname,
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    const result = (await response.json()) as { loginurl?: string; errorcode?: string }

    if (!isMoodleUrl(result.loginurl)) {
      console.error('Moodle refused a sign-in link', response.status, result.errorcode)
      return null
    }

    const loginUrl = new URL(result.loginurl)

    if (isMoodleUrl(target)) loginUrl.searchParams.set('wantsurl', target)

    return loginUrl.toString()
  } catch (error) {
    console.error('Moodle could not be reached', error instanceof Error ? error.name : 'unknown')
    return null
  }
}
