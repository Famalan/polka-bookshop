import { useState } from 'react';
import { ArrowDown, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { readCatalogQuery, writeCatalogQuery } from '../app/catalog-query';
import { useShop } from '../app/shop';
import { BookCard } from '../components/BookCard';
import { CatalogFilters } from '../components/CatalogFilters';
import { bookCount } from '../components/format';
import { EmptyState, useTitle } from '../components/Page';
import { selectBooks, SORTS, type CatalogFilters as Filters } from '../domain/catalog';
import type { Book } from '../domain/types';
import { books, genres } from '../storage/catalog';
import hero from '../assets/open-book.webp';

export function CatalogPage() {
  useTitle('Каталог');
  const [params, setParams] = useSearchParams();
  const [notice, setNotice] = useState<{ text: string; error: boolean } | null>(null);
  const { add } = useShop();
  const filters = readCatalogQuery(params, genres);
  const visible = selectBooks(books, filters);
  const reset = () => setParams(new URLSearchParams());

  function update(patch: Partial<Filters>) {
    setParams(writeCatalogQuery({ ...filters, ...patch }), { preventScrollReset: true });
  }

  async function addBook(book: Book) {
    const error = await add(book.id, 1);
    setNotice({ text: error ?? `«${book.title}» — в корзине.`, error: error !== null });
  }

  return <>
    <section className="catalog-hero">
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <p>Книжный магазин</p>
          <h1>Книжная<br />полка<span>.</span></h1>
          <a className="hero-link" href="#catalog">Смотреть каталог <ArrowDown size={18} aria-hidden="true" /></a>
        </div>
        <img className="hero-image" src={hero} alt="" width="1100" height="733" />
      </div>
    </section>
    <section className="wrap catalog" id="catalog" aria-labelledby="catalog-heading">
      <div className="catalog-title">
        <h2 id="catalog-heading">Каталог</h2>
        <span className="inventory">{bookCount(books.length)}</span>
      </div>
      <div className="catalog-layout">
        <CatalogFilters filters={filters} genres={genres} update={update} reset={reset} />
        <div className="catalog-results">
          <div className="catalog-toolbar">
            <label className="search-field">
              <Search size={20} aria-hidden="true" />
              <span className="sr-only">Поиск по названию или автору</span>
              <input type="search" placeholder="Название или автор" value={filters.query}
                onChange={(event) => update({ query: event.target.value })} />
            </label>
            <label className="sort-field"><span className="sr-only">Сортировка</span>
              <select value={filters.sort} onChange={(event) => {
                const sort = event.target.value;
                const changed = new URLSearchParams(params);
                changed.set('sort', sort);
                update({ sort: readCatalogQuery(changed, genres).sort });
              }}>
                {Object.entries(SORTS).map(([sort, label]) => <option value={sort} key={sort}>{label}</option>)}
              </select>
            </label>
          </div>
          <p className="result-count" role="status">{bookCount(visible.length)} в подборке</p>
          <div className={notice?.error ? 'notice error-notice' : 'notice'} role="status">
            {notice?.text}
          </div>
          {visible.length > 0 ? <div className="book-grid">
            {visible.map((book) => <BookCard key={book.id} book={book} add={addBook} />)}
          </div> : <EmptyState title="Книги не найдены">
            <p>Попробуйте изменить запрос или фильтры.</p>
            <button type="button" className="button" onClick={reset}>Сбросить фильтры</button>
          </EmptyState>}
        </div>
      </div>
    </section>
  </>;
}
