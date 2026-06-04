@checkout @regression
Feature: Order Checkout

  @smoke @checkout @regression @slow
  Scenario: Place order by registering at checkout
    Given I am on the home page
    When I navigate to the products page
    And I add the first product to cart
    And I view my cart
    And I proceed to checkout
    And I register from the checkout prompt
    And I enter new user signup details
    And I complete the account creation form
    Then the account created page should be displayed
    When I continue after account creation
    And I view my cart
    And I proceed to checkout
    Then I should see the checkout address and order summary
    When I place the order with a comment and payment details
    Then the order should be confirmed
    When I delete my account
    Then the account deleted page should be displayed

  @checkout @regression @slow
  Scenario: Place order after logging in
    Given I am on the home page
    And I have a registered account
    When I navigate to the login page
    And I login with valid credentials
    Then I should be logged in
    When I navigate to the products page
    And I add the first product to cart
    And I view my cart
    And I proceed to checkout
    Then I should see the checkout address and order summary
    When I place the order with a comment and payment details
    Then the order should be confirmed
    When I delete my account
    Then the account deleted page should be displayed

  @checkout @regression @slow
  Scenario: Verify address details at checkout match registered address
    Given I am on the home page
    And I have a registered account
    When I navigate to the login page
    And I login with valid credentials
    Then I should be logged in
    When I navigate to the products page
    And I add the first product to cart
    And I view my cart
    And I proceed to checkout
    Then I should see the checkout address and order summary
    And the delivery address should contain my registered details
    When I delete my account
    Then the account deleted page should be displayed
