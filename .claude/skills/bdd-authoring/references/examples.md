# Worked rewrites — each standard, before and after

Concrete transformations showing the standards in action. Use these as a model
when fixing existing Gherkin or writing new scenarios.

## Imperative → declarative

The before reads like a macro recording; the after states intent. Every
mechanical line collapses into one domain step (whose *implementation* moves to
the step definition / page object).

```gherkin
# ✗ Before
Scenario: Test login
  Given I open the browser at "/login"
  When I click the "#login-email" field
  And I type "user@test.qa"
  And I click the "#login-password" field
  And I type "hunter2"
  And I click the "#login-button" button
  And I wait 2 seconds
  Then the URL should be "/account"

# ✓ After
Scenario: Registered users can sign in with valid credentials
  Given I have a registered account
  When I sign in with valid credentials
  Then I should be signed in
```

What changed: title now names a rule; navigation/selectors/wait removed; the
single business action is one `When`; the assertion is a user-visible outcome,
not a URL.

## Mechanics title → business-rule title

```
✗ User adds item and goes to checkout and sees price
✓ Order total includes delivery for non-Prime customers

✗ Test the contact form
✓ Submitting the contact form acknowledges the message

✗ Verify logout works
✓ Signing out returns the user to the login page
```

## Too long / multiple rules → split (cheap setup)

When setup is cheap and the rules are independent, separate them so each failure
is unambiguous.

```gherkin
# ✗ Before — two rules, one scenario, imperative drift
Scenario: Product search
  Given I am on the home page
  When I click the search box
  And I type "blue top"
  And I press enter
  Then I see results
  And the first result name contains "blue"
  When I clear the search
  And I type "zzzzz"
  And I press enter
  Then I see a no-results message

# ✓ After — one rule each
Scenario: Searching by keyword returns matching products
  Given I am on the home page
  When I search for "blue top"
  Then at least one result should match "blue"

Scenario: Searching for an unknown term returns no products
  Given I am on the home page
  When I search for "zzzzz"
  Then I should see a no-results message
```

## Expensive setup → group assertions (the exception)

When setup is slow, don't re-pay it per rule. One setup, several named `Then`s.

```gherkin
# ✗ Before — three full registrations to assert three facts
Scenario: New account shows confirmation
  Given I register a new account
  Then the account-created page is shown
Scenario: New account is logged in
  Given I register a new account
  Then I am signed in
Scenario: New account can be deleted
  Given I register a new account
  Then I can delete the account

# ✓ After — register once, assert the related outcomes
Scenario: A newly registered account is created, signed in, and removable
  Given I register a new account
  Then the account-created page is shown
  And I am signed in
  And I can delete the account
```

## Repetitive scenarios (same rule) → Scenario Outline

```gherkin
# ✗ Before — same rule copy-pasted per data set
Scenario: Login fails for unknown email
  When I sign in with email "nobody@test.qa" and password "whatever"
  Then I should see a sign-in error
Scenario: Login fails for wrong password
  When I sign in with email "known@test.qa" and password "wrongpass"
  Then I should see a sign-in error

# ✓ After — one rule, data table
Scenario Outline: Sign-in is rejected for invalid credentials
  When I sign in with email "<email>" and password "<password>"
  Then I should see a sign-in error

  Examples:
    | email            | password  |
    | nobody@test.qa   | whatever  |
    | known@test.qa    | wrongpass |
```

Counter-example — do **not** Outline genuinely different behaviours:

```gherkin
# ✗ Anti-pattern — different rules crammed into one table
Scenario Outline: Account action
  When I perform "<action>"
  Then I see "<result>"
  Examples:
    | action          | result              |
    | valid login     | the account page    |
    | delete account  | the deleted page    |
    | subscribe       | a success message   |
# These are three different rules. Give each its own scenario.
```

## Background misuse → scope it correctly

```gherkin
# ✗ Before — Background step only half the scenarios need
Background:
  Given I am on the home page
  And I have a registered account      # only the login scenarios need this

# ✓ After — Background holds only what every scenario uses
Background:
  Given I am on the home page
# move "I have a registered account" into the scenarios that actually require it
```

## Page-specific step text → domain-oriented

```gherkin
# ✗ Before — bound to one page's markup
When I click the "#submit_search" button on the products page

# ✓ After — reads as domain intent, reusable across features
When I search for "blue top"
```

## Technical leakage → business outcome

```gherkin
# ✗ Before
Then the response status should be 200
And the "#cartModal" element should have class "show"
And the API returns the cart JSON

# ✓ After
Then the item should be added to my cart
And my cart should show 1 item
```

The status code and modal class were proxies for "the item was added" — assert
the thing that actually matters to the user.
