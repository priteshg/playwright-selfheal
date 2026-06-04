@regression
Feature: Product Browsing and Search

  Background:
    Given I am on the home page

  @smoke @regression
  Scenario: Browse all products page
    When I navigate to the products page
    Then I should see a list of all products

  @regression
  Scenario: View product detail page
    When I navigate to the products page
    And I click on the first product details
    Then I should see the product detail page with name price and description

  @regression
  Scenario: Search for a product by name
    When I navigate to the products page
    And I search for "Top"
    Then I should see search results
    And at least one product name should contain "Top"

  @regression
  Scenario: Verify search results match the query
    When I navigate to the products page
    And I search for "Jeans"
    Then I should see search results
    And at least one product name should contain "Jeans"
