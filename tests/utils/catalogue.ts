import { CategoryParent } from '../pages/products.page';

/**
 * The catalogue taxonomy, as published by the app's own sidebar.
 *
 * Category ids are part of the URL contract (/category_products/{id}) and are
 * stable, so they are asserted. Brand *counts* are not listed here on purpose:
 * they change as the catalogue changes, so tests read the advertised count from
 * the sidebar at runtime and check the result set honours it.
 */
export const CATEGORIES: ReadonlyArray<{
  parent: CategoryParent;
  child: string;
  id: number;
}> = [
  { parent: 'Women', child: 'Dress', id: 1 },
  { parent: 'Women', child: 'Tops', id: 2 },
  { parent: 'Women', child: 'Saree', id: 7 },
  { parent: 'Men', child: 'Tshirts', id: 3 },
  { parent: 'Men', child: 'Jeans', id: 6 },
  { parent: 'Kids', child: 'Dress', id: 4 },
  { parent: 'Kids', child: 'Tops & Shirts', id: 5 },
];

export const BRANDS: ReadonlyArray<string> = [
  'Polo',
  'H&M',
  'Madame',
  'Mast & Harbour',
  'Babyhug',
  'Allen Solly Junior',
  'Kookie Kids',
  'Biba',
];

/** The app renders "Women -  Dress Products" with a doubled space. */
export function resultsHeadingPattern(prefix: string, name: string): RegExp {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`${prefix}\\s*-\\s*${escaped} Products`, 'i');
}
