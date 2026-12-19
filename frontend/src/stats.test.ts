import { describe, expect, it } from 'vitest'

import { computeStats } from './stats'
import type { Book, BookStatus } from './types'

function makeBook(
  id: number,
  status?: BookStatus,
  progress: number = 0
): Book {
  return {
    id,
    title: `Book ${id}`,
    author: 'Test author',
    progress,
    ...(status === undefined ? {} : { status }),
  }
}

function makeRuntimeBook(
  id: number,
  status: unknown,
  progress: unknown
): Book {
  return {
    id,
    title: `Book ${id}`,
    author: 'Test author',
    status,
    progress,
  } as Book
}

describe('computeStats', () => {
  it('returns empty statistics for an empty list', () => {
    expect(computeStats([])).toEqual({
      total: 0,
      counts: { reading: 0, finished: 0, want_to_read: 0 },
      completionRate: 0,
      averageReadingProgress: null,
      closestToFinishing: null,
    })
  })

  it('counts each status and treats a missing status as want_to_read', () => {
    const stats = computeStats([
      makeBook(1, 'reading'),
      makeBook(2, 'reading'),
      makeBook(3, 'finished'),
      makeBook(4, 'want_to_read'),
      makeBook(5),
    ])

    expect(stats.total).toBe(5)
    expect(stats.counts).toEqual({
      reading: 2,
      finished: 1,
      want_to_read: 2,
    })
  })

  it.each([
    [1, 3, 33],
    [2, 3, 67],
  ])('rounds a completion rate of %i/%i to %i percent', (finished, total, rate) => {
    const books = Array.from({ length: total }, (_, index) =>
      makeBook(index + 1, index < finished ? 'finished' : 'reading')
    )

    expect(computeStats(books).completionRate).toBe(rate)
  })

  it('averages progress only for reading books and rounds halves up', () => {
    const stats = computeStats([
      makeBook(1, 'reading', 56),
      makeBook(2, 'reading', 5),
      makeBook(3, 'finished', 100),
      makeBook(4, 'want_to_read', 80),
    ])

    expect(stats.averageReadingProgress).toBe(31)
  })

  it('returns null for average progress when no books are reading', () => {
    expect(
      computeStats([makeBook(1, 'finished', 100), makeBook(2)]).averageReadingProgress
    ).toBeNull()
  })

  it('clamps numeric progress and ignores non-numeric progress', () => {
    const stats = computeStats([
      makeBook(1, 'reading', 150),
      makeBook(2, 'reading', -20),
      makeRuntimeBook(3, 'reading', null),
      makeRuntimeBook(4, 'reading', undefined),
      makeRuntimeBook(5, 'reading', Number.NaN),
      makeRuntimeBook(6, 'reading', '50'),
    ])

    expect(stats.averageReadingProgress).toBe(50)
  })

  it('selects the highest reading progress below 100 and breaks ties by higher id', () => {
    const closest = computeStats([
      makeBook(8, 'reading', 72),
      makeBook(11, 'reading', 90),
      makeBook(14, 'reading', 90),
      makeBook(20, 'reading', 100),
      makeBook(30, 'finished', 99),
    ]).closestToFinishing

    expect(closest).toEqual(makeBook(14, 'reading', 90))
  })

  it('returns null when no reading book has progress below 100', () => {
    expect(
      computeStats([
        makeBook(1, 'reading', 100),
        makeBook(2, 'finished', 99),
      ]).closestToFinishing
    ).toBeNull()
  })

  it('does not mutate the input array or its books', () => {
    const books = [makeBook(1, 'reading', 75), makeBook(2, 'reading', 50)]
    const originalBooks = books.slice()
    const originalValues = books.map(book => ({ ...book }))

    computeStats(books)

    expect(books).toEqual(originalValues)
    expect(books[0]).toBe(originalBooks[0])
    expect(books[1]).toBe(originalBooks[1])
  })
})
