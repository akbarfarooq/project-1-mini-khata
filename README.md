<div align="center">

# Mini Khata

A browser-based account book for a small shop.

[![GitHub stars](https://img.shields.io/github/stars/akbarfarooq/project-1-mini-khata?style=for-the-badge)](https://github.com/akbarfarooq/project-1-mini-khata/stargazers)

</div>

## What is this?

Mini Khata replaces a paper account book for a small shop. It keeps customer names and 11-digit phone numbers, tracks udhaar and payments, calculates each customer's balance, and saves all records in the browser.

The app runs entirely in HTML, CSS, and JavaScript. It does not require login, a server, or a database.

## Features

- Add customers with a name, phone number, and udhaar limit
- Add udhaar and receive payments using a customer's phone number
- Enforce whole-rupee limits and valid transaction dates
- View current balances and complete transaction history
- Edit a customer's name and limit
- Keep customer cards and history after refreshing the browser
- Use localStorage for browser-only persistence

## Quick Start

No installation or build step is required.

```bash
git clone https://github.com/akbarfarooq/project-1-mini-khata.git
cd project-1-mini-khata
```

Open `index.html` directly in a browser, or start a local static server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Run the Tests

Open `tests.html` in a browser to run the built-in T1–T8 test suite.

The test suite covers customer validation, udhaar and payment rules, balances, date handling, and data loading.

## Project Structure

```text
project-1-mini-khata/
├── .git/
├── favicon.svg
├── index.html
├── logic.js
├── plan.md
├── spec.md
├── styles.css
├── tasks.md
├── test-tool.js
├── tests.html
├── tests.js
├── tokens.css
└── ui.js
```

## Documentation

| Resource | Description |
|----------|-------------|
| [spec.md](spec.md) | Product goals, features, business rules, and edge cases |
| [plan.md](plan.md) | Implementation structure and data shape |
| [tasks.md](tasks.md) | Completed and remaining implementation tasks |
| [client-brief.md](client-brief.md) | Original shop-owner requirements |

## Data Storage

The app stores all records under the `miniKhataData` localStorage key. Data remains in the current browser and is not sent to an external service.

## Contributing

Contributions are welcome. Before changing behavior, read [spec.md](spec.md), [plan.md](plan.md), and [tasks.md](tasks.md).

Keep business rules in `logic.js`, browser interactions and localStorage handling in `ui.js`, and do not modify T1–T8 in `tests.js`.

<a href="https://github.com/akbarfarooq/project-1-mini-khata/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=akbarfarooq/project-1-mini-khata" alt="Project contributors">
</a>

---

<div align="center">

[![Star History Chart](https://api.star-history.com/svg?repos=akbarfarooq/project-1-mini-khata&type=Date)](https://star-history.com/#akbarfarooq/project-1-mini-khata&Date)

</div>
