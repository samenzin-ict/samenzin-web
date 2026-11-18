import type { CollectionConfig } from 'payload'

import { isAdminOrEditor, isPublic } from '@/access'

/**
 * Uploads: images used on the public site, the PDF documents the ANBI page
 * has to publish, and videos placed in a bericht, with their subtitles.
 *
 * Videos are stored and served like everything else here, from R2, and played
 * by the browser's own player. Not YouTube or Vimeo: an embedded player from
 * either sets cookies and loads their scripts, which would need a cookie banner
 * (CLAUDE.md rule 4). Nothing is converted on upload, so the description
 * below tells an editor what to upload.
 *
 * A video is far over the 4.5 MB a Vercel function accepts, so with R2 the
 * browser sends files straight to the bucket (`clientUploads` in
 * payload.config.ts). That needs a CORS rule on the bucket; see
 * docs/environments.md.
 *
 * Alt text is required and has no default. WCAG 2.1 AA is a requirement
 * (CLAUDE.md rule 6) and an image without a description is unusable to
 * someone on a screen reader, so the field is mandatory at the point of
 * upload rather than checked later.
 *
 * Files are written to /media on disk in development. Production uses object
 * storage; see ARCHITECTURE.md.
 */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'Bestand',
    plural: 'Media',
  },
  access: {
    // Visitors have to be able to load the images on the public site.
    read: isPublic,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdminOrEditor,
  },
  admin: {
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'updatedAt'],
    group: 'Content',
    description:
      "Afbeeldingen, video's en documenten voor de website. Een video uploadt u als MP4, liefst kleiner dan 100 MB: een video van een telefoon kunt u vóór het uploaden verkleinen of exporteren als MP4 in 1080p. Een .mov-bestand van een iPhone werkt niet in elke browser.",
  },
  upload: {
    staticDir: 'media',
    /*
     * MP4 and WebM because every browser plays them; QuickTime (.mov, what an
     * iPhone records) is left out on purpose, since Chrome and Firefox often
     * cannot play it. WebVTT is the subtitle format the <track> element reads.
     */
    mimeTypes: ['image/*', 'application/pdf', 'video/mp4', 'video/webm', 'text/vtt'],
    focalPoint: true,
    // Mobile first: the smallest size is the one most visitors receive.
    imageSizes: [
      {
        name: 'thumbnail',
        width: 400,
        height: undefined,
        position: 'centre',
      },
      {
        name: 'card',
        width: 768,
        height: undefined,
        position: 'centre',
      },
      {
        name: 'hero',
        width: 1600,
        height: undefined,
        position: 'centre',
      },
      {
        // Open Graph images are a fixed size, so this one is cropped.
        name: 'og',
        width: 1200,
        height: 630,
        position: 'centre',
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
      label: 'Alternatieve tekst',
      admin: {
        description:
          'Beschrijf wat er op de afbeelding te zien is, voor bezoekers die de afbeelding niet kunnen zien. Bij een video: waar de video over gaat. Bij een document of ondertitelbestand: waar het over gaat.',
      },
    },
    {
      name: 'caption',
      type: 'text',
      localized: true,
      label: 'Bijschrift',
      admin: {
        description: 'Optioneel. Wordt zichtbaar onder de afbeelding getoond.',
      },
    },
    {
      /*
       * WCAG 2.1 AA (1.2.2) asks for captions on a video in which people
       * speak. Optional because a video of a landscape with music has nothing
       * to caption; the description says when it is needed.
       */
      name: 'captions',
      type: 'upload',
      relationTo: 'media',
      label: 'Ondertitels',
      filterOptions: { mimeType: { equals: 'text/vtt' } },
      admin: {
        condition: (data) => typeof data?.mimeType === 'string' && data.mimeType.startsWith('video/'),
        description:
          'Wordt er in de video gesproken, upload dan ook een ondertitelbestand (.vtt) en kies het hier. Dan kunnen doven en slechthorenden de video volgen.',
      },
    },
  ],
}
