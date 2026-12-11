import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { books, booksById } from '../storage/catalog';
import { genres } from './catalog';

test('все книги каталога соответствуют справочнику и формату полей', () => {
  assert.equal(books.length, booksById.size);
  for (const book of books) {
    assert.ok(book.id && book.title && book.author);
    assert.ok(book.description.split(/[.!?]+/).filter((part) => part.trim()).length >= 2, book.id);
    assert.ok(Number.isInteger(book.price) && book.price > 0, book.id);
    assert.ok(book.oldPrice === null || (Number.isInteger(book.oldPrice) && book.oldPrice > book.price), book.id);
    assert.ok(book.genres.length > 0 && book.genres.every((genre) => genres.includes(genre)), book.id);
    assert.ok(book.rating >= 0 && book.rating <= 5 && Number.isInteger(book.rating * 10), book.id);
    assert.ok(Number.isInteger(book.pages) && book.pages > 0 && Number.isInteger(book.year), book.id);
    assert.ok(book.cover.startsWith('/covers/') && existsSync('public' + book.cover), book.id);
  }
});
