import { describe, expect, it } from 'vitest'

import { getBookStatus, isBookStatus } from './bookStatus'
import type { Book, BookStatus } from './types'

function makeBook(status?: BookStatus): Book {
  return {
    id: 1,
    title: 'Test book',
    author: 'Test author',
    progress: 0,
    ...(status === undefined ? {} : { status }),
  }
}

describe('book status helpers', () => {
  it.each(['want_to_read', 'reading', 'finished'] as const)(
    'returns the valid status %s unchanged',
    status => {
      expect(getBookStatus(makeBook(status))).toBe(status)
    }
  )

  it.each([
    ['missing', makeBook()],
    ['null', { ...makeBook(), status: null } as unknown as Book],
    ['unknown', { ...makeBook(), status: 'archived' } as unknown as Book],
  ])('defaults %s statuses to want_to_read', (_label, book) => {
    expect(getBookStatus(book)).toBe('want_to_read')
  })

  it.each([
    ['want_to_read', true],
    ['reading', true],
    ['finished', true],
    ['', false],
    ['archived', false],
    [null, false],
    [undefined, false],
    [0, false],
  ])('validates %s as %s', (value, expected) => {
    expect(isBookStatus(value)).toBe(expected)
  })
})
