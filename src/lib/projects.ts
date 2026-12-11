import type { Project } from '@/payload-types'

/**
 * Where a project card leads. Normally the project's own page; a project whose
 * text already lives elsewhere on the site (the course programme on
 * /cursussen) points there instead, so the same text is never kept in two
 * places that can drift apart.
 */
export const projectPath = (project: Pick<Project, 'slug' | 'linkTo'>): string =>
  project.linkTo || `/projecten/${project.slug}`
