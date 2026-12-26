import { openLearningEnvironment } from '@/app/(portal)/mijn/(beveiligd)/cursussen/actions'
import { Button } from '@/components/ui/button'

/** Opens the learning environment, signed in, on one course or on its own home page. */
export function OpenMoodleButton({
  label,
  courseId,
  courseTitle,
  className,
}: {
  label: string
  courseId?: number
  /** Read out after the label, for a list where every button says the same. */
  courseTitle?: string
  className?: string
}) {
  return (
    <form action={openLearningEnvironment}>
      {courseId ? <input type="hidden" name="moodleCourse" value={courseId} /> : null}
      <Button type="submit" variant="cta" className={className}>
        {label}
        {courseTitle ? <span className="sr-only">: {courseTitle}</span> : null}
      </Button>
    </form>
  )
}
