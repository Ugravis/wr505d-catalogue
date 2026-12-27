import type { DummyJsonUser } from '#types/dummyjson'

export default defineEventHandler(async (event): Promise<{ user: DummyJsonUser }> => {
  return { user: await withSession(event, fetchMeUpstream) }
})
