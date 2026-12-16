// Checks the front matter of every post against the post itself and against its neighbours:
//
// - the keys are `date`, `title`, `description`, `tags`, `prev`, `next`, in that order;
// - `date` is the date in the path (`posts/2024/09/05.md` is 2024-09-05);
// - `prev` and `next` name the posts before and after it by date, with their titles as the text,
//   and are `false` at the two ends.
//
// The prev / next links are written by hand in each post, so a post added in the middle, or a
// title changed, leaves its neighbours pointing at the wrong page; nothing else notices.
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const POSTS = 'posts'
const POST_PATH = /^posts\/(\d{4})\/(\d{2})\/(\d{2})\.md$/u
const FRONT_MATTER = /^---\n([\s\S]*?)\n---\n/u
const KEYS = ['date', 'title', 'description', 'tags', 'prev', 'next'] as const

type Neighbour = false | { readonly text: string | undefined; readonly link: string | undefined }
type Post = {
  readonly file: string
  readonly frontMatter: string | undefined
  readonly link: string
  readonly title: string | undefined
}

const files = readdirSync(POSTS, { recursive: true, encoding: 'utf8' })
  .map((name) => path.posix.join(POSTS, name.split(path.sep).join('/')))
  .filter((file) => POST_PATH.test(file))
  .toSorted()

// The value of a top-level scalar key, as written.
function scalar(frontMatter: string, key: string): string | undefined {
  return new RegExp(`^${key}:[ \\t]*(.*)$`, 'mu').exec(frontMatter)?.[1]?.trim()
}

// `prev` / `next`: `false`, or the text and the link of the neighbour.
function neighbour(frontMatter: string, key: string): Neighbour | undefined {
  const match = new RegExp(`^${key}:[ \\t]*(.*)\\n?((?:[ \\t]+.*\\n?)*)`, 'mu').exec(frontMatter)
  if (match === null) return undefined
  if (match[1]?.trim() === 'false') return false
  const body = match[2] ?? ''
  return {
    text: /^[ \t]+text:[ \t]*(.*)$/mu.exec(body)?.[1]?.trim(),
    link: /^[ \t]+link:[ \t]*(.*)$/mu.exec(body)?.[1]?.trim(),
  }
}

const posts: readonly Post[] = files.map((file) => {
  const frontMatter = FRONT_MATTER.exec(readFileSync(file, 'utf8'))?.[1]
  return {
    file,
    frontMatter,
    link: `/${file.replace(/\.md$/u, '')}`,
    title: frontMatter === undefined ? undefined : scalar(frontMatter, 'title'),
  }
})

function expectedNeighbour(post: Post | undefined): Neighbour {
  return post === undefined ? false : { text: post.title, link: post.link }
}

function describe(value: Neighbour | undefined): string {
  if (value === undefined) return 'missing'
  return value === false ? 'false' : `${value.text ?? '?'} (${value.link ?? '?'})`
}

function findingsOf(post: Post, index: number): readonly string[] {
  if (post.frontMatter === undefined) return [`${post.file}: no front matter`]
  const { frontMatter } = post
  const keys = [...frontMatter.matchAll(/^(\w+):/gmu)].map((match) => match[1])
  const [, year, month, day] = POST_PATH.exec(post.file) ?? []
  const expectedDate = `${year ?? ''}-${month ?? ''}-${day ?? ''}`
  const date = scalar(frontMatter, 'date')
  const neighbours = (['prev', 'next'] as const).flatMap((key) => {
    const expected = describe(expectedNeighbour(posts[index + (key === 'prev' ? -1 : 1)]))
    const actual = describe(neighbour(frontMatter, key))
    return actual === expected ? [] : [`${post.file}: ${key} is ${actual}, expected ${expected}`]
  })
  return [
    ...(keys.join(',') === KEYS.join(',')
      ? []
      : [`${post.file}: front matter keys are ${keys.join(', ')}, expected ${KEYS.join(', ')}`]),
    ...(date === expectedDate
      ? []
      : [`${post.file}: date is ${date ?? '?'}, expected ${expectedDate}`]),
    ...neighbours,
  ]
}

const findings = posts.flatMap((post, index) => findingsOf(post, index))

if (findings.length > 0) {
  process.stderr.write(`${findings.join('\n')}\n`)
  process.stderr.write(
    `posts: ${findings.length} problem(s) in the front matter of ${posts.length} posts\n`,
  )
  process.exit(1)
}
process.stdout.write(`posts: the front matter of ${posts.length} posts is consistent\n`)
