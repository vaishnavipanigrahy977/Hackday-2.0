// This local prototype uses only made-up stories and in-memory sample balances.
// The comments call out the presentation logic and the deliberately simple math.
(() => {
  "use strict";

  // These are illustrative mechanics, not terms from a real financial product.
  const ASSUMPTIONS = {
    inflationRate: 0.03,
    monthlyInterestRate: 0.01,
    defaultFeeRate: 0.2,
  };
  const DEMO_SAVINGS_GOAL = 100;
  const FLOW_CATEGORIES = [
    { id: "income", label: "Fictional income" },
    { id: "spending", label: "Story purchases" },
    { id: "savings", label: "Transfers to savings" },
    { id: "interest", label: "Example interest" },
    { id: "borrowing", label: "Demo borrowing" },
    { id: "repayment", label: "Demo repayments" },
    { id: "fees", label: "Example default fees" },
  ];

  // Story content is data, separate from the shared balance engine below.
  // Each path can have its own character, starting values, price example, and
  // number of moments while reusing the same safe, explainable choice actions.
  const FEATURED_STORY_ARCS = [
    {
      id: "jo",
      name: "Jo",
      role: "Weekend worker",
      description: "A creative purchase, a transit pass, and an unexpected repair.",
      initialCash: 120,
      initialSavings: 40,
      basePrice: 12,
      priceLabel: "transit pass",
      scenes: [
        {
          title: "A little extra in Jo's pocket",
          milestone: "Pocket money",
          copy: "Jo has a pretend weekend shift and receives $30. There's also a small art kit Jo has been thinking about.",
          event: "Story event: +$30 pocket money",
          income: 30,
          choices: [
            {
              type: "transfer",
              amount: 20,
              title: "Move $20 into the savings jar",
              description: "Cash becomes savings in this example; nothing is spent.",
            },
            {
              type: "cash-purchase",
              amount: 18,
              item: "art kit",
              title: "Buy the art kit for $18",
              description: "The kit is a fictional one-time purchase from pocket cash.",
            },
            {
              type: "hold",
              title: "Keep the money as pocket cash",
              description: "No purchase or transfer happens in this choice.",
              outcome: "Jo keeps the pretend money as cash. No balance changes in this example.",
            },
          ],
        },
        {
          title: "The transit pass costs a little more",
          milestone: "Transit pass",
          copy: "A story month has passed. Jo's transit pass was $12 in the example, and its displayed price now includes the one-time price increase.",
          event: "Story event: one-time 3% price increase",
          applyInflation: true,
          choices: [
            {
              type: "price-purchase",
              title: "Buy the pass for the displayed price",
              description: "The price includes the demo's one-time 3% increase.",
            },
            {
              type: "hold",
              title: "Skip the pass this month",
              description: "Jo does not buy this fictional pass in this story moment.",
              outcome: "Jo skipped the fictional pass. Pocket cash stayed put in this example.",
            },
            {
              type: "transfer",
              amount: 10,
              title: "Move $10 into the savings jar",
              description: "This transfers pretend money from cash into savings.",
            },
          ],
        },
        {
          title: "An unexpected repair",
          milestone: "Repair",
          copy: "Jo's fictional bicycle needs a $28 repair. The story offers a few different ways to handle this pretend expense.",
          event: "Story event: $28 repair bill",
          choices: [
            {
              type: "cash-purchase",
              amount: 28,
              item: "repair",
              title: "Pay $28 from pocket cash",
              description: "The repair is paid immediately from Jo's fictional cash.",
            },
            {
              type: "savings-purchase",
              amount: 28,
              item: "repair",
              title: "Pay $28 from the savings jar",
              description: "The repair is paid by reducing the jar balance.",
            },
            {
              type: "borrow",
              amount: 28,
              item: "repair",
              title: "Use a $28 demo loan",
              description: "The repair is covered, and $28 is added to the fictional loan balance.",
            },
          ],
        },
        {
          title: "A goal gets a name",
          milestone: "A goal",
          copy: "Jo is thinking about a pretend goal for later. The story makes it possible to move money into the jar, buy a small item, or compare prices first.",
          event: "Story moment: a made-up goal and two price tags",
          choices: [
            {
              type: "transfer",
              amount: 15,
              title: "Set aside $15 for the pretend goal",
              description: "Jo labels this small transfer in the story; no real account is involved.",
            },
            {
              type: "cash-purchase",
              amount: 14,
              item: "postcard set",
              title: "Buy a postcard set for $14",
              description: "A fictional purchase from pocket cash.",
            },
            {
              type: "compare",
              title: "Compare the two prices first",
              description: "Jo waits in this moment; no purchase or transfer is made.",
              outcome: "Jo compared the two pretend price tags and waited. No balance changed in this example.",
            },
          ],
        },
        {
          title: "A community afternoon",
          milestone: "Afternoon",
          copy: "Jo earns $12 for helping at a fictional neighborhood event. There's a paid activity and a free one in the story.",
          event: "Story event: +$12 pocket money",
          income: 12,
          choices: [
            {
              type: "cash-purchase",
              amount: 10,
              item: "activity entry",
              title: "Spend $10 on the activity",
              description: "The pretend entry cost comes from pocket cash.",
            },
            {
              type: "hold",
              title: "Choose the free activity",
              description: "Jo joins the free part of the fictional event; balances stay the same.",
              outcome: "Jo chose the free fictional activity, so no balance changed.",
            },
            {
              type: "transfer",
              amount: 8,
              title: "Move $8 into the savings jar",
              description: "A small transfer from pocket cash to the jar.",
            },
          ],
        },
        {
          title: "A new shift, then a choice",
          milestone: "New shift",
          copy: "Jo receives another $40 from a pretend shift. If Jo used the demo loan, this is a chance to see what a repayment changes.",
          event: "Story event: +$40 pocket money",
          income: 40,
          choices: [
            {
              type: "repay",
              amount: 28,
              title: "Put up to $28 toward the demo loan",
              description: "Any payment is limited to the remaining demo loan balance.",
            },
            {
              type: "transfer",
              amount: 20,
              title: "Move $20 into the savings jar",
              description: "Cash becomes savings in this example; no loan payment is made.",
            },
            {
              type: "hold",
              title: "Keep the money as pocket cash",
              description: "No extra purchase, transfer, or loan payment happens.",
              outcome: "Jo kept the pretend money as pocket cash; no balance changed in this choice.",
            },
          ],
        },
      ],
    },
    {
      id: "mina",
      name: "Mina",
      role: "Student with a bookshop shift",
      description: "A notebook, a bus card, and a charger that needs replacing.",
      initialCash: 85,
      initialSavings: 25,
      basePrice: 14,
      priceLabel: "bus card",
      scenes: [
        {
          title: "Mina's first bookshop shift",
          milestone: "First shift",
          copy: "Mina earns a fictional $40 from a weekend shift. A notebook for class is on the shopping list.",
          event: "Story event: +$40 bookshop pay",
          income: 40,
          choices: [
            {
              type: "transfer",
              amount: 12,
              title: "Move $12 into the savings jar",
              description: "A pretend transfer from pocket cash to savings.",
            },
            {
              type: "cash-purchase",
              amount: 11,
              item: "notebook",
              title: "Buy a notebook for $11",
              description: "A fictional class supply purchase from pocket cash.",
            },
            {
              type: "hold",
              title: "Keep the pay as pocket cash",
              description: "No purchase or transfer happens in this story choice.",
              outcome: "Mina kept the pretend pay as cash. No balance changed in this example.",
            },
          ],
        },
        {
          title: "The bus card price changes",
          milestone: "Bus card",
          copy: "A story month passes. Mina's bus card has a new example price after the demo's one-time increase.",
          event: "Story event: one-time 3% price increase",
          applyInflation: true,
          choices: [
            {
              type: "price-purchase",
              title: "Buy the card at its displayed price",
              description: "The displayed price includes the one-time 3% demo increase.",
            },
            {
              type: "hold",
              title: "Wait before buying it",
              description: "Mina waits in this story moment; no purchase is recorded.",
              outcome: "Mina waited before buying the fictional bus card. No balance changed.",
            },
            {
              type: "transfer",
              amount: 8,
              title: "Move $8 into the savings jar",
              description: "Cash becomes savings in this example.",
            },
          ],
        },
        {
          title: "A charger stops working",
          milestone: "Charger",
          copy: "Mina's fictional laptop charger needs replacing for $24. The demo shows cash, savings, and borrowing as separate paths.",
          event: "Story event: $24 replacement cost",
          choices: [
            {
              type: "cash-purchase",
              amount: 24,
              item: "charger",
              title: "Pay $24 from pocket cash",
              description: "The fictional replacement comes from cash.",
            },
            {
              type: "savings-purchase",
              amount: 24,
              item: "charger",
              title: "Pay $24 from the savings jar",
              description: "The fictional replacement comes from savings.",
            },
            {
              type: "borrow",
              amount: 24,
              item: "charger",
              title: "Use a $24 demo loan",
              description: "The cost is covered and added to the fictional loan balance.",
            },
          ],
        },
        {
          title: "Mina makes a weekend plan",
          milestone: "Weekend",
          copy: "Mina receives another fictional $25 shift payment. The story recap will show how the earlier choices affected the balances.",
          event: "Story event: +$25 bookshop pay",
          income: 25,
          choices: [
            {
              type: "repay",
              amount: 24,
              title: "Put up to $24 toward the demo loan",
              description: "Any payment is limited to the remaining demo loan balance.",
            },
            {
              type: "transfer",
              amount: 10,
              title: "Move $10 into the savings jar",
              description: "A fictional transfer from cash to savings.",
            },
            {
              type: "hold",
              title: "Keep the payment as cash",
              description: "No transfer or loan payment happens.",
              outcome: "Mina kept the pretend pay as cash. No balance changed in this choice.",
            },
          ],
        },
      ],
    },
    {
      id: "eli",
      name: "Eli",
      role: "Community garden apprentice",
      description: "Garden supplies, a workshop price, and a bicycle repair.",
      initialCash: 70,
      initialSavings: 50,
      basePrice: 18,
      priceLabel: "garden workshop",
      scenes: [
        {
          title: "Eli helps at the garden",
          milestone: "Garden day",
          copy: "Eli receives a fictional $20 thank-you payment for helping at a community garden. New gloves are on the list.",
          event: "Story event: +$20 garden-day pay",
          income: 20,
          choices: [
            {
              type: "transfer",
              amount: 10,
              title: "Move $10 into the savings jar",
              description: "A pretend transfer from pocket cash to savings.",
            },
            {
              type: "cash-purchase",
              amount: 14,
              item: "garden gloves",
              title: "Buy garden gloves for $14",
              description: "A fictional supplies purchase from pocket cash.",
            },
            {
              type: "hold",
              title: "Keep the pay as pocket cash",
              description: "No purchase or transfer happens in this choice.",
              outcome: "Eli kept the pretend pay as cash. No balance changed in this example.",
            },
          ],
        },
        {
          title: "A workshop has a new price",
          milestone: "Workshop",
          copy: "The garden workshop has an example price that changes once in this story. Eli can also choose a free open session.",
          event: "Story event: one-time 3% price increase",
          applyInflation: true,
          choices: [
            {
              type: "price-purchase",
              title: "Join the workshop at its displayed price",
              description: "The displayed price includes the one-time 3% demo increase.",
            },
            {
              type: "hold",
              title: "Choose the free open session",
              description: "Eli joins the free fictional session; no purchase is made.",
              outcome: "Eli chose the free open session, so no balance changed.",
            },
            {
              type: "transfer",
              amount: 8,
              title: "Move $8 into the savings jar",
              description: "A fictional transfer from cash to savings.",
            },
          ],
        },
        {
          title: "A bicycle brake needs fixing",
          milestone: "Bike repair",
          copy: "Eli's fictional bicycle needs a $32 brake repair. The demo separates paying now from adding a pretend loan balance.",
          event: "Story event: $32 repair cost",
          choices: [
            {
              type: "cash-purchase",
              amount: 32,
              item: "bike repair",
              title: "Pay $32 from pocket cash",
              description: "The fictional repair is paid from cash.",
            },
            {
              type: "savings-purchase",
              amount: 32,
              item: "bike repair",
              title: "Pay $32 from the savings jar",
              description: "The fictional repair is paid from savings.",
            },
            {
              type: "borrow",
              amount: 32,
              item: "bike repair",
              title: "Use a $32 demo loan",
              description: "The repair is covered and added to the fictional loan balance.",
            },
          ],
        },
        {
          title: "A plant sale weekend",
          milestone: "Plant sale",
          copy: "Eli receives another fictional $30 from a community plant sale. The ending explains the choices and example loan fee, if any.",
          event: "Story event: +$30 plant-sale pay",
          income: 30,
          choices: [
            {
              type: "repay",
              amount: 32,
              title: "Put up to $32 toward the demo loan",
              description: "Any payment is limited to the remaining demo loan balance.",
            },
            {
              type: "transfer",
              amount: 12,
              title: "Move $12 into the savings jar",
              description: "A fictional transfer from cash to savings.",
            },
            {
              type: "hold",
              title: "Keep the payment as pocket cash",
              description: "No transfer or loan payment happens.",
              outcome: "Eli kept the pretend payment as cash. No balance changed in this choice.",
            },
          ],
        },
      ],
    },
  ];

  // The 17 additional paths give the prototype distinct people and situations
  // without duplicating the shared four-moment learning structure.
  const ADDITIONAL_STORY_PROFILES = [
    { id: "zara", name: "Zara", role: "Community cook", description: "Market ingredients, a meal kit, and a cooler repair.", initialCash: 105, initialSavings: 48, basePrice: 16, priceLabel: "market ingredient box", incomeSource: "a weekend cooking class", firstIncome: 32, purchaseItem: "spice jars", purchaseCost: 14, expenseLabel: "cooler repair", expenseCost: 26, finalIncome: 30, savingAmount: 12, freeAlternative: "share a neighborhood potluck" },
    { id: "theo", name: "Theo", role: "Young musician", description: "Practice strings, a rehearsal room, and a music stand fix.", initialCash: 98, initialSavings: 52, basePrice: 15, priceLabel: "rehearsal room pass", incomeSource: "helping tune instruments", firstIncome: 28, purchaseItem: "a spare string set", purchaseCost: 17, expenseLabel: "music stand repair", expenseCost: 24, finalIncome: 32, savingAmount: 10, freeAlternative: "join an open community practice" },
    { id: "asha", name: "Asha", role: "Pet-care helper", description: "Pet supplies, a local shuttle card, and a gate latch repair.", initialCash: 112, initialSavings: 44, basePrice: 11, priceLabel: "local shuttle card", incomeSource: "a pet-sitting afternoon", firstIncome: 36, purchaseItem: "a pet-care kit", purchaseCost: 19, expenseLabel: "gate latch repair", expenseCost: 28, finalIncome: 34, savingAmount: 14, freeAlternative: "walk to the free pet meetup" },
    { id: "noah", name: "Noah", role: "First-job worker", description: "Bike lights, a bus card, and a phone screen repair.", initialCash: 118, initialSavings: 40, basePrice: 13, priceLabel: "monthly bus card", incomeSource: "a first weekend shift", firstIncome: 42, purchaseItem: "bike lights", purchaseCost: 16, expenseLabel: "phone screen repair", expenseCost: 35, finalIncome: 38, savingAmount: 15, freeAlternative: "choose a free walking route" },
    { id: "lina", name: "Lina", role: "Library volunteer", description: "Seed packets, print credits, and a bicycle lock replacement.", initialCash: 88, initialSavings: 56, basePrice: 10, priceLabel: "print-credit bundle", incomeSource: "helping at a book sale", firstIncome: 27, purchaseItem: "seed packets", purchaseCost: 9, expenseLabel: "bike lock replacement", expenseCost: 22, finalIncome: 26, savingAmount: 9, freeAlternative: "borrow a book from the library" },
    { id: "amir", name: "Amir", role: "Student athlete", description: "Training gear, a swim pass, and a shoe replacement.", initialCash: 100, initialSavings: 58, basePrice: 14, priceLabel: "swim pass", incomeSource: "helping at a sports day", firstIncome: 34, purchaseItem: "a water bottle", purchaseCost: 13, expenseLabel: "shoe replacement", expenseCost: 31, finalIncome: 35, savingAmount: 13, freeAlternative: "join the free park training group" },
    { id: "mei", name: "Mei", role: "Community tutor", description: "Tutor cards, a ferry ride, and a tablet-case replacement.", initialCash: 96, initialSavings: 47, basePrice: 12, priceLabel: "ferry ticket", incomeSource: "a weekend tutoring session", firstIncome: 31, purchaseItem: "flash cards", purchaseCost: 8, expenseLabel: "tablet case replacement", expenseCost: 21, finalIncome: 29, savingAmount: 11, freeAlternative: "meet at the free library study room" },
    { id: "ravi", name: "Ravi", role: "Garden-market helper", description: "Soil supplies, a market shuttle, and a stall-cover repair.", initialCash: 107, initialSavings: 61, basePrice: 17, priceLabel: "market shuttle pass", incomeSource: "helping at a plant stall", firstIncome: 39, purchaseItem: "a small soil kit", purchaseCost: 18, expenseLabel: "stall-cover repair", expenseCost: 34, finalIncome: 37, savingAmount: 16, freeAlternative: "share a ride with another helper" },
    { id: "sofia", name: "Sofia", role: "Student designer", description: "Sketchpads, a design workshop, and a laptop charger.", initialCash: 102, initialSavings: 49, basePrice: 19, priceLabel: "design workshop seat", incomeSource: "a small poster project", firstIncome: 37, purchaseItem: "a sketchpad", purchaseCost: 12, expenseLabel: "laptop charger replacement", expenseCost: 27, finalIncome: 33, savingAmount: 14, freeAlternative: "visit a free design exhibit" },
    { id: "caleb", name: "Caleb", role: "Bakery assistant", description: "Lunch supplies, a bus pass, and a pair of work shoes.", initialCash: 116, initialSavings: 46, basePrice: 12, priceLabel: "weekly bus pass", incomeSource: "a bakery shift", firstIncome: 41, purchaseItem: "a lunch container", purchaseCost: 10, expenseLabel: "work-shoe replacement", expenseCost: 36, finalIncome: 39, savingAmount: 15, freeAlternative: "bring lunch from home in the story" },
    { id: "nia", name: "Nia", role: "Museum guide", description: "Guide supplies, a museum pass, and a bicycle tire replacement.", initialCash: 91, initialSavings: 59, basePrice: 18, priceLabel: "museum pass", incomeSource: "a guided museum tour", firstIncome: 29, purchaseItem: "a pocket notebook", purchaseCost: 7, expenseLabel: "bike tire replacement", expenseCost: 25, finalIncome: 28, savingAmount: 10, freeAlternative: "visit the free museum garden" },
    { id: "owen", name: "Owen", role: "Art apprentice", description: "Paint supplies, a studio day pass, and an easel fix.", initialCash: 109, initialSavings: 53, basePrice: 16, priceLabel: "studio day pass", incomeSource: "helping at an art fair", firstIncome: 35, purchaseItem: "a paint set", purchaseCost: 20, expenseLabel: "easel repair", expenseCost: 30, finalIncome: 34, savingAmount: 14, freeAlternative: "sketch at the free park session" },
    { id: "priya", name: "Priya", role: "Community baker", description: "Baking tools, a market bus card, and a mixer repair.", initialCash: 114, initialSavings: 57, basePrice: 13, priceLabel: "market bus card", incomeSource: "a community bake sale", firstIncome: 38, purchaseItem: "a mixing bowl", purchaseCost: 15, expenseLabel: "mixer repair", expenseCost: 32, finalIncome: 36, savingAmount: 15, freeAlternative: "share a kitchen at the community center" },
    { id: "mateo", name: "Mateo", role: "Library courier", description: "Safety gear, a ferry pass, and a bicycle chain repair.", initialCash: 104, initialSavings: 51, basePrice: 12, priceLabel: "ferry pass", incomeSource: "a library delivery shift", firstIncome: 33, purchaseItem: "a reflective vest", purchaseCost: 16, expenseLabel: "bike chain repair", expenseCost: 23, finalIncome: 31, savingAmount: 12, freeAlternative: "use the free walking delivery route" },
    { id: "hana", name: "Hana", role: "Garden-club organizer", description: "Seed trays, a garden tour, and a watering-can repair.", initialCash: 94, initialSavings: 63, basePrice: 17, priceLabel: "garden tour ticket", incomeSource: "organizing a seed swap", firstIncome: 30, purchaseItem: "seed trays", purchaseCost: 11, expenseLabel: "watering-can repair", expenseCost: 20, finalIncome: 29, savingAmount: 11, freeAlternative: "join the free garden open day" },
    { id: "darius", name: "Darius", role: "Music volunteer", description: "Audio cables, a concert ticket, and a microphone repair.", initialCash: 99, initialSavings: 54, basePrice: 14, priceLabel: "community concert ticket", incomeSource: "helping at a music event", firstIncome: 32, purchaseItem: "a metronome", purchaseCost: 18, expenseLabel: "microphone cable replacement", expenseCost: 22, finalIncome: 31, savingAmount: 12, freeAlternative: "attend the free outdoor rehearsal" },
    { id: "ivy", name: "Ivy", role: "Student filmmaker", description: "A memory card, a screening pass, and a tripod repair.", initialCash: 111, initialSavings: 50, basePrice: 15, priceLabel: "student screening pass", incomeSource: "filming a school event", firstIncome: 40, purchaseItem: "a memory card", purchaseCost: 19, expenseLabel: "tripod repair", expenseCost: 33, finalIncome: 37, savingAmount: 16, freeAlternative: "watch an open student film screening" },
  ];

  // Generate four choice moments from each profile. The unique names, work,
  // goals, purchases, price items, and surprise expenses make each path its
  // own story while keeping the mechanics consistent for easy explanation.
  function createStoryArc(profile) {
    return {
      ...profile,
      scenes: [
        {
          title: `${profile.name}'s ${profile.role.toLowerCase()} payday`,
          milestone: "Payday",
          copy: `${profile.name} receives a fictional ${money(profile.firstIncome)} from ${profile.incomeSource}. The story also includes ${profile.purchaseItem}.`,
          event: `Story event: +${money(profile.firstIncome)} fictional income`,
          income: profile.firstIncome,
          choices: [
            {
              type: "transfer",
              amount: profile.savingAmount,
              title: `Move ${money(profile.savingAmount)} into the savings jar`,
              description: "A pretend transfer from pocket cash to savings.",
            },
            {
              type: "cash-purchase",
              amount: profile.purchaseCost,
              item: profile.purchaseItem,
              title: `Buy ${profile.purchaseItem} for ${money(profile.purchaseCost)}`,
              description: "A fictional purchase from pocket cash.",
            },
            {
              type: "hold",
              title: "Keep the pay as pocket cash",
              description: "No purchase or transfer happens in this choice.",
              outcome: `${profile.name} kept the pretend pay as cash. No balance changed in this example.`,
            },
          ],
        },
        {
          title: `A price change in ${profile.name}'s plans`,
          milestone: "Price change",
          copy: `A story month passes. The ${profile.priceLabel} was ${money(profile.basePrice)} in the example; its displayed price now includes the one-time increase.`,
          event: "Story event: one-time 3% price increase",
          applyInflation: true,
          choices: [
            {
              type: "price-purchase",
              title: `Buy the ${profile.priceLabel} at its displayed price`,
              description: "The price includes the demo's one-time 3% increase.",
            },
            {
              type: "hold",
              title: profile.freeAlternative.charAt(0).toUpperCase() + profile.freeAlternative.slice(1),
              description: "Choose the free fictional alternative; no purchase is recorded.",
              outcome: `${profile.name} chose to ${profile.freeAlternative}. No balance changed in this example.`,
            },
            {
              type: "transfer",
              amount: 8,
              title: "Move $8 into the savings jar",
              description: "A fictional transfer from cash to savings.",
            },
          ],
        },
        {
          title: `${profile.name} faces an unexpected ${profile.expenseLabel}`,
          milestone: "Surprise",
          copy: `A fictional surprise ${profile.expenseLabel} costs ${money(profile.expenseCost)}. The demo separates paying from cash, using savings, and borrowing.`,
          event: `Story event: ${money(profile.expenseCost)} surprise expense`,
          choices: [
            {
              type: "cash-purchase",
              amount: profile.expenseCost,
              item: profile.expenseLabel,
              title: `Pay ${money(profile.expenseCost)} from pocket cash`,
              description: "The fictional expense is paid from cash.",
            },
            {
              type: "savings-purchase",
              amount: profile.expenseCost,
              item: profile.expenseLabel,
              title: `Pay ${money(profile.expenseCost)} from the savings jar`,
              description: "The fictional expense is paid from savings.",
            },
            {
              type: "borrow",
              amount: profile.expenseCost,
              item: profile.expenseLabel,
              title: `Use a ${money(profile.expenseCost)} demo loan`,
              description: "The cost is covered and added to the fictional loan balance.",
            },
          ],
        },
        {
          title: `${profile.name} gets another payment`,
          milestone: "Next payment",
          copy: `${profile.name} receives a fictional ${money(profile.finalIncome)} from ${profile.incomeSource}. The story ends with a chance to see how repayment changes the balances.`,
          event: `Story event: +${money(profile.finalIncome)} fictional income`,
          income: profile.finalIncome,
          choices: [
            {
              type: "repay",
              amount: profile.expenseCost,
              title: `Put up to ${money(profile.expenseCost)} toward the demo loan`,
              description: "Any payment is limited to the remaining demo loan balance.",
            },
            {
              type: "transfer",
              amount: profile.savingAmount,
              title: `Move ${money(profile.savingAmount)} into the savings jar`,
              description: "A fictional transfer from cash to savings.",
            },
            {
              type: "hold",
              title: "Keep the payment as pocket cash",
              description: "No transfer or loan payment happens.",
              outcome: `${profile.name} kept the pretend payment as cash. No balance changed in this choice.`,
            },
          ],
        },
      ],
    };
  }

  const STORY_ARCS = [
    ...FEATURED_STORY_ARCS,
    ...ADDITIONAL_STORY_PROFILES.map(createStoryArc),
  ];

  // The chosen path and all balances are kept only in this page's memory.
  const state = {
    cash: 0,
    savings: 0,
    debt: 0,
    interestEarned: 0,
    defaultFee: 0,
    storyPrice: 0,
    inflationApplied: false,
    currentStory: 0,
    selectedChoice: null,
    storyResults: [],
    flowTotals: {
      income: 0,
      spending: 0,
      savings: 0,
      interest: 0,
      borrowing: 0,
      repayment: 0,
      fees: 0,
    },
    flowEvents: [],
    comparison: null,
    surpriseUsed: false,
    quizAnswer: null,
    customSetup: null,
    finished: false,
  };
  let activeArc = STORY_ARCS[0];
  const completedRuns = new Map();

  const elements = {
    cash: document.querySelector("#cash-balance"),
    savings: document.querySelector("#savings-balance"),
    debt: document.querySelector("#debt-balance"),
    goalValue: document.querySelector("#goal-value"),
    goalTrack: document.querySelector("#goal-track"),
    goalFill: document.querySelector("#goal-fill"),
    storyPanel: document.querySelector("#story-panel"),
    progressLabel: document.querySelector("#progress-label"),
    progressPercent: document.querySelector("#progress-percent"),
    progressTrack: document.querySelector("#progress-track"),
    progressFill: document.querySelector("#progress-fill"),
    storyMilestones: document.querySelector("#story-milestones"),
    storyArcList: document.querySelector("#story-arc-list"),
    storyLibraryNote: document.querySelector("#story-library-note"),
    flowChart: document.querySelector("#flow-chart"),
    flowHistoryList: document.querySelector("#flow-history-list"),
    inflationControl: document.querySelector("#inflation-control"),
    inflationValue: document.querySelector("#inflation-value"),
    interestControl: document.querySelector("#interest-control"),
    interestValue: document.querySelector("#interest-value"),
    feeControl: document.querySelector("#fee-control"),
    feeValue: document.querySelector("#fee-value"),
    resetAssumptions: document.querySelector("#reset-assumptions"),
    surpriseButton: document.querySelector("#surprise-button"),
    surpriseCard: document.querySelector("#surprise-card"),
    builderCharacter: document.querySelector("#builder-character"),
    builderCash: document.querySelector("#builder-cash"),
    builderSavings: document.querySelector("#builder-savings"),
    builderRun: document.querySelector("#builder-run"),
    inflationSummary: document.querySelector("#inflation-summary"),
    interestSummary: document.querySelector("#interest-summary"),
    feeSummary: document.querySelector("#fee-summary"),
    restartButton: document.querySelector("#restart-button"),
  };

  // Currency is formatting only; the model performs arithmetic on numbers.
  function money(amount) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  }

  const roundToCents = (amount) => Math.round((amount + Number.EPSILON) * 100) / 100;

  // Keep the visual and event history based on actual synthetic balance events.
  function recordFlow(category, amount, description) {
    if (amount <= 0) {
      return;
    }

    state.flowTotals[category] = roundToCents(state.flowTotals[category] + amount);
    state.flowEvents.push(`${description}: ${money(amount)}`);
  }

  // Add a small, rounded example amount to the current jar balance at each
  // story moment. It is intentionally a simple simulation, not a rate quote.
  function applyMonthlyInterest() {
    const earned = roundToCents(state.savings * ASSUMPTIONS.monthlyInterestRate);
    state.savings = roundToCents(state.savings + earned);
    state.interestEarned = roundToCents(state.interestEarned + earned);
    recordFlow("interest", earned, "Example interest added");
  }

  // Moment entry is where the recurring example interest, fictional income,
  // and a story's one-time displayed price change are applied.
  function applyStoryEntry(scene) {
    applyMonthlyInterest();

    if (scene.income) {
      state.cash = roundToCents(state.cash + scene.income);
      recordFlow("income", scene.income, `${activeArc.name}'s fictional income`);
    }

    if (scene.applyInflation && !state.inflationApplied) {
      state.storyPrice = roundToCents(activeArc.basePrice * (1 + ASSUMPTIONS.inflationRate));
      state.inflationApplied = true;
    }
  }

  function updateBalances() {
    elements.cash.textContent = money(state.cash);
    elements.savings.textContent = money(state.savings);
    elements.debt.textContent = money(state.debt);
    const goalProgress = Math.min(state.savings, DEMO_SAVINGS_GOAL);
    const goalPercent = Math.round((goalProgress / DEMO_SAVINGS_GOAL) * 100);
    elements.goalValue.textContent =
      `${money(goalProgress)} of ${money(DEMO_SAVINGS_GOAL)}`;
    elements.goalFill.style.width = `${goalPercent}%`;
    elements.goalTrack.setAttribute("aria-valuenow", String(goalProgress));
  }

  // Compare each category with the largest one so bars are easy to scan.
  // Transfers stay distinct from purchases because they do not reduce total
  // assets in this simple model.
  function renderMoneyFlow() {
    const largestFlow = Math.max(1, ...FLOW_CATEGORIES.map((item) => state.flowTotals[item.id]));
    elements.flowChart.innerHTML = FLOW_CATEGORIES.map((item) => {
      const amount = state.flowTotals[item.id];
      const width = amount === 0 ? 0 : Math.max(2, (amount / largestFlow) * 100);
      return `
        <div class="flow-row">
          <span class="flow-row-label">${item.label}</span>
          <strong class="flow-row-value">${money(amount)}</strong>
          <div class="flow-track">
            <div class="flow-fill flow-fill-${item.id}" style="width: ${width}%"></div>
          </div>
        </div>
      `;
    }).join("");

    const latestEvents = state.flowEvents.slice(-8).reverse();
    elements.flowHistoryList.innerHTML = latestEvents.length
      ? latestEvents.map((event) => `<li>${event}</li>`).join("")
      : "<li>No story events yet.</li>";
  }

  // The progress bar and milestone map share the active character's story
  // length, so each shorter or longer path stays in sync.
  function updateProgress() {
    const total = activeArc.scenes.length;
    const completed = state.finished ? total : state.currentStory;
    const activeStory = state.finished ? total - 1 : state.currentStory;
    const percent = Math.round((completed / total) * 100);

    elements.progressLabel.textContent = state.finished
      ? `${activeArc.name}'s story complete`
      : `Story ${state.currentStory + 1} of ${total}`;
    elements.progressPercent.textContent = `${percent}% complete`;
    elements.progressFill.style.width = `${percent}%`;
    elements.progressTrack.setAttribute("aria-valuemax", String(total));
    elements.progressTrack.setAttribute("aria-valuenow", String(completed));

    elements.storyMilestones.innerHTML = activeArc.scenes.map((scene, index) => {
      const isComplete = state.finished || index < state.currentStory;
      const isCurrent = index === activeStory;
      const classes = [
        "story-milestone",
        isComplete ? "is-complete" : "",
        isCurrent ? "is-current" : "",
      ].filter(Boolean).join(" ");
      const currentAttribute = isCurrent ? ' aria-current="step"' : "";
      return `
        <li class="${classes}"${currentAttribute}>
          <span class="milestone-dot">${isComplete ? "✓" : index + 1}</span>
          <span class="milestone-label">${scene.milestone}</span>
        </li>
      `;
    }).join("");
  }

  // Character cards make the different situations discoverable and let the
  // learner switch paths at any time; choosing a new one starts it fresh.
  function renderStoryLibrary() {
    const momentCount = STORY_ARCS.reduce((total, arc) => total + arc.scenes.length, 0);
    elements.storyLibraryNote.textContent =
      `${STORY_ARCS.length} fictional characters · ${momentCount} story moments`;
    elements.storyArcList.innerHTML = STORY_ARCS.map((arc, index) => {
      const selected = arc.id === activeArc.id;
      return `
        <button
          class="story-arc-card${selected ? " is-selected" : ""}"
          type="button"
          data-arc-index="${index}"
          aria-pressed="${selected}"
        >
          <span class="arc-avatar" aria-hidden="true">${arc.name.charAt(0)}</span>
          <span class="arc-card-copy">
            <span class="arc-name">${arc.name}</span>
            <span class="arc-role">${arc.role}</span>
            <span class="arc-description">${arc.description}</span>
          </span>
          <span class="arc-count">${arc.scenes.length} moments</span>
        </button>
      `;
    }).join("");

    elements.storyArcList.querySelectorAll("[data-arc-index]").forEach((button) => {
      button.addEventListener("click", () => {
        const arc = STORY_ARCS[Number(button.dataset.arcIndex)];
        if (!arc) {
          throw new Error(`Unknown story path ${button.dataset.arcIndex}`);
        }
        activeArc = arc;
        state.customSetup = null;
        restartStory();
      });
    });
  }

  function updateDisplay() {
    updateBalances();
    updateProgress();
    renderMoneyFlow();
    renderStoryLibrary();
    elements.restartButton.textContent = `Restart ${activeArc.name}'s story`;
  }

  // One scene is shown at a time. Once a choice is made, the explanation is
  // shown beside it and the learner can continue at their own pace.
  function renderStory() {
    if (state.finished) {
      renderSummary();
      return;
    }

    const scene = activeArc.scenes[state.currentStory];
    const priceNote = scene.applyInflation
      ? `<span class="event-note">Updated ${activeArc.priceLabel} price: ${money(state.storyPrice)}</span>`
      : "";
    const choices = scene.choices
      .map((choice, index) => `
        <button
          class="choice-card${state.selectedChoice === index ? " selected" : ""}"
          type="button"
          data-choice-index="${index}"
          ${state.selectedChoice !== null ? "disabled" : ""}
        >
          <span class="choice-copy">
            <span class="choice-title">${choice.title}</span>
            <span class="choice-description">${choice.description}</span>
          </span>
          <span class="choice-arrow" aria-hidden="true">→</span>
        </button>
      `)
      .join("");
    const result = state.storyResults[state.currentStory];
    const quiz = state.selectedChoice !== null
      ? renderMiniQuiz(scene.choices[state.selectedChoice])
      : "";

    elements.storyPanel.innerHTML = `
      <div class="story-scene-head">
        <span class="story-mark" aria-hidden="true">${String(state.currentStory + 1).padStart(2, "0")}</span>
        <p class="story-kicker">${activeArc.name}'s story · moment ${state.currentStory + 1} of ${activeArc.scenes.length}</p>
      </div>
      <h2 class="story-title">${scene.title}</h2>
      ${priceNote}
      <p class="story-copy">${scene.copy}</p>
      <div class="event-note">${scene.event}</div>
      <div class="choice-list" aria-label="Choose what happens next">${choices}</div>
      ${result ? `
        <div class="outcome-box" role="status">
          <h3>What changed in this example</h3>
          <p>${result}</p>
        </div>
        ${quiz}
        <div class="continue-row">
          <button class="button button-primary" id="continue-button" type="button">
            ${state.currentStory === activeArc.scenes.length - 1 ? "See story summary" : "Continue story"}
          </button>
        </div>
      ` : ""}
    `;

    elements.storyPanel.querySelectorAll("[data-choice-index]").forEach((button) => {
      button.addEventListener("click", () => chooseStory(Number(button.dataset.choiceIndex)));
    });

    const continueButton = elements.storyPanel.querySelector("#continue-button");
    if (continueButton) {
      continueButton.addEventListener("click", continueStory);
    }

    elements.storyPanel.querySelectorAll("[data-quiz-index]").forEach((button) => {
      button.addEventListener("click", () => {
        state.quizAnswer = Number(button.dataset.quizIndex);
        updateDisplay();
        renderStory();
      });
    });
  }

  // Each action type changes a clear part of the fictional balance sheet.
  // A transfer moves money between two balances; it does not create money.
  function applyChoice(choice) {
    const amount = choice.amount || 0;
    const person = activeArc.name;

    switch (choice.type) {
      case "transfer":
        state.cash = roundToCents(state.cash - amount);
        state.savings = roundToCents(state.savings + amount);
        recordFlow("savings", amount, "Transferred to the savings jar");
        return `${person} moved ${money(amount)} from pocket cash to the savings jar. The transfer changed where the money sits, not the total.`;
      case "cash-purchase":
        state.cash = roundToCents(state.cash - amount);
        recordFlow("spending", amount, `Pocket-cash purchase · ${choice.item}`);
        return `${person} used ${money(amount)} of pocket cash for the fictional ${choice.item}.`;
      case "savings-purchase":
        state.savings = roundToCents(state.savings - amount);
        recordFlow("spending", amount, `Savings-jar purchase · ${choice.item}`);
        return `${person} used ${money(amount)} from the savings jar for the fictional ${choice.item}.`;
      case "price-purchase":
        state.cash = roundToCents(state.cash - state.storyPrice);
        recordFlow("spending", state.storyPrice, `Price-adjusted purchase · ${activeArc.priceLabel}`);
        return `${person} paid ${money(state.storyPrice)} for the fictional ${activeArc.priceLabel}, including the example price change.`;
      case "borrow":
        state.debt = roundToCents(state.debt + amount);
        recordFlow("borrowing", amount, "Demo loan added");
        return `The demo loan covered the fictional ${choice.item}. The loan balance increased by ${money(amount)}; the example default fee applies only if it remains unpaid at the end.`;
      case "repay": {
        const payment = roundToCents(Math.min(amount, state.debt, state.cash));
        state.cash = roundToCents(state.cash - payment);
        state.debt = roundToCents(state.debt - payment);
        recordFlow("repayment", payment, "Demo loan repaid");
        return payment > 0
          ? `${person} used ${money(payment)} of pocket cash to reduce the demo loan by the same amount.`
          : `${person} had no demo loan balance to repay, so this choice changed no balances.`;
      }
      case "compare":
      case "hold":
        return choice.outcome || `This choice did not change any balance in ${person}'s simple story model.`;
      default:
        throw new Error(`Unknown story choice type: ${choice.type}`);
    }
  }

  // A mini quiz checks the learner's understanding of the chosen action.
  // It uses preset explanations and never evaluates or stores personal answers.
  function renderMiniQuiz(choice) {
    const quizzes = {
      transfer: {
        question: "What changed in this transfer?",
        options: ["Total fictional money", "Where the fictional money sits", "A new real account"],
        answer: 1,
        explanation: "A transfer moves money between balances; it does not create or destroy money in this demo.",
      },
      "cash-purchase": {
        question: "Which fictional balance paid for this purchase?",
        options: ["Pocket cash", "Demo loan", "No balance"],
        answer: 0,
        explanation: "A pocket-cash purchase reduces the cash balance by the fictional purchase amount.",
      },
      "savings-purchase": {
        question: "Which balance funded this example purchase?",
        options: ["The savings jar", "Fictional income", "A new debt fee"],
        answer: 0,
        explanation: "Using the savings jar reduces that jar balance while also showing the purchase as spending.",
      },
      "price-purchase": {
        question: "What was reflected in this display price?",
        options: ["No example change", "The story's one-time inflation increase", "A real market forecast"],
        answer: 1,
        explanation: "The displayed price used the story's fictional one-time percentage increase.",
      },
      borrow: {
        question: "What happened when the demo loan was used?",
        options: ["Cash was printed", "A fictional loan balance was created", "The savings jar gained interest"],
        answer: 1,
        explanation: "A borrowing choice adds a fictional amount to the demo loan balance.",
      },
      repay: {
        question: "What did a loan repayment reduce?",
        options: ["The fictional loan balance", "Every story total", "The example interest rate"],
        answer: 0,
        explanation: "Repayment uses available fictional cash to reduce the remaining demo loan.",
      },
      hold: {
        question: "What is true about a hold or free alternative?",
        options: ["It always creates debt", "It can change no balance in this model", "It always adds income"],
        answer: 1,
        explanation: "A hold or free alternative can leave the fictional balances unchanged.",
      },
      compare: {
        question: "What did comparing the price tags do?",
        options: ["Charged a fee", "Changed every balance", "Let the story continue with no balance change"],
        answer: 2,
        explanation: "Comparing first is modeled as a pause without a purchase or transfer.",
      },
    };
    const quiz = quizzes[choice.type] || quizzes.hold;
    const answered = state.quizAnswer !== null;
    const buttons = quiz.options.map((option, index) => `
      <button
        type="button"
        class="quiz-option${answered && index === quiz.answer ? " is-correct" : ""}${answered && state.quizAnswer === index && index !== quiz.answer ? " is-wrong" : ""}"
        data-quiz-index="${index}"
        ${answered ? "disabled" : ""}
      >${option}</button>
    `).join("");
    return `
      <section class="quiz-panel" aria-labelledby="quiz-title">
        <p class="story-kicker">Quick learning check</p>
        <h3 id="quiz-title">${quiz.question}</h3>
        <div class="quiz-options">${buttons}</div>
        ${answered ? `
          <p class="quiz-feedback" role="status">
            ${state.quizAnswer === quiz.answer ? "Correct. " : "Not this time. "}
            ${quiz.explanation}
          </p>
        ` : ""}
      </section>
    `;
  }

  function chooseStory(choiceIndex) {
    if (state.selectedChoice !== null || state.finished) {
      return;
    }

    const scene = activeArc.scenes[state.currentStory];
    const choice = scene.choices[choiceIndex];
    if (!choice) {
      throw new Error(`Unknown choice ${choiceIndex} for ${activeArc.name}'s story`);
    }

    state.selectedChoice = choiceIndex;
    state.quizAnswer = null;
    state.storyResults[state.currentStory] = applyChoice(choice);
    updateDisplay();
    renderStory();
  }

  // Advancing is the only way to enter the next moment and apply its income
  // and interest. The end-only fee models a simple unpaid-loan example.
  function continueStory() {
    if (state.selectedChoice === null) {
      return;
    }

    if (state.currentStory === activeArc.scenes.length - 1) {
      if (state.debt > 0) {
        state.defaultFee = roundToCents(state.debt * ASSUMPTIONS.defaultFeeRate);
        state.debt = roundToCents(state.debt + state.defaultFee);
        recordFlow("fees", state.defaultFee, "Example default fee added");
      }
      const currentRun = createRunSnapshot();
      const previousRun = completedRuns.get(activeArc.id) || null;
      state.comparison = previousRun ? { previous: previousRun, current: currentRun } : null;
      completedRuns.set(activeArc.id, currentRun);
      state.finished = true;
    } else {
      state.currentStory += 1;
      state.selectedChoice = null;
      applyStoryEntry(activeArc.scenes[state.currentStory]);
    }

    updateDisplay();
    renderStory();
  }

  // Keep the last completed run for each story only in memory. This gives
  // replay comparison without saving or exporting anything automatically.
  function createRunSnapshot() {
    return {
      cash: state.cash,
      savings: state.savings,
      debt: state.debt,
      net: roundToCents(state.cash + state.savings - state.debt),
      choices: state.storyResults.slice(),
      assumptions: { ...ASSUMPTIONS },
    };
  }

  function signedMoney(amount) {
    return amount > 0 ? `+${money(amount)}` : money(amount);
  }

  // The ending is an explanation, not a score: it reports the arithmetic and
  // choice recap so learners can see what drove the fictional balances.
  function renderSummary() {
    const netExampleAmount = roundToCents(state.cash + state.savings - state.debt);
    const resultLines = state.storyResults
      .map((result, index) => `<li><strong>Moment ${index + 1}:</strong> ${result}</li>`)
      .join("");
    const feeExplanation = state.defaultFee > 0
      ? `There was ${money(state.debt - state.defaultFee)} of demo loan still unpaid, so the example 20% fee added ${money(state.defaultFee)} to the loan.`
      : "No demo loan remained unpaid at the end, so the example default fee was $0.";
    const comparisonPanel = state.comparison
      ? `
        <section class="compare-panel" aria-labelledby="compare-title">
          <h3 id="compare-title">Replay comparison · same story path</h3>
          <p>These are two fictional outcomes, shown without ranking either one.</p>
          <div class="compare-runs">
            <article class="compare-run">
              <h4>Previous run</h4>
              <span>Cash ${money(state.comparison.previous.cash)}</span>
              <span>Savings ${money(state.comparison.previous.savings)}</span>
              <span>Demo loan ${money(state.comparison.previous.debt)}</span>
            </article>
            <article class="compare-run compare-run-current">
              <h4>This run</h4>
              <span>Cash ${money(state.comparison.current.cash)}</span>
              <span>Savings ${money(state.comparison.current.savings)}</span>
              <span>Demo loan ${money(state.comparison.current.debt)}</span>
            </article>
          </div>
          <p class="compare-delta">
            Difference: cash ${signedMoney(state.comparison.current.cash - state.comparison.previous.cash)},
            savings ${signedMoney(state.comparison.current.savings - state.comparison.previous.savings)},
            demo loan ${signedMoney(state.comparison.current.debt - state.comparison.previous.debt)}.
          </p>
        </section>
      `
      : `
        <p class="compare-first-run">
          Replay this same character path with different choices to compare another fictional ending.
        </p>
      `;

    elements.storyPanel.innerHTML = `
      <p class="story-kicker">${activeArc.name}'s story · complete</p>
      <h2 class="story-title">The numbers tell one version of ${activeArc.name}'s story.</h2>
      <p class="story-copy">
        This is a recap of fictional choices and simple assumptions, not a score or a recommendation.
      </p>
      <div class="summary-grid" aria-label="Ending balances">
        <div class="summary-stat"><span>Pocket cash</span><strong>${money(state.cash)}</strong></div>
        <div class="summary-stat"><span>Savings jar</span><strong>${money(state.savings)}</strong></div>
        <div class="summary-stat"><span>Demo loan</span><strong>${money(state.debt)}</strong></div>
      </div>
      <div class="outcome-box">
        <h3>How the example math worked</h3>
        <p>
          The simple total (cash + savings − demo loan) is ${money(netExampleAmount)}.
          The jar earned ${money(state.interestEarned)} in example interest across ${activeArc.scenes.length} story moments.
          ${feeExplanation}
        </p>
      </div>
      ${comparisonPanel}
      <h3 class="story-kicker recap-heading">Choice-by-choice recap</h3>
      <ul class="assumption-list">${resultLines}</ul>
      <div class="continue-row">
        <button class="button button-quiet" id="copy-recap-button" type="button">Copy presentation recap</button>
        <button class="button button-primary" id="summary-restart-button" type="button">Replay ${activeArc.name}'s story</button>
      </div>
    `;

    const copyButton = elements.storyPanel.querySelector("#copy-recap-button");
    copyButton.addEventListener("click", async () => {
      const recap = [
        "SIMULATION / DEMO ONLY",
        `${activeArc.name}'s fictional story recap`,
        `Pocket cash: ${money(state.cash)}`,
        `Savings jar: ${money(state.savings)}`,
        `Demo loan: ${money(state.debt)}`,
        `Example inflation: ${Math.round(ASSUMPTIONS.inflationRate * 100)}%`,
        `Example jar interest: ${Math.round(ASSUMPTIONS.monthlyInterestRate * 100)}%`,
        `Example unpaid-loan fee: ${Math.round(ASSUMPTIONS.defaultFeeRate * 100)}%`,
        ...state.storyResults.map((result, index) => `Moment ${index + 1}: ${result}`),
        "Not financial advice; all people and amounts are fictional.",
      ].join("\n");
      try {
        await navigator.clipboard.writeText(recap);
        copyButton.textContent = "Recap copied";
      } catch {
        copyButton.textContent = "Copy unavailable";
      }
    });
    elements.storyPanel.querySelector("#summary-restart-button").addEventListener("click", restartStory);
  }

  // Reset the active path to its own fictional starting balances, then apply
  // the first moment once. No choice or balance is saved outside this page.
  function restartStory() {
    Object.assign(state, {
      cash: state.customSetup ? state.customSetup.cash : activeArc.initialCash,
      savings: state.customSetup ? state.customSetup.savings : activeArc.initialSavings,
      debt: 0,
      interestEarned: 0,
      defaultFee: 0,
      storyPrice: activeArc.basePrice,
      inflationApplied: false,
      currentStory: 0,
      selectedChoice: null,
      storyResults: [],
      flowTotals: {
        income: 0,
        spending: 0,
        savings: 0,
        interest: 0,
        borrowing: 0,
        repayment: 0,
        fees: 0,
      },
      flowEvents: [],
      comparison: null,
      surpriseUsed: false,
      quizAnswer: null,
      finished: false,
    });

    applyStoryEntry(activeArc.scenes[0]);
    updateDisplay();
    renderStory();
  }

  function updateAssumptionLabels() {
    const inflationPercent = Math.round(ASSUMPTIONS.inflationRate * 100);
    const interestPercent = Math.round(ASSUMPTIONS.monthlyInterestRate * 100);
    const feePercent = Math.round(ASSUMPTIONS.defaultFeeRate * 100);
    elements.inflationControl.value = String(inflationPercent);
    elements.interestControl.value = String(interestPercent);
    elements.feeControl.value = String(feePercent);
    elements.inflationValue.textContent = `${inflationPercent}%`;
    elements.interestValue.textContent = `${interestPercent}%`;
    elements.feeValue.textContent = `${feePercent}%`;
    elements.inflationSummary.textContent = `one ${inflationPercent}% increase`;
    elements.interestSummary.textContent = `${interestPercent}% added`;
    elements.feeSummary.textContent = `${feePercent}% example fee`;
  }

  [elements.inflationControl, elements.interestControl, elements.feeControl].forEach((control) => {
    control.addEventListener("input", () => {
      ASSUMPTIONS.inflationRate = Number(elements.inflationControl.value) / 100;
      ASSUMPTIONS.monthlyInterestRate = Number(elements.interestControl.value) / 100;
      ASSUMPTIONS.defaultFeeRate = Number(elements.feeControl.value) / 100;
      updateAssumptionLabels();
    });
  });

  elements.resetAssumptions.addEventListener("click", () => {
    ASSUMPTIONS.inflationRate = 0.03;
    ASSUMPTIONS.monthlyInterestRate = 0.01;
    ASSUMPTIONS.defaultFeeRate = 0.2;
    updateAssumptionLabels();
  });

  // Optional surprise cards add a single visible fictional event and keep a
  // readable record in the existing money-flow panel.
  elements.surpriseButton.addEventListener("click", () => {
    if (state.finished) {
      elements.surpriseCard.textContent =
        "The story is complete. Restart it to draw another surprise event.";
      return;
    }
    if (state.surpriseUsed) {
      elements.surpriseCard.textContent =
        "A surprise has already been used in this run. Restart to draw a new card.";
      return;
    }

    const cards = [
      () => {
        state.cash = roundToCents(state.cash + 18);
        recordFlow("income", 18, "Fictional surprise refund");
        return "Refund card: a $18 fictional refund arrived. Pocket cash increased by $18.";
      },
      () => {
        const actualRepair = Math.min(12, state.cash);
        state.cash = roundToCents(state.cash - actualRepair);
        recordFlow("spending", actualRepair, "Unexpected fictional repair");
        return actualRepair > 0
          ? `Repair card: an unexpected ${money(actualRepair)} fictional repair was paid from pocket cash.`
          : "Repair card: the fictional repair could not be paid because pocket cash was $0.";
      },
      () => {
        const lostIncome = 15;
        const actualLoss = Math.min(lostIncome, state.cash);
        state.cash = roundToCents(state.cash - actualLoss);
        recordFlow("spending", actualLoss, "Canceled fictional shift");
        return `Canceled-shift card: a fictional shift payment fell through. The story models a ${money(actualLoss)} cash reduction.`;
      },
    ];
    const cardIndex = state.currentStory % cards.length;
    elements.surpriseCard.textContent = cards[cardIndex]();
    state.surpriseUsed = true;
    updateDisplay();
  });

  // Populate the builder from the same fictional character library. It uses
  // only sample starting numbers and never adds a personal-data field.
  elements.builderCharacter.innerHTML = STORY_ARCS.map((arc, index) =>
    `<option value="${index}">${arc.name} — ${arc.role}</option>`
  ).join("");
  elements.builderRun.addEventListener("click", () => {
    const index = Number(elements.builderCharacter.value);
    const selectedArc = STORY_ARCS[index];
    if (!selectedArc) {
      throw new Error(`Unknown builder character ${index}`);
    }

    const cash = Math.max(0, Math.min(500, Number(elements.builderCash.value) || 0));
    const savings = Math.max(0, Math.min(500, Number(elements.builderSavings.value) || 0));
    activeArc = selectedArc;
    state.customSetup = { cash: roundToCents(cash), savings: roundToCents(savings) };
    restartStory();
  });

  elements.restartButton.addEventListener("click", restartStory);
  updateAssumptionLabels();
  renderStoryLibrary();
  restartStory();
})();
