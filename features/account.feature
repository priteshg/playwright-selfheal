@auth @regression
Feature: Account Management

  @auth @regression
  Scenario: Delete account after logging in
    Given I am on the home page
    And I have a registered account
    When I navigate to the login page
    And I login with valid credentials
    Then I should be logged in
    When I delete my account
    Then the account deleted page should be displayed
