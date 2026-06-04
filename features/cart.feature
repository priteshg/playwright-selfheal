@regression
Feature: Shopping Cart

  Background:
    Given I am on the home page

  @smoke @regression
  Scenario: Add a product to cart
    When I navigate to the products page
    And I add the first product to cart
    And I view my cart
    Then my cart should contain 1 items

  @regression
  Scenario: Add multiple products to cart
    When I navigate to the products page
    And I add the first product to cart
    And I continue shopping
    And I add the second product to cart
    And I view my cart
    Then my cart should contain 2 items

  @regression
  Scenario: Verify product quantity in cart
    When I navigate to the products page
    And I click on the first product details
    And I set the product quantity to 2
    And I add the product to cart from detail page
    And I view my cart
    Then the product in cart should have quantity 2

  @regression
  Scenario: Remove a product from cart
    When I navigate to the products page
    And I add the first product to cart
    And I view my cart
    And I remove the first product from cart
    Then my cart should be empty
