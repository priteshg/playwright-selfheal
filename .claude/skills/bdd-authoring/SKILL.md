---
name: bdd-authoring
description: >-
  Apply this project's BDD/Gherkin authoring standards whenever writing,
  refactoring, or reviewing .feature files or their step definitions. It governs
  HOW scenarios should read — declarative not imperative, short, titled by
  business rule, with clean Given/When/Then and no technical leakage. Use it for
  requests like "add a scenario for…", "write a feature for the checkout flow",
  "turn this acceptance criteria into Gherkin", "consolidate these duplicate
  login scenarios", "this scenario is too long / too click-by-click", "my step
  text is too page-specific", or "review this .feature for quality" — even when
  the user never says the words BDD, Gherkin, or Cucumber. This is about the
  quality of the spec, distinct from running tests, debugging failures, or
  implementing page-object locators.
---

# BDD / Gherkin authoring standards

These are the standards every feature file and step definition in this project
should meet. They exist so a non-technical stakeholder can read a scenario and
recognise the business rule, and so the suite stays maintainable as it grows.
When you write or change Gherkin here, hold the result to this bar before moving
on — most of the value of BDD is lost the moment scenarios become scripts.

The guiding idea behind every rule below: **a scenario is an executable
specification of behaviour, not a recording of clicks.** If a rule ever seems to
fight the actual goal of expressing behaviour clearly, favour clarity and say so.

## Declarative, not imperative

Describe *what* the user is trying to achieve and *what* should be true — never
the mechanical steps to get there. Imperative Gherkin ("click the button, type
into the field, press submit") couples your spec to the UI, makes scenarios
unreadable, and turns every layout change into a feature-file edit. Declarative
Gherkin survives redesigns because it talks about intent.

```gherkin
# ✗ Imperative — mechanics leaking into the spec
When I click the "Sign in" button
And I type "user@test.com" into the email field
And I type "hunter2" into the password field
And I click "Submit"

# ✓ Declarative — intent
When I sign in with valid credentials
```

The *how* (which field, which selector) belongs in the step definition and page
object, never in the feature file.

## One business rule per scenario, stated in the title

A scenario title is a sentence a product owner would recognise as a rule. Title
by the *rule*, not the *route the user walked*.

```
✓ Order total includes delivery for non-Prime customers
✓ Locked accounts cannot log in
✗ User adds item and goes to checkout and sees price
✗ Test login page
```

If you can't name the rule in a short phrase, the scenario is probably testing
more than one thing — split it (but mind the setup-cost exception below).

## Single-digit step count

Keep scenarios to a handful of steps — comfortably under ten. A long scenario is
almost always doing too much or has slipped into imperative detail. The fix is
usually to (a) pull mechanics down into steps/page objects, or (b) recognise the
scenario is covering several rules and separate them. Step count is a smell
detector, not a hard quota: a clear seven-step scenario beats a cramped four-step
one. But if you're writing the twelfth step, stop and ask what went wrong.

## Given / When / Then, each doing its job

- **Given** establishes context and prior state — what's already true before the
  behaviour under test. ("Given I have items in my cart.")
- **When** is the *single* action whose effect you're specifying. One When per
  scenario is the target; multiple Whens usually mean multiple rules.
- **Then** asserts the observable outcome — what the user/system can see, in
  business terms. Not "the API returns 200", not "the spinner disappears" — the
  *outcome that matters*.

Use `And`/`But` to continue whichever block you're in, but don't let a chain of
`And`s smuggle a second action into a scenario that should be split.

## Don't split when setup is expensive

This is the deliberate exception to "one rule per scenario." When the setup
(registering a user, building an order, seeding state) is slow, three scenarios
that each re-run that setup waste real time and add flakiness. A single scenario
that performs the expensive setup once and then asserts several related outcomes
with multiple named `Then` steps is the better engineering trade-off.

```gherkin
# ✓ One expensive setup, several asserted outcomes
Scenario: A completed order is confirmed, billed, and acknowledged
  Given I have placed an order as a registered customer
  Then the order confirmation shows the correct total
  And the order appears in my order history
  And a confirmation email is recorded
```

Judge by setup cost: cheap, independent rules → separate scenarios. Expensive
shared setup → group the assertions. Name each `Then` so a failure still points
at the specific rule that broke.

## Scenario Outline for one rule across data — not for different behaviours

Use `Scenario Outline` + `Examples` when the *same rule* holds across varying
inputs (the classic case: invalid-login messages for empty email, wrong
password, locked account). It keeps one rule in one place and makes the data
table the obvious thing to extend.

Do **not** use an Outline to fold genuinely different behaviours into one block
just because they share a starting point — that hides distinct rules behind a
table and makes failures ambiguous. Different rule → its own scenario.

```gherkin
# ✓ Same rule (rejection), varying data
Scenario Outline: Sign-in is rejected for invalid credentials
  When I sign in with email "<email>" and password "<password>"
  Then I should see a sign-in error

  Examples:
    | email             | password    |
    | unknown@test.qa   | whatever    |
    | known@test.qa     | wrongpass   |
```

## Background only for truly universal setup

Put a step in `Background` only when *every* scenario in the file needs it (e.g.
"Given I am on the home page"). The moment a Background step applies to only some
scenarios, it becomes misleading noise — move it into the scenarios that need it.
A Background that half the file ignores is a signal the file may be covering two
different contexts that belong in separate features.

## Reusable, domain-oriented step text

Write steps in the language of the domain so they compose across features, not in
the language of one page. "I sign in with valid credentials" works everywhere;
"I click the #login-btn on the login page" works once and rots fast. Domain
phrasing is what lets a new feature file be assembled largely from steps that
already exist — which is also the single biggest lever on suite maintainability.

When you add a new step, first check whether existing step text already expresses
the intent; reuse beats a near-duplicate. Phrase new steps generically enough to
be reused, but not so vague they lose meaning.

## No technical leakage in Gherkin

The feature file speaks business, not implementation. Keep all of these out of
Gherkin and down in the step/page-object layer:

- Selectors, element IDs, CSS, XPath
- Explicit waits, timeouts, sleeps
- HTTP status codes, JSON payloads, "the API returns 200"
- URLs and routing details (prefer "I am on the home page" over a raw path)
- Browser/driver mechanics

If a `Then` asserts a status code or a spinner, ask what *user-visible or
business outcome* that technical detail stands for, and assert that instead.

## How this lands in the codebase

Feature files live in `features/`; step definitions in `src/steps/<domain>.steps.ts`.
The standards above shape the Gherkin and the step *wording*. The actual
*implementation* of steps — selectors, waits, page-object calls — follows the
repo's existing mechanics (page objects extending `BasePage`, the
`getByRole → getByTestId → getByText → CSS` locator priority, `userSession` for
cross-step state, the `bddgen → playwright test` flow). When you implement a new
step, keep its text declarative and domain-oriented per the rules here, and put
every mechanical detail in the page object where it belongs.

For fuller before/after rewrites that demonstrate each rule, see
`references/examples.md`.

## Quality checklist

Before considering a feature done, confirm:

- Every scenario title names a business rule, not a click-path.
- Scenarios read declaratively — no clicks, types, selectors, or waits.
- Each scenario is single-digit steps and tests one rule (or shares expensive
  setup deliberately, with named `Then`s).
- Exactly one `When` expresses the action under test (barring the setup-cost
  exception).
- `Then` steps assert business outcomes, not technical signals.
- Outlines group one rule across data; different behaviours are separate
  scenarios.
- `Background` holds only setup every scenario uses.
- Step text is domain-oriented and reuses existing steps where possible.
- No selectors, URLs, status codes, or waits anywhere in the `.feature` file.
