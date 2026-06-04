import { faker } from '@faker-js/faker';

// ─── User shape ─────────────────────────────────────────────────────────────

export interface UserData {
  // Auth
  name: string;
  email: string;
  password: string;
  // Profile
  gender: 'Mr' | 'Mrs';
  firstName: string;
  lastName: string;
  company: string;
  // DOB (signup dropdown values)
  dobDay: string;
  dobMonth: string; // full name, e.g. "January"
  dobYear: string;
  // Address
  address1: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
}

/**
 * Generates a unique user per call.
 * country is fixed to 'United States' since that is always present in the
 * automationexercise.com country dropdown.
 */
export function generateUser(): UserData {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();

  return {
    name: `${firstName} ${lastName}`,
    email: faker.internet
      .email({ firstName, lastName, provider: 'qatest.dev' })
      .toLowerCase(),
    password: faker.internet.password({ length: 10, memorable: true }),
    gender: faker.helpers.arrayElement(['Mr', 'Mrs'] as const),
    firstName,
    lastName,
    company: faker.company.name(),
    dobDay: String(faker.number.int({ min: 1, max: 28 })),
    dobMonth: faker.date.month(), // e.g. "January"
    dobYear: String(faker.number.int({ min: 1970, max: 2000 })),
    address1: faker.location.streetAddress(),
    address2: faker.location.secondaryAddress(),
    country: 'United States',
    state: faker.location.state(),
    city: faker.location.city(),
    zipcode: faker.location.zipCode('#####'),
    mobileNumber: faker.string.numeric(10), // 10-digit numeric string
  };
}

// ─── Static product references ───────────────────────────────────────────────

export const KNOWN_PRODUCTS = {
  blueTop:    { name: 'Blue Top',                id: 1 },
  menTShirt:  { name: 'Men Tshirt',              id: 2 },
  sleevesTop: { name: 'Sleeves Top & Joggers',   id: 6 },
} as const;

// ─── Test payment card (clearly fake / demo only) ────────────────────────────

/** Not a real card — safe to commit. Used only on automationexercise.com demo checkout. */
export const TEST_CARD = {
  nameOnCard:    'Test Automation',
  number:        '4111111111111111', // Visa test pattern
  cvc:           '123',
  expiryMonth:   '12',
  expiryYear:    '2027',
} as const;

export type TestCard = typeof TEST_CARD;
