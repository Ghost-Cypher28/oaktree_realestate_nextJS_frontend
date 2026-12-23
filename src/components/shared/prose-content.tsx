import { cn } from '@/lib/utils'

export function splitParagraphs(content?: string | null): string[] {
  if (!content) return []

  return content
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

export function ProseContent({ content, className }: { content?: string | null; className?: string }) {
  const paragraphs = splitParagraphs(content)

  if (paragraphs.length === 0) return null

  return (
    <div className={cn('rich-text', className)}>
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  )
}
