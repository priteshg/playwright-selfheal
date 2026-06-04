@visual @regression
Feature: Visual Regression Baselines

  # All scenarios share the same starting point.
  Background:
    Given I am on the home page

  # ── Full-page checks ──────────────────────────────────────────────────────────

  @visual @regression
  Scenario: Home page visual baseline
    Then the "home" page should match its visual baseline

  @visual @regression
  Scenario: Products listing page visual baseline
    When I navigate to the products page
    Then the "products-listing" page should match its visual baseline

  @visual @regression
  Scenario: Product detail page visual baseline
    When I navigate to the products page
    And I click on the first product details
    Then the "product-detail" page should match its visual baseline

  @visual @regression
  Scenario: Login and signup page visual baseline
    When I navigate to the login page
    Then the "login-signup" page should match its visual baseline

  @visual @regression
  Scenario: Empty cart page visual baseline
    When I navigate to the cart page
    Then the "cart-empty" page should match its visual baseline

  @visual @regression
  Scenario: Cart with items visual baseline
    When I navigate to the products page
    And I add the first product to cart
    And I continue shopping
    And I navigate to the cart page
    Then the "cart-with-items" page should match its visual baseline

  # ── Region (locator-scoped) checks ───────────────────────────────────────────

  @visual @regression
  Scenario: Contact us form region visual baseline
    When I navigate to the contact us page
    Then the "contact-form" region should match its visual baseline
