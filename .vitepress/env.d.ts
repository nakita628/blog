/// <reference types="vite/client" />

// The posts and tags that .vitepress/config.ts reads at build time and hands to the client through
// Vite's `define`.
declare const __POSTS__: readonly {
  readonly title: string
  readonly description: string
  readonly date: string
  readonly tags: readonly string[]
  readonly link: string
}[]
declare const __TAGS__: readonly string[]

declare module '*.vue' {
  import type { DefineComponent } from 'vue'

  const component: DefineComponent
  export default component
}
