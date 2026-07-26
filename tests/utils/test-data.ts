/**
 * Test data builders.
 *
 * Registration requires a globally unique email on every run — the app rejects
 * a repeat with "Email Address already exist!" — so emails are generated, never
 * hard-coded. `@example.com` is reserved by RFC 2606 and cannot deliver mail.
 */

export interface UserData {
  name: string;
  email: string;
  password: string;
  title: 'Mr' | 'Mrs';
  birthDay: string;
  birthMonth: string;
  birthYear: string;
  firstName: string;
  lastName: string;
  company: string;
  address1: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  mobile: string;
}

let sequence = 0;

/** Unique per call, per worker and per run — safe under `fullyParallel`. */
export function uniqueEmail(prefix = 'ae'): string {
  sequence += 1;
  const stamp = Date.now().toString(36);
  const noise = Math.random().toString(36).slice(2, 8);
  return `${prefix}.${stamp}.${sequence}.${noise}@example.com`;
}

export function buildUser(overrides: Partial<UserData> = {}): UserData {
  return {
    name: 'AE Tester',
    email: uniqueEmail(),
    password: 'AeTestPass123!',
    title: 'Mr',
    birthDay: '14',
    birthMonth: 'June',
    birthYear: '1990',
    firstName: 'AE',
    lastName: 'Tester',
    company: 'QA Co',
    address1: '123 Test Street',
    address2: 'Suite 4',
    country: 'Canada',
    state: 'Ontario',
    city: 'Toronto',
    zipcode: 'M5H2N2',
    mobile: '4165550123',
    ...overrides,
  };
}

/** Dummy card details. The app performs no validation and takes no real payment. */
export const TEST_CARD = {
  nameOnCard: 'AE Tester',
  number: '4111111111111111',
  cvc: '311',
  expiryMonth: '12',
  expiryYear: '2030',
} as const;

/** Parses the app's "Rs. 1600" price format into a number. */
export function parsePrice(text: string): number {
  const match = text.match(/[\d,]+/);
  if (!match) throw new Error(`Could not parse a price from "${text}"`);
  return Number(match[0].replace(/,/g, ''));
}
