import type { Block } from 'payload'

/**
 * A run of photos inside a text: the camp, the iftar, the open day.
 *
 * Used in the body of a bericht, between paragraphs, where a single image
 * would mean one upload per photo and a page of pictures stacked one under the
 * other. Shown as a grid; each photo opens at full size. A single photo or a
 * video goes in with the editor's own "Upload" instead.
 *
 * Only images. The filter keeps a PDF or a video out of the picker, so the
 * grid never has a hole in it.
 */
export const Gallery: Block = {
  slug: 'gallery',
  interfaceName: 'GalleryBlock',
  labels: {
    singular: 'Fotoreeks',
    plural: 'Fotoreeksen',
  },
  fields: [
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      required: true,
      minRows: 2,
      maxRows: 24,
      label: "Foto's",
      filterOptions: { mimeType: { contains: 'image' } },
      admin: {
        description:
          "Kies twee of meer foto's. Ze worden in een raster getoond, in de volgorde waarin u ze kiest. Het bijschrift van een foto staat eronder.",
      },
    },
  ],
}
