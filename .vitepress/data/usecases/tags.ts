import { listPostPaths, readPost } from '../services'

export function tagsUsecase() {
  const posts = listPostPaths().map((filePath) => readPost(filePath))
  return [...new Set(posts.flatMap((post) => post.tags))].toSorted()
}
