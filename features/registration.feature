@auth @regression
Feature: User Registration

  @smoke @auth @regression
  Scenario: Register a new user successfully
    Given I am on the home page
    When I navigate to the login page
    And I enter new user signup details
    And I complete the account creation form
    Then the account created page should be displayed
    When I continue after account creation
    Then I should be logged in
    When I delete my account
    Then the account deleted page should be displayed

  @auth @regression
  Scenario: Attempt registration with an existing email
    Given I am on the home page
    When I navigate to the login page
    And I try to sign up with email "test@test.com"
    Then I should see the signup error "Email Address already exist!"
