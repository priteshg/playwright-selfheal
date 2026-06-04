import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { faker } from '@faker-js/faker';
import { test } from '../fixtures/pageFixtures';

const { When, Then } = createBdd(test);

When('I fill in the contact form with valid details', async ({ contactUsPage }) => {
  await contactUsPage.fillForm({
    name:    faker.person.fullName(),
    email:   faker.internet.email().toLowerCase(),
    subject: 'Automated test enquiry',
    message: 'This is a test message submitted by the playwright-selfheal suite.',
  });
});

When('I submit the contact form', async ({ contactUsPage }) => {
  await contactUsPage.submit();
});

Then('I should see a contact success message', async ({ contactUsPage }) => {
  await expect(contactUsPage.successAlert).toBeVisible();
});
