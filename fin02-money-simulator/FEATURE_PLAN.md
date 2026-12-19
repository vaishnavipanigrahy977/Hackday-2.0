# FIN02 Feature Plan

## Scope and guardrails

Keep the prototype as plain HTML, CSS, and vanilla JavaScript in this folder.
All names, balances, events, rates, and outcomes are synthetic and stay in the
browser. Do not collect credentials, PINs, account details, or personal
financial information. Use general educational wording rather than
personalized financial recommendations.

## Implementation order

1. **Choose-your-own story paths — implemented.** The library has 20
   fictional characters with 82 story moments. Keep path selection and restart
   working as the other features are added.
2. **Savings-goal tracker — implemented.** A clearly fictional target shows progress
   as the story's savings jar changes.
3. **Money-flow visual — implemented.** Track synthetic income, spending, savings transfers,
   interest, borrowing, repayments, and fees, then visualize the totals.
4. **Replay and compare — implemented.** Retain the previous ending for a story in memory and
   compare it with the next replay of that same story.
5. **Assumption controls — implemented.** Let presenters adjust the demo inflation, interest,
   and default values, explain when changes apply, and restore the examples.
6. **Surprise-event cards — implemented.** Offer optional fictional refunds, canceled shifts,
   and repairs, with each balance change explained.
7. **Mini quizzes — implemented.** Ask short questions about the selected choice and give an
   immediate explanation.
8. **Plain-language glossary — implemented.** Define the model's key terms in accessible,
   expandable help.
9. **Fictional story builder — implemented.** Assemble a sample story from preset characters,
   situations, and amounts; do not add free-text personal-data fields.
10. **Presentation recap — implemented.** Provide a copyable, simulation-labeled summary of
    the character, choices, assumptions, and ending balances.

## Verification

After implementation, exercise every existing story path and each new
interaction in a local browser. Check that transfers, spending, loans, fees,
replays, adjustable assumptions, and reset behavior remain internally
consistent, and that the UI still labels the experience as a simulation.
