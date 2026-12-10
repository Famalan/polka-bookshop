import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { CatalogFilters as Filters } from '../domain/catalog';

export function CatalogFilters({ filters, genres, update, reset }: {
  filters: Filters; genres: readonly string[];
  update: (patch: Partial<Filters>) => void;
  reset: () => void;
}) {
  const invalidRange = filters.minPrice !== undefined && filters.maxPrice !== undefined && filters.minPrice > filters.maxPrice;
  const priceErrorId = invalidRange ? 'catalog-price-error' : undefined;

  function changeGenre(genre: string, checked: boolean) {
    update({ genres: checked ? [...filters.genres, genre] : filters.genres.filter((item) => item !== genre) });
  }

  return <aside className="filters" aria-labelledby="filters-heading">
    <div className="filters-heading">
      <h2 id="filters-heading"><SlidersHorizontal size={18} aria-hidden="true" />Фильтры</h2>
      <button type="button" className="text-button icon-text" onClick={reset}>
        <RotateCcw size={14} aria-hidden="true" />Сбросить
      </button>
    </div>
    <fieldset>
      <legend>Жанр</legend>
      <div className="genre-list">{genres.map((genre) => <label className="check-label" key={genre}>
        <input type="checkbox" checked={filters.genres.includes(genre)}
          onChange={(event) => changeGenre(genre, event.target.checked)} />
        {genre}
      </label>)}</div>
    </fieldset>
    <fieldset>
      <legend>Цена, ₽</legend>
      <div className="price-filter">
        <label><span>От</span><input aria-label="Цена от" type="number" min="0" step="1" placeholder="0"
          aria-invalid={invalidRange} aria-describedby={priceErrorId}
          value={filters.minPrice ?? ''} onChange={(event) => update({ minPrice: readInputPrice(event.target.value) })} /></label>
        <label><span>До</span><input aria-label="Цена до" type="number" min="0" step="1" placeholder="Любая"
          aria-invalid={invalidRange} aria-describedby={priceErrorId}
          value={filters.maxPrice ?? ''} onChange={(event) => update({ maxPrice: readInputPrice(event.target.value) })} /></label>
      </div>
      {invalidRange && <p id={priceErrorId} className="field-error" role="status">Цена «От» выше цены «До».</p>}
    </fieldset>
    <label className="check-label availability">
      <input type="checkbox" checked={filters.inStock} onChange={(event) => update({ inStock: event.target.checked })} />
      Только в наличии
    </label>
  </aside>;
}

function readInputPrice(value: string) {
  const price = Number(value);
  return value !== '' && Number.isSafeInteger(price) && price >= 0 ? price : undefined;
}
