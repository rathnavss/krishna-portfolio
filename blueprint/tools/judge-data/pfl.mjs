export default {
  key: 'pfl', label: 'Personal Financial Literacy',
  money: ['$25', '$50', '$100', '$250', '$500', '$1,000'],
  periods: ['two weeks', '30 days', 'three months', 'one year'],
  reasons: ['it protects the person from a sudden expense', 'it keeps the plan simple enough to keep every month', 'it avoids high fees and interest charges', 'it builds a habit that saves money over time', 'it matches the person\'s real income and bills', 'it reduces stress and gives more choices later', 'it stops small costs from adding up quietly', 'it moves the person closer to a clear goal'],
  contexts: [
    { rp: 'rp19', biz: 'a 19-year-old college student', role: 'the student', aud: 'their parents', metric: 'monthly balance paid in full and credit score', channel: 'the card app and a simple budget sheet' },
    { rp: 'rp20', biz: 'the part-time worker and student', role: 'the student', aud: 'their household', metric: 'months of expenses saved', channel: 'the savings account and automatic transfers' },
    { rp: 'rp33', biz: 'the 17-year-old with a first paycheck', role: 'the student', aud: 'their family', metric: 'take-home pay and amount saved each paycheck', channel: 'the pay stub and the banking app' },
    { biz: 'a first-year college student', role: 'the student', aud: 'their roommate', metric: 'monthly spending versus budget', channel: 'the banking app and a weekly spending log' },
    { biz: 'a recent high school graduate', role: 'the graduate', aud: 'their family', metric: 'emergency fund balance and debt payments', channel: 'the budgeting app and a short written plan' },
    { biz: 'a 16-year-old saving for a car', role: 'the student', aud: 'their parents', metric: 'amount saved each month', channel: 'a savings account and a goal chart' },
    { biz: 'a young worker with a first apartment', role: 'the worker', aud: 'their partner', metric: 'rent-to-income ratio and savings rate', channel: 'the lease folder and a monthly budget' },
    { biz: 'a student choosing a first credit card', role: 'the student', aud: 'their parents', metric: 'interest paid and on-time payment rate', channel: 'the card comparison sheet and automatic payment' }
  ],
  topics: {
    'Earning Income': { goal: 'understand gross pay, taxes and take-home pay', lv: ['a walk through the first pay stub', 'a simple tax withholding check', 'a short list of skills that raise pay', 'a comparison of two job offers after taxes'] },
    'Investing': { goal: 'grow savings safely over time', lv: ['a low-cost index fund with automatic deposits', 'a simple check of fees and risk', 'a short lesson on compound growth', 'a small mock portfolio to practice with'] },
    'Managing Credit': { goal: 'use credit without paying unnecessary interest', lv: ['a credit card paid in full by the due date', 'a short comparison of APR and fees', 'a simple rule to keep credit use under 30 percent', 'a monthly credit report check'] },
    'Saving': { goal: 'build savings that stick', lv: ['an automatic transfer the day after payday', 'a $500 starter emergency fund', 'a separate savings account for one goal', 'a simple 50/30/20 budget plan'] },
    'Managing Risk': { goal: 'protect themselves from big financial shocks', lv: ['a small emergency fund', 'a check of insurance needs', 'a simple plan for a lost job or car repair', 'a clear rule for sharing personal information'] },
    'Spending': { goal: 'spend on purpose instead of by habit', lv: ['a weekly spending log', 'a simple needs-and-wants list', 'a 24-hour rule before big purchases', 'a cash envelope plan for fun money'] }
  }
};
