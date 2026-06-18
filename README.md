# Evallo QA Automation

This repository contains automated test scripts written as part of the Evallo QA Engineer Assignment. I explored the Evallo tutoring platform manually first, identified key scenarios worth automating, and then built this suite using Playwright with JavaScript.

## Why These Tests

After spending time manually testing the login flow, I noticed a few things that stood out:

- The happy path works cleanly and redirects correctly after login
- Error messages are generic enough to not reveal which field failed — which is actually good security practice
- Most importantly, there is **no brute force protection** — I tried wrong passwords 7 times in a row and the platform never triggered a CAPTCHA or account lockout. That is a real security risk on a platform that handles student data and financial invoices

These three scenarios cover the most critical aspects of login — does it work, does it fail gracefully, and is it secure.

---

## Test Cases

| ID | Scenario | Type | Result |
|---|---|---|---|
| TC-01 | Valid login with correct credentials | Happy Path | Pass |
| TC-02 | Login with incorrect password shows generic error | Negative | Pass |
| TC-07 | No brute force protection after 7 failed attempts | Security | Pass — confirms vulnerability |

**Note on TC-07:** This test is intentionally written to pass when the vulnerability exists. It documents a confirmed security bug — the platform allows unlimited login attempts with no rate limiting or CAPTCHA. The test will only fail if the platform adds brute force protection in the future, which would actually mean the bug is fixed.

---

## Tech Stack

- **Framework:** Playwright
- **Language:** JavaScript
- **Browser:** Chromium
- **Platform tested:** https://staging.app.evallo.org

---

## Project Structure

```
evallo-qa-automation/
├── .github/
│   └── workflows/
│       └── playwright.yml      # GitHub Actions CI config
├── tests/
│   └── login.spec.js           # TC-01, TC-02, TC-07
├── playwright.config.js        # Playwright configuration
├── package.json
└── README.md
```

---

## Setup and Run

```bash
# Clone the repo
git clone https://github.com/Dhruthi-Ramesh/evallo-qa-automation.git
cd evallo-qa-automation

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install

# Run all tests (headless)
npm test

# Run with browser visible
npx playwright test --headed

# View HTML report after run
npx playwright show-report
```

---

## Test Results

**Local run results:**

| Test | Browser | Duration | Status |
|---|---|---|---|
| TC-01: Valid login | Chromium | 23.5s | Pass |
| TC-02: Wrong password | Chromium | 8.3s | Pass |
| TC-07: Brute force check | Chromium | 15.7s | Pass (bug confirmed) |

---

## Key Findings from Automation

**TC-07 confirms a security vulnerability:**
The platform has no rate limiting on failed login attempts. After 7 consecutive wrong password attempts:
- No CAPTCHA appeared
- No account lockout triggered
- No delay was introduced between attempts
- Same generic error shown every single time

This means an attacker can attempt passwords indefinitely without any restriction — a significant risk on a platform storing student personal data and financial invoice records.

---

## Notes

- Tests run on Chromium only
- `headless: true` is set for GitHub Actions CI
- Run locally with `--headed` flag to watch tests execute in real browser
- Screenshots are automatically captured on test failure

---

*Written as part of Evallo QA Engineer Assignment — Dhruthi Ramesh, June 2026*
