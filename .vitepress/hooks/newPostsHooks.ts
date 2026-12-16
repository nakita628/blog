export const getNewPosts = (num: number) => {
  return __POSTS__
    .toSorted((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, num)
}
