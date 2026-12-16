import { tagsUsecase } from '../usecases'

export function tagsAction() {
  try {
    return tagsUsecase()
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    throw new Error('Failed to retrieve Tags', { cause: error })
  }
}
