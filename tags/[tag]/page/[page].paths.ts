import { posts, tags } from '../../../.vitepress/config.ts'

export default {
  paths() {
    return tags.flatMap((tag) => {
      return Array.from(
        { length: Math.ceil(posts.filter((post) => post.tags.includes(tag)).length / 20) },
        (_, i) => ({
          params: { tag, page: i + 1 },
        }),
      )
    })
  },
}
