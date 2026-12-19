# Hackday-2.0

## FIN02 Money-Choice Simulator

A beginner-friendly, fictional money-choice demo built with plain HTML, CSS, and
vanilla JavaScript. It includes 20 distinct character stories and 82 synthetic
story moments with fake balances. Its general saving tips are
educational examples, not personalized financial advice, and the demo does not
ask for personal information.

### Run the demo

Open `fin02-money-simulator/index.html` in a browser. No installation, build
step, server, or account is required.

See [the simulator README](fin02-money-simulator/README.md) for its feature
overview, example assumptions, and code walkthrough.
The repository root `index.html` redirects static-site visitors to the demo.

### Code walkthrough

- `fin02-money-simulator/index.html` contains the page structure, persistent
  simulation-only notices, and the clearly labeled example assumptions.
- `fin02-money-simulator/styles.css` provides the responsive layout and
  presentation-friendly visual styling.
- `fin02-money-simulator/script.js` defines 20 fictional character paths,
  applies each selected choice to in-memory balances, explains the outcome,
  tracks progress, and resets the demo when restarted.
- `fin02-money-simulator/FEATURE_PLAN.md` lists the feature roadmap and the
  prototype's simulation-only privacy guardrails.

The prototype also includes a savings goal, money-flow chart and event history,
replay comparison, adjustable demo assumptions, one-use surprise cards, mini
learning checks, a glossary, a preset-only story builder, and copyable
presentation recaps.

The sample model uses a 3% one-time price increase, 1% interest at the start
of each story moment on the savings jar (rounded to cents), and a 20% fee on
any demo loan still unpaid at the end. These are illustrative mechanics, not
real-world rates or recommendations.