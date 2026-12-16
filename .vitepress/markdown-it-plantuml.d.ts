// @types/markdown-it-plantuml is written against the markdown-it 13 typings, and against the
// markdown-it 14 ones VitePress uses its plugin type does not resolve. The plugin is used without
// options here, so this is all of it that matters.
declare module 'markdown-it-plantuml' {
  import type MarkdownIt from 'markdown-it'

  const markdownItPlantuml: (md: MarkdownIt) => void
  export default markdownItPlantuml
}
