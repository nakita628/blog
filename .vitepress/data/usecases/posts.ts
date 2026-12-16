import { listPostPaths, readPost } from '../services'

export function postsUsecase() {
  return listPostPaths().map((filePath) => readPost(filePath))
}
