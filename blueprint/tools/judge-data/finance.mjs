export default {
  key: 'finance', label: 'Finance',
  money: ['$250', '$500', '$1,000', '$2,500', '$5,000', '12 percent of the budget'],
  periods: ['two weeks', '30 days', 'the first quarter', 'the first 60 days'],
  reasons: ['it protects cash flow before a bigger problem grows', 'it keeps the business inside its legal and tax duties', 'it gives the owner a clear number to follow each week', 'it lowers the risk of a sudden cash shortage', 'it makes the next decision easier for everyone involved', 'it matches what the numbers show about the business', 'it is simple enough to keep doing every month', 'it keeps customers and lenders confident in the business'],
  contexts: [
    { rp: 'rp6', biz: 'the neighborhood bakery', role: 'the bakery owner', aud: 'suppliers and regular customers', metric: 'weekly cash on hand', channel: 'the invoice system and a weekly cash sheet' },
    { rp: 'rp7', biz: 'the student investment plan', role: 'the student', aud: 'the student and their parents', metric: 'monthly savings rate and fees paid', channel: 'the brokerage app and a simple budget sheet' },
    { rp: 'rp8', biz: 'the local credit union', role: 'the VP of marketing', aud: 'students and young workers', metric: 'new accounts and digital sign-ups', channel: 'campus events and social media' },
    { rp: 'rp25', biz: 'the community bank', role: 'the loan officer', aud: 'the young couple buying a home', metric: 'total monthly cost and years of interest', channel: 'the loan comparison sheet and a phone call' },
    { rp: 'rp26', biz: 'Iron Ridge Fitness', role: 'the gym owner', aud: 'the gym staff and bookkeeper', metric: 'monthly profit and late payments', channel: 'the bookkeeping app and a monthly review' },
    { biz: 'a family dental office', role: 'the office manager', aud: 'patients and insurance companies', metric: 'days in accounts receivable', channel: 'the billing system and reminder texts' },
    { biz: 'a local landscaper', role: 'the owner', aud: 'homeowners', metric: 'profit margin per job', channel: 'the job estimate and invoice sheet' },
    { biz: 'a downtown bookstore', role: 'the owner', aud: 'lenders and the local chamber', metric: 'inventory turnover and cash flow', channel: 'the sales report and a short loan packet' },
    { biz: 'a tech repair shop', role: 'the manager', aud: 'customers and the landlord', metric: 'monthly revenue and fixed costs', channel: 'the point-of-sale report and a one-page plan' }
  ],
  topics: {
    'Financial Analysis': { goal: 'turn the numbers into a clear decision', lv: ['a weekly income and expense review', 'a break-even calculation for the new service', 'a ratio comparison of this year and last year', 'a short cash flow forecast for 90 days'] },
    'Financial-Information Management': { goal: 'keep financial records clean and easy to audit', lv: ['a weekly bookkeeping check', 'a shared online folder with backups', 'a clear filing rule for receipts', 'a simple policy for who can approve spending'] },
    'Financial Institutions': { goal: 'choose the right banking or lending partner', lv: ['a side-by-side comparison of three lenders', 'a short meeting with a local credit union officer', 'a review of account fees and minimum balances', 'a simple loan application checklist'] },
    'Professional Development': { goal: 'keep your finance skills current', lv: ['a short weekly reading on one finance topic', 'a local accounting or finance class', 'a mentor review of your monthly reports', 'a practice set of real-world cases'] },
    'Risk Management': { goal: 'protect the business from financial shocks', lv: ['a cash reserve for one month of bills', 'a review of insurance limits', 'a simple emergency spending rule', 'a supplier backup plan'] },
    'Economics': { goal: 'respond to interest rate and cost changes', lv: ['a monthly review of rates and inflation', 'a pricing check if supplier costs rise', 'a short survey of customer spending habits', 'a simple plan for slower months'] },
    'Business Law': { goal: 'stay compliant with finance and tax rules', lv: ['a calendar of filing deadlines', 'a check of payroll and tax rules', 'a plain-language contract review', 'a clear record-retention policy'] },
    'Communications': { goal: 'explain money matters clearly', lv: ['a one-page monthly report for the owner', 'a plain-English script for payment questions', 'a simple chart for the team meeting', 'a short email update to lenders'] },
    'Customer Relations': { goal: 'keep clients confident about their money', lv: ['a same-day reply to billing questions', 'a clear written explanation of fees', 'a friendly reminder before payments are due', 'a quick review call after a big expense'] },
    'Emotional Intelligence': { goal: 'handle money stress with calm and care', lv: ['a calm script for difficult payment talks', 'a short pause before replying to an angry email', 'a private check-in with worried staff', 'a clear way to say no without blame'] },
    'Human Resources Management': { goal: 'keep payroll and workloads fair', lv: ['a clear overtime and scheduling policy', 'a monthly payroll check with a second person', 'a simple bonus plan tied to goals', 'a short training on expense reports'] },
    'Investing': { goal: 'help clients or the business grow money safely', lv: ['a diversified low-cost index fund', 'a simple target-date plan', 'a short check of fees and risk level', 'an automatic monthly contribution'] },
    'Information Management': { goal: 'keep financial data accurate and secure', lv: ['a secure shared folder with backups', 'a monthly data check against the bank statement', 'a clear access list for money apps', 'a simple report dashboard for the owner'] }
  }
};
