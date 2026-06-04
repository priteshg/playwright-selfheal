import { test as adBlockTest } from './adBlockFixture';
import type { UserData } from '../data/testData';
import { HomePage }             from '../pages/HomePage';
import { LoginPage }            from '../pages/LoginPage';
import { SignupPage }           from '../pages/SignupPage';
import { AccountCreatedPage }   from '../pages/AccountCreatedPage';
import { AccountDeletedPage }   from '../pages/AccountDeletedPage';
import { ProductsPage }         from '../pages/ProductsPage';
import { ProductDetailPage }    from '../pages/ProductDetailPage';
import { CartPage }             from '../pages/CartPage';
import { CheckoutPage }         from '../pages/CheckoutPage';
import { PaymentPage }          from '../pages/PaymentPage';
import { OrderConfirmationPage }from '../pages/OrderConfirmationPage';
import { ContactUsPage }        from '../pages/ContactUsPage';

// ─── Shared mutable session ───────────────────────────────────────────────────
//
// Steps that create or log in a user write into this object.
// Later steps (checkout, delete-account, address verification) read from it.
// It is reset to empty before each test because fixtures are test-scoped.

export type UserSession = UserData;

const emptySession = (): UserSession => ({
  name: '', email: '', password: '',
  gender: 'Mr',
  firstName: '', lastName: '', company: '',
  dobDay: '', dobMonth: '', dobYear: '',
  address1: '', address2: '',
  country: 'United States',
  state: '', city: '', zipcode: '', mobileNumber: '',
});

// ─── Full fixture map ─────────────────────────────────────────────────────────

export type PageFixtures = {
  userSession:          UserSession;
  homePage:             HomePage;
  loginPage:            LoginPage;
  signupPage:           SignupPage;
  accountCreatedPage:   AccountCreatedPage;
  accountDeletedPage:   AccountDeletedPage;
  productsPage:         ProductsPage;
  productDetailPage:    ProductDetailPage;
  cartPage:             CartPage;
  checkoutPage:         CheckoutPage;
  paymentPage:          PaymentPage;
  orderConfirmationPage: OrderConfirmationPage;
  contactUsPage:        ContactUsPage;
};

/**
 * Extended playwright-bdd test object.
 *
 * - Ad-blocking is inherited from `adBlockTest` (context-level route handler).
 * - All Page Objects are injected here so step files only need to destructure.
 * - `userSession` is a plain mutable object for passing data between steps.
 *
 * Import this `test` (not the playwright-bdd base) when calling `createBdd`.
 */
export const test = adBlockTest.extend<PageFixtures>({
  userSession: async ({}, use) => {
    await use(emptySession());
  },

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  signupPage: async ({ page }, use) => {
    await use(new SignupPage(page));
  },
  accountCreatedPage: async ({ page }, use) => {
    await use(new AccountCreatedPage(page));
  },
  accountDeletedPage: async ({ page }, use) => {
    await use(new AccountDeletedPage(page));
  },
  productsPage: async ({ page }, use) => {
    await use(new ProductsPage(page));
  },
  productDetailPage: async ({ page }, use) => {
    await use(new ProductDetailPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  paymentPage: async ({ page }, use) => {
    await use(new PaymentPage(page));
  },
  orderConfirmationPage: async ({ page }, use) => {
    await use(new OrderConfirmationPage(page));
  },
  contactUsPage: async ({ page }, use) => {
    await use(new ContactUsPage(page));
  },
});
