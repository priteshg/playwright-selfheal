# playwright-selfheal

Playwright + TypeScript + playwright-bdd test suite targeting [automationexercise.com](https://automationexercise.com), with a visual regression layer.  
Self-healing locator logic will be layered on top of this scaffold in the next phase.

---

## Prerequisites

```bash
node --version   # >= 20
npm install
npx playwright install chromium
```

---

## Running tests

```bash
# Generate specs from .feature files, then run
npm run test:all

# Step by step
npm run bddgen   # → writes .features-gen/
npm run test     # → runs generated specs

# Open the HTML report
npm run report
```

### Tag-based subsets

| Command | What runs |
|---|---|
| `npm run test:smoke` | `@smoke` scenarios (fast sanity check) |
| `npm run test:regression` | Full `@regression` functional suite (excludes `@visual`) |
| `npm run test:auth` | Registration + login features only |
| `npm run test:checkout` | Checkout feature only |

Custom tags:

```bash
# Unix/macOS
TAGS=@smoke npm run test:all

# Windows (cross-env is included)
cross-env TAGS=@smoke npm run test:all
```

### Debugging

```bash
npm run test:headed   # Runs in a visible Chrome window, 1 worker
npm run test:debug    # Opens Playwright Inspector with step-through debugger
```

### Target environment

Default: `https://automationexercise.com`

```bash
PLAYWRIGHT_BASE_URL=http://localhost:3000 npm run test:all
```

---

## Visual Testing

### How it works

Visual tests live in `features/visual.feature` and are tagged `@visual`. They run under a dedicated **`visual-chromium`** project configured with a fixed 1280 × 720 viewport, `en-GB` locale, and `Europe/London` timezone so every baseline is captured under identical conditions regardless of the machine running the tests.

Before each visual scenario a stability fixture automatically:

1. **Freezes all CSS animations and transitions** via an injected `<style>` tag.
2. **Hides known dynamic elements** — the hero carousel, the "recommended products" section (whose item order changes each page load), subscription modals, and ad containers.
3. **Waits for `networkidle` and `document.fonts.ready`** immediately before every screenshot so images and web fonts are fully painted.

### Running visual tests

```bash
npm run test:visual
```

The first time you run this Playwright writes baseline PNGs to `baselines/visual-chromium/` and marks every test as passed. Subsequent runs compare against the saved files.

### Updating baselines

Run this **only** when you have intentionally changed something that affects appearance (a layout tweak, a brand update, a new UI component, etc.):

```bash
npm run test:visual:update
```

After the command completes:

1. **Review every changed PNG in `baselines/visual-chromium/`** — open them in an image viewer and confirm the diff is expected.
2. Commit the updated baselines **in the same PR as the code change** that caused the diff.

> ⚠️ Never blindly commit updated baselines. Treat a visual diff in a PR the same as any other changed test — a meaningful signal that deserves review.

### Why baselines are committed

Playwright screenshot comparisons work by diffing the current run against a stored reference. Without a committed reference, CI would regenerate baselines on every push and trivially pass — defeating the purpose. Committing PNGs means:

- Any layout regression is caught immediately on `git push`.
- Reviewers can see *exactly* what changed visually in a PR diff.
- Baselines are always in sync with the code that produces them.

`baselines/` is intentionally absent from `.gitignore`. The `test-results/` folder (which holds diff/actual artefacts from failing runs) **is** gitignored.

### Functional project vs. visual project

| | `chromium` | `visual-chromium` |
|---|---|---|
| Runs | All except `@visual` | `@visual` only |
| Viewport | Device default | Fixed 1280 × 720 |
| Locale / TZ | System default | `en-GB` / `Europe/London` |
| Purpose | Functional correctness | Pixel-level appearance |
| Baselines | None | `baselines/visual-chromium/*.png` |

The `chromium` project excludes `@visual` via `grepInvert` so running `test:regression` never accidentally triggers visual comparisons on a machine that has no baselines.

### Adding new visual checks

**Full-page baseline:**

```gherkin
@visual @regression
Scenario: My page visual baseline
  Given I am on the home page
  When I navigate to the my-new-page
  Then the "my-new-page" page should match its visual baseline
```

**Scoped region (locator-level) baseline:**

1. Add a CSS selector entry to `REGION_SELECTORS` in `src/steps/visual.steps.ts`:
   ```ts
   'my-widget': '#my-widget-container',
   ```
2. Use the step in a scenario:
   ```gherkin
   Then the "my-widget" region should match its visual baseline
   ```

---

## What is covered

| Feature file            | Scenarios                                                   |
|-------------------------|-------------------------------------------------------------|
| `registration.feature`  | Happy-path signup; duplicate-email negative case            |
| `login.feature`         | Valid login; invalid-credentials outline; logout            |
| `account.feature`       | Delete account after fresh login                            |
| `contact.feature`       | Submit Contact Us form                                      |
| `products.feature`      | Browse all products; view detail; search + result assertion |
| `cart.feature`          | Add 1 / add 2 / quantity / remove                          |
| `checkout.feature`      | Register-at-checkout; login-before-checkout; address check  |
| `subscription.feature`  | Newsletter subscribe from home + from cart                  |

---

## Ad-blocking note

The public automationexercise.com site serves Google Ads that can overlay
clickable elements and cause spurious failures.  A context-level route handler
in `src/fixtures/adBlockFixture.ts` aborts requests to known ad domains
(`doubleclick.net`, `googlesyndication.com`, `google-analytics.com`,
`googletagmanager.com`) before any page loads.  This is applied globally to
every test via the fixture chain and significantly reduces flakiness on the
public site.

---

## Directory layout

```
playwright-selfheal/
├── features/              # Gherkin feature files (incl. visual.feature)
├── baselines/
│   └── visual-chromium/   # Committed baseline PNGs — one per visual scenario
├── src/
│   ├── data/              # Test data: generateUser(), TEST_CARD, KNOWN_PRODUCTS
│   ├── fixtures/          # adBlockFixture, page fixtures, visualFixtures (Before hook)
│   ├── pages/             # Page Object classes (BasePage + 12 pages)
│   ├── steps/             # Step definitions by domain (incl. visual.steps.ts)
│   └── utils/             # Structured logger
├── .features-gen/         # Auto-generated specs — do not edit (gitignored)
├── playwright.config.ts
├── tsconfig.json
└── package.json
```
