import { tags } from '../.vitepress/config.ts'

export default {
  paths() {
    return tags.map((tag) => ({
      params: { tag },
    }))
  },
}
