import fs from 'node:fs'
import path from 'node:path'

import matter from 'gray-matter'

import { makePost, fileFilter, isMarkdownFile, relativeMd } from '../utils'

type FrontMatter = {
  readonly title: string
  readonly description: string
  readonly date: string | Date
  readonly tags: readonly string[]
}

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === 'object' && value !== null
}

// gray-matter hands the front matter over untyped; a post that lacks a field fails here, by name,
// rather than as `undefined` on the page. YAML reads `date: 2024-09-05` as a Date.
function isFrontMatter(value: unknown): value is FrontMatter {
  return (
    isRecord(value) &&
    typeof value.title === 'string' &&
    typeof value.description === 'string' &&
    (typeof value.date === 'string' || value.date instanceof Date) &&
    Array.isArray(value.tags) &&
    value.tags.every((tag) => typeof tag === 'string')
  )
}

export function readPost(filePath: string) {
  const content = fs.readFileSync(filePath, 'utf-8')
  const { data }: { readonly data: unknown } = matter(content)
  if (!isFrontMatter(data)) {
    throw new Error(`${filePath}: the front matter needs title, description, date and tags`)
  }
  const { title, description, date, tags } = data
  const relativePath = path.relative(path.resolve(__dirname, '../../../posts'), filePath)
  const link = relativeMd(relativePath)
  return makePost({ title, description, date, tags }, link)
}

export function listPostPaths() {
  const readDirectory = (directory: string): readonly `${string}.md`[] => {
    return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const fullPath = path.join(directory, entry.name)
      if (entry.isDirectory()) {
        return readDirectory(fullPath)
      }
      return fileFilter(entry.name) && isMarkdownFile(fullPath)
        ? ([fullPath] as const)
        : ([] as const)
    })
  }
  return readDirectory(path.resolve(__dirname, '../../../posts'))
}
