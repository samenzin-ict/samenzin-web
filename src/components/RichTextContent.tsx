import type { SerializedBlockNode, SerializedUploadNode } from '@payloadcms/richtext-lexical'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'

import { getMessages } from '@/i18n'
import type { GalleryBlock, Media } from '@/payload-types'
import { cn } from '@/lib/utils'

/**
 * Formatted text from the CMS, with the site's reading rhythm applied.
 *
 * The styling lives in one place so text written in the editor comes out the
 * same wherever it appears, and so a change to link colour or line height does
 * not have to be repeated per page.
 *
 * Renders nothing for empty content, which keeps a heading from appearing
 * above a blank space when a field has not been filled in yet.
 *
 * Photos and videos an editor puts in the text are drawn here too, replacing
 * Payload's default, which offered the cropped Open Graph size to every screen
 * narrower than 1200px and dropped the caption. Plain <img> with a srcset of
 * the sizes Payload already made, rather than next/image: those files exist,
 * and resizing them again would spend the Vercel image quota for nothing.
 *
 * The data has to be fetched with depth 2 or more, so an upload in the text
 * arrives as a document and a video's subtitle file arrives inside it.
 */
export function RichTextContent({
  data,
  className,
}: {
  data?: SerializedEditorState | null
  className?: string
}) {
  if (!data) return null

  return (
    <div className={cn('rich-text', className)}>
      <RichText data={data} converters={converters} />
    </div>
  )
}

/** The article column is max-w-3xl, 768px; below that the image fills the screen. */
const TEXT_SIZES = '(min-width: 768px) 768px, 100vw'
const GALLERY_SIZES = '(min-width: 768px) 256px, 50vw'

/** Every width Payload stored for an image, except the cropped Open Graph one. */
const srcSetOf = (media: Media): string | undefined => {
  const { thumbnail, card, hero } = media.sizes ?? {}
  const byWidth = new Map<number, string>()

  // The original last, and only if it is wider: a photo of 1600px has a
  // "hero" size that is the same width, and a srcset may not list one twice.
  for (const size of [thumbnail, card, hero, { url: media.url, width: media.width }]) {
    if (size?.url && size.width && !byWidth.has(size.width)) byWidth.set(size.width, size.url)
  }

  const candidates = [...byWidth].map(([width, url]) => `${url} ${width}w`)

  return candidates.length > 0 ? candidates.join(', ') : undefined
}

const asMedia = (value: unknown): Media | null =>
  typeof value === 'object' && value !== null && 'url' in value ? (value as Media) : null

function Photo({ media, sizes, className }: { media: Media; sizes: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- sizes already exist, see above
    <img
      src={media.sizes?.card?.url ?? media.url ?? undefined}
      srcSet={srcSetOf(media)}
      sizes={sizes}
      alt={media.alt}
      width={media.width ?? undefined}
      height={media.height ?? undefined}
      loading="lazy"
      decoding="async"
      className={cn('h-auto w-full rounded-lg', className)}
    />
  )
}

function Video({ media }: { media: Media }) {
  const messages = getMessages()
  const captions = asMedia(media.captions)

  return (
    <video
      controls
      playsInline
      preload="metadata"
      // A subtitle file on another origin only loads over CORS, and asking for
      // CORS on a video that has none would only add a way for it to fail.
      crossOrigin={captions?.url ? 'anonymous' : undefined}
      aria-label={media.alt}
      className="w-full rounded-lg bg-foreground"
    >
      <source src={media.url ?? undefined} type={media.mimeType ?? undefined} />
      {captions?.url ? (
        <track
          kind="captions"
          src={captions.url}
          srcLang="nl"
          label={messages.richTextCaptionsLabel}
          default
        />
      ) : null}
      <a href={media.url ?? undefined}>{messages.richTextVideoFallback}</a>
    </video>
  )
}

function UploadFigure({ media }: { media: Media }) {
  const mimeType = media.mimeType ?? ''

  // A PDF or anything else that is not a picture: a link, as Payload does.
  if (!mimeType.startsWith('image/') && !mimeType.startsWith('video/')) {
    return (
      <p>
        <a href={media.url ?? undefined}>{media.alt || media.filename}</a>
      </p>
    )
  }

  return (
    <figure className="my-8">
      {mimeType.startsWith('video/') ? <Video media={media} /> : <Photo media={media} sizes={TEXT_SIZES} />}
      {media.caption ? (
        <figcaption className="mt-2 text-sm text-muted-foreground">{media.caption}</figcaption>
      ) : null}
    </figure>
  )
}

function Gallery({ block }: { block: GalleryBlock }) {
  const messages = getMessages()
  const photos = block.images.map(asMedia).filter((media): media is Media => Boolean(media?.url))

  if (photos.length === 0) return null

  return (
    <ul
      aria-label={messages.richTextGalleryLabel}
      className="my-8 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3"
    >
      {photos.map((media) => (
        <li key={media.id} className="m-0">
          <figure>
            <a
              href={media.sizes?.hero?.url ?? media.url ?? undefined}
              title={messages.richTextOpenPhoto}
              className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Photo media={media} sizes={GALLERY_SIZES} className="aspect-square object-cover" />
            </a>
            {media.caption ? (
              <figcaption className="mt-1 text-sm text-muted-foreground">{media.caption}</figcaption>
            ) : null}
          </figure>
        </li>
      ))}
    </ul>
  )
}

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  upload: ({ node }: { node: SerializedUploadNode }) => {
    const media = asMedia(node.value)
    return media ? <UploadFigure media={media} /> : null
  },
  blocks: {
    gallery: ({ node }: { node: SerializedBlockNode<GalleryBlock> }) => <Gallery block={node.fields} />,
  },
})
