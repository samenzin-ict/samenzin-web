import type { MetadataRoute } from 'next'

import { ARTICLE_SECTIONS, articlePath, sectionPath } from '@/lib/article-sections'
import { MEMBERSHIP_APPLICATIONS_OPEN } from '@/lib/membership'
import { getAllPageSlugs, getArticles, getCourses, getEvents, getProjects } from '@/lib/payload'
import { getSiteUrl } from '@/lib/site-url'

export const dynamic = 'force-dynamic'

/**
 * The sitemap, required for phase 1 (ROADMAP.md).
 *
 * Built from the pages that actually exist rather than a hardcoded list, so a
 * page a volunteer adds is found by search engines without anyone touching the
 * code. The page with the slug "home" becomes the root URL rather than /home,
 * which is the address it is actually served at.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl()
  const [pages, projects, articles, upcoming, past, courses] = await Promise.all([
    getAllPageSlugs(),
    getProjects(),
    getArticles(),
    getEvents({ period: 'upcoming' }),
    // Past events keep their pages; a report or photo set stays worth finding.
    getEvents({ period: 'past' }),
    getCourses(),
  ])

  const entries: MetadataRoute.Sitemap = pages.map((page) => ({
    url: page.slug === 'home' ? siteUrl : `${siteUrl}/${page.slug}`,
    lastModified: page.updatedAt ? new Date(page.updatedAt) : undefined,
    priority: page.slug === 'home' ? 1 : 0.7,
  }))

  // Routes that are not Pages documents and would otherwise be missed.
  entries.push({ url: `${siteUrl}/anbi`, priority: 0.8 })
  entries.push({ url: `${siteUrl}/projecten`, priority: 0.7 })
  // Left out while empty, as the menu leaves them out.
  for (const section of ARTICLE_SECTIONS) {
    if (articles.some((article) => article.section === section)) {
      entries.push({ url: `${siteUrl}${sectionPath(section)}`, priority: 0.7 })
    }
  }
  entries.push({ url: `${siteUrl}/agenda`, priority: 0.7 })
  if (courses.length > 0) entries.push({ url: `${siteUrl}/cursussen`, priority: 0.7 })
  // Both were missing: they are real public routes, not Pages documents.
  entries.push({ url: `${siteUrl}/vrijwilligers`, priority: 0.6 })
  if (MEMBERSHIP_APPLICATIONS_OPEN) entries.push({ url: `${siteUrl}/lid-worden`, priority: 0.6 })

  // A project that points elsewhere has no page of its own to list.
  for (const project of projects.filter((p) => !p.linkTo)) {
    entries.push({
      url: `${siteUrl}/projecten/${project.slug}`,
      lastModified: project.updatedAt ? new Date(project.updatedAt) : undefined,
      priority: 0.6,
    })
  }

  for (const article of articles) {
    entries.push({
      url: `${siteUrl}${articlePath(article)}`,
      lastModified: article.updatedAt ? new Date(article.updatedAt) : undefined,
      priority: 0.5,
    })
  }

  for (const event of [...upcoming, ...past]) {
    entries.push({
      url: `${siteUrl}/agenda/${event.slug}`,
      lastModified: event.updatedAt ? new Date(event.updatedAt) : undefined,
      priority: 0.5,
    })
  }

  for (const course of courses) {
    entries.push({
      url: `${siteUrl}/cursussen/${course.slug}`,
      lastModified: course.updatedAt ? new Date(course.updatedAt) : undefined,
      priority: 0.5,
    })
  }

  // A fixed route can also have a Pages document for its introduction
  // (/projecten, /cursussen); list each address once.
  return entries.filter((entry, index) => entries.findIndex((e) => e.url === entry.url) === index)
}
