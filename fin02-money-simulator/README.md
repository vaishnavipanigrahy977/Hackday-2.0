# FIN02 Money-Choice Simulator

An interactive, beginner-friendly prototype built with plain HTML, CSS, and
vanilla JavaScript. All characters, events, balances, rates, and results are
fictional. The simulator is for demonstrations and learning only, not financial
advice.

## Run locally

Open `index.html` directly in a modern browser. No packages, build step,
server, sign-in, or internet connection are required.

## What is included

- 20 fictional character paths with 82 story moments and three choices per
  moment.
- In-memory pocket cash, savings-jar, and demo-loan balances with choice
  explanations and story progress.
- A pretend savings goal and a money-flow chart that distinguishes income,
  purchases, savings transfers, interest, borrowing, repayments, and fees.
- Replay comparisons, adjustable example assumptions, optional surprise
  events, and short knowledge checks.
- A plain-language glossary, a preset-only story builder, and a copyable
  end-of-story presentation recap.

## Example assumptions

The starting examples use a one-time 3% change to one fictional price in each
story, 1% interest added to the savings jar at the start of each story moment,
and a 20% fee on a demo loan that remains unpaid at the end. Presenter controls
can change these illustrative values; they do not represent real-world rates,
products, or forecasts.

## Code walkthrough

- `index.html` contains the simulator, interactive panels, and persistent
  simulation-only notices.
- `styles.css` provides the responsive layout and presentation styling.
- `script.js` defines story content and in-memory demo behavior, including
  balances, assumptions, quiz feedback, replay comparisons, and restart.

The prototype does not request or store credentials, PINs, account details, or
personal financial information. Saving tips and glossary content are general
learning examples, not recommendations tailored to a person's circumstances.
