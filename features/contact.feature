@regression
Feature: Contact Us Form

  @regression
  Scenario: Submit the contact us form successfully
    Given I am on the home page
    When I navigate to the contact us page
    And I fill in the contact form with valid details
    And I submit the contact form
    Then I should see a contact success message
    When I go back to the home page
    Then I should be on the home page
