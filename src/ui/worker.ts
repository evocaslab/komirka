/** Thinks beside the page, so that the board never stutters on a slow phone. */
import { answer } from '../core/brain.ts'
import type { Question } from '../core/brain.ts'

addEventListener('message', (event: MessageEvent<{ id: number; question: Question }>) => {
  const { id, question } = event.data
  ;(postMessage as (message: unknown) => void)({ id, reply: answer(question) })
})
