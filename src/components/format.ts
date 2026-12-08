const rubles = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
const dates = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeStyle: 'short' });
const ratings = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const money = (value: number) => rubles.format(value) + '\u00a0₽';
export const formatDate = (date: string) => dates.format(new Date(date));
export const formatRating = (rating: number) => ratings.format(rating);

export function bookCount(count: number) {
  const plurals = new Intl.PluralRules('ru');
  const label = { one: 'книга', few: 'книги', many: 'книг', other: 'книги', zero: 'книг', two: 'книги' };
  return count + ' ' + label[plurals.select(count)];
}
