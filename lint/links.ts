// Checks that every link from the blog's Markdown to a page or a file of the blog points at one
// that is there: a relative link (`![img](img/20/01.png)`), a site link (`/posts/2024/09/05`,
// with or without the `/blog` base), a front matter `link:` (prev / next, the hero actions) and a
// link to the published site (`https://nakita628.github.io/blog/posts/...`). A post renamed or a
// picture moved leaves such links behind, and VitePress only reports the ones it renders as page
// links. Anchors and query strings are not checked.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const SITE = 'https://nakita628.github.io/blog/'
const BASE = '/blog/'
// `[text](target)` and `[text](target "title")`.
const INLINE_LINK = /\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/gu
const FRONT_MATTER_LINK = /^\s*link:\s*(\S+)\s*$/u
const FENCE = /^\s*(```|~~~)/u
const DYNAMIC_ROUTE = /^\[[^\]]+\]\.md$/u

type Line = { readonly line: string; readonly number: number }

// Markdown files git knows, so node_modules, build output and anything ignored stay out.
const files = execFileSync(
  'git',
  ['ls-files', '--cached', '--others', '--exclude-standard', '*.md'],
  { encoding: 'utf8' },
)
  .split('\n')
  .filter((file) => file !== '' && existsSync(file))

// The lines outside fenced code blocks: a link shown as code is an example, not a link.
function proseLines(text: string): readonly Line[] {
  const lines = text.split('\n')
  const keep = lines.reduce<{ readonly inside: boolean; readonly keep: readonly boolean[] }>(
    (state, line) => {
      const toggles = FENCE.test(line)
      return {
        inside: toggles ? !state.inside : state.inside,
        keep: [...state.keep, !state.inside && !toggles],
      }
    },
    { inside: false, keep: [] },
  ).keep
  return lines
    .map((line, index) => ({ line, number: index + 1 }))
    .filter((_, index) => keep[index] === true)
}

// A dynamic route (`posts/page/[page].md`) serves every name in its place: `posts/page/1`.
function isDynamicRoute(bare: string): boolean {
  const directory = path.dirname(bare)
  return existsSync(directory) && readdirSync(directory).some((name) => DYNAMIC_ROUTE.test(name))
}

// A page of the site is `<path>.md` or `<path>/index.md`; anything else it serves is in public/.
function siteTargetExists(sitePath: string): boolean {
  const bare = decodeURIComponent(sitePath).replace(/\/$/u, '')
  if (bare === '') return true
  const candidates = [`${bare}.md`, path.join(bare, 'index.md'), path.join('public', bare), bare]
  return candidates.some((candidate) => existsSync(candidate)) || isDynamicRoute(bare)
}

// Whether the link names something that is there; a link that leaves the blog or stays in the
// page is not this check's to follow.
function resolves(file: string, link: string): boolean {
  const bare = link.replace(/[#?].*$/u, '')
  if (bare.startsWith(SITE)) return siteTargetExists(bare.slice(SITE.length))
  if (/^[a-z][a-z0-9+.-]*:/iu.test(bare) || bare === '' || bare.startsWith('//')) return true
  if (bare.startsWith(BASE)) return siteTargetExists(bare.slice(BASE.length))
  if (bare.startsWith('/')) return siteTargetExists(bare.slice(1))
  const target = path.normalize(path.join(path.dirname(file), decodeURIComponent(bare)))
  return [target, `${target}.md`, path.join(target, 'index.md')].some((candidate) =>
    existsSync(candidate),
  )
}

function linksOf(text: string): readonly string[] {
  const frontMatter = FRONT_MATTER_LINK.exec(text)
  const inline = [...text.matchAll(INLINE_LINK)].flatMap((match) =>
    match[1] === undefined ? [] : [match[1]],
  )
  const fromFrontMatter = frontMatter?.[1] === undefined ? [] : [frontMatter[1]]
  return [...new Set([...inline, ...fromFrontMatter])]
}

const broken = files.flatMap((file) =>
  proseLines(readFileSync(file, 'utf8')).flatMap(({ line, number }) =>
    // Inline code is shown, not followed.
    linksOf(line.replaceAll(/`[^`]*`/gu, '')).flatMap((link) =>
      resolves(file, link) ? [] : [`${file}:${number}: ${link}`],
    ),
  ),
)

if (broken.length > 0) {
  process.stderr.write(`${broken.join('\n')}\n`)
  process.stderr.write(
    `links: ${broken.length} link(s) to a page or a file of the blog that is not there\n`,
  )
  process.exit(1)
}
process.stdout.write(`links: every link to the blog in ${files.length} Markdown files resolves\n`)
