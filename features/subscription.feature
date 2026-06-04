@regression
Feature: Newsletter Subscription

  @regression
  Scenario: Subscribe to newsletter from the home page
    Given I am on the home page
    When I subscribe to the newsletter with a valid email
    Then I should see the subscription success message

  @regression
  Scenario: Subscribe to newsletter from the cart page
    Given I am on the home page
    When I navigate to the cart page
    And I subscribe to the newsletter with a valid email
    Then I should see the subscription success message
