@auth @regression
Feature: User Login and Logout

  Background:
    Given I am on the home page

  @smoke @auth @regression
  Scenario: Login with valid credentials
    Given I have a registered account
    When I navigate to the login page
    And I login with valid credentials
    Then I should be logged in
    When I delete my account
    Then the account deleted page should be displayed

  @auth @regression
  Scenario Outline: Login with invalid credentials shows an error
    When I navigate to the login page
    And I login with email "<email>" and password "<password>"
    Then I should see the login error

    Examples:
      | email                     | password       |
      | nobody@nowhere.qa         | wrongpassword  |
      | invalid@example.qa        | 12345          |

  @auth @regression
  Scenario: Logout successfully
    Given I have a registered account
    When I navigate to the login page
    And I login with valid credentials
    Then I should be logged in
    When I logout
    Then I should be on the login page
