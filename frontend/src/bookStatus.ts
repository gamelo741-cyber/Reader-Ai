import type { Book, BookStatus } from './types'

export function isBookStatus(value: unknown): value is BookStatus {
  return (
    value === 'want_to_read' || value === 'reading' || value === 'finished'
  )
}

export function getBookStatus(book: Book): BookStatus {
  return isBookStatus(book.status) ? book.status : 'want_to_read'
}
