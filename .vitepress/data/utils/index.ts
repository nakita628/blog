export function makePost(
  matter: {
    readonly title: string
    readonly description: string
    readonly date: string | Date
    readonly tags: readonly string[]
    readonly prev?: boolean | { readonly text: string; readonly link: string }
    readonly next?: boolean | { readonly text: string; readonly link: string }
  },
  link: string,
) {
  return {
    title: matter.title,
    description: matter.description,
    date: formatDate(matter.date),
    tags: matter.tags,
    link: `/blog/posts/${link}`,
  } as const
}

export function formatDate(value: string | Date) {
  const date = new Date(value)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}` as const
}

export function relativeMd(str: string) {
  return str.replace(/\.md$/u, '')
}

export function fileFilter(file: string) {
  return file.endsWith('.md') && file !== 'index.md' && file !== '[page].md'
}

export function isMarkdownFile(value: string): value is `${string}.md` {
  return value.endsWith('.md')
}
