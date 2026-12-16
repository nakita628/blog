import { postsUsecase } from '../usecases'

export function postsAction() {
  try {
    return postsUsecase()
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    throw new Error('Failed to retrieve article', { cause: error })
  }
}
