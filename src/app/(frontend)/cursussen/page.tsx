import type { Metadata } from 'next'
import { draftMode } from 'next/headers'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { CourseCard } from '@/components/courses/CourseCard'
import { Container } from '@/components/layout/Container'
import { getMessages } from '@/i18n'
import { getCourses, getPageBySlug, getSiteSettings } from '@/lib/payload'

export const dynamic = 'force-dynamic'

/*
 * The CMS page that introduces the catalogue, the same arrangement as
 * /projecten: the board writes what the courses and lessenreeksen are, who they
 * are for and what taking part costs, and the catalogue under it carries each
 * course's dates and tariff. The "Cursussen en lessenreeksen" project links
 * here rather than repeating that text, so it exists in one place only.
 */
const COURSES_SLUG = 'cursussen'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  const messages = getMessages()

  return {
    title: messages.coursesTitle,
    description: messages.coursesIntro,
    alternates: { canonical: '/cursussen' },
    openGraph: {
      title: messages.coursesTitle,
      description: messages.coursesIntro,
      siteName: settings.organisationName,
      type: 'website',
      locale: 'nl_NL',
    },
  }
}

export default async function CoursesPage() {
  const { isEnabled: isDraft } = await draftMode()
  const [courses, page] = await Promise.all([
    getCourses(undefined, isDraft),
    getPageBySlug(COURSES_SLUG, undefined, isDraft),
  ])
  const messages = getMessages()
  const hasIntro = Boolean(page?.body?.length)

  return (
    <>
      <Container className="pt-10 md:pt-16">
        <div className="space-y-2">
          <h1 className="font-heading text-3xl sm:text-4xl">
            {page?.title ?? messages.coursesTitle}
          </h1>
          {hasIntro ? null : <p>{messages.coursesIntro}</p>}
        </div>
      </Container>

      <RenderBlocks blocks={page?.body} />

      <Container className={hasIntro ? 'pb-10 md:pb-16' : 'pt-8 pb-10 md:pb-16'}>
        {courses.length === 0 ? (
          <p>{messages.coursesEmpty}</p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </ul>
        )}
      </Container>
    </>
  )
}
