export default {
  key: 'core', label: 'Business Administration Core',
  money: ['$150', '$300', '$500', '$800', '$1,200', '10 percent of the budget'],
  periods: ['two weeks', '30 days', 'the first month', 'the first six weeks'],
  reasons: ['it costs little and can be tested on one shift', 'it uses people and tools the business already has', 'it fixes the problem before it reaches customers', 'it is easy to explain to the whole team', 'it can be measured right away', 'it keeps the team focused on one clear habit', 'it protects the business from a bigger cost later', 'it builds trust with the people who matter most'],
  contexts: [
    { rp: 'rp21', biz: 'the clothing store', role: 'the store manager', aud: 'new hires', metric: 'turnover after 90 days', channel: 'the shift schedule and team meetings' },
    { rp: 'rp22', biz: 'the pet supply store', role: 'the shop owner', aud: 'online followers', metric: 'response time and repeat orders', channel: 'social media and email' },
    { rp: 'rp34', biz: 'the farm supply store', role: 'the store manager', aud: 'the afternoon rush customers', metric: 'wait time at the counter', channel: 'signs and staff huddles' },
    { biz: 'the school store', role: 'the student manager', aud: 'student shoppers', metric: 'sales per lunch period', channel: 'morning announcements and posters' },
    { biz: 'a local bank branch', role: 'the branch manager', aud: 'first-time customers', metric: 'wait time and satisfaction scores', channel: 'the lobby and text alerts' },
    { biz: 'a downtown copy shop', role: 'the owner', aud: 'small business clients', metric: 'orders delivered on time', channel: 'email and counter signs' },
    { biz: 'the community pool', role: 'the facilities supervisor', aud: 'season-pass families', metric: 'weekly visits per member', channel: 'the front desk and parent emails' },
    { biz: 'a campus food pantry', role: 'the volunteer coordinator', aud: 'student volunteers', metric: 'shifts covered each week', channel: 'group chat and a sign-up sheet' },
    { biz: 'a family hardware store', role: 'the assistant manager', aud: 'weekend shoppers', metric: 'average sale per customer', channel: 'store flyers and aisle signs' },
    { biz: 'a small accounting office', role: 'the office manager', aud: 'new clients', metric: 'clients who return next year', channel: 'the website and phone follow-ups' }
  ],
  topics: {
    'Emotional Intelligence': { goal: 'keep the team calm under pressure', lv: ['a five-minute reset routine for staff', 'a short training on naming feelings', 'a check-in at the start of each shift', 'a buddy system for stressful shifts'] },
    'Financial Analysis': { goal: 'read the numbers before making a decision', lv: ['a one-page weekly sales and cost sheet', 'a break-even check on the new service', 'a comparison of this month and last month', 'a simple cash flow forecast'] },
    'Communications': { goal: 'make sure every message lands clearly', lv: ['a short daily huddle', 'a one-page guide for common questions', 'a shared message log', 'a plain-language FAQ for the team'] },
    'Economics': { goal: 'respond to changes in the local market', lv: ['a quick scan of competitor prices', 'a survey of what customers are buying', 'a review of supplier price changes', 'a short report on local demand'] },
    'Customer Relations': { goal: 'turn unhappy customers into repeat customers', lv: ['a same-day callback policy', 'a simple complaint log', 'a small goodwill offer for delays', 'a follow-up email after a visit'] },
    'Marketing': { goal: 'bring in more of the right customers', lv: ['a referral card for current customers', 'a weekly social media post plan', 'a community event booth', 'a student discount day'] },
    'Professional Development': { goal: 'help staff grow in their roles', lv: ['a personal goal sheet for each employee', 'a monthly skills workshop', 'a cross-training rotation', 'a mentor pairing with senior staff'] },
    'Business Law': { goal: 'keep the business on the right side of the rules', lv: ['a plain-language policy handbook', 'a quick legal check before new promotions', 'a clear social media policy', 'a records checklist for hiring'] },
    'Human Resources Management': { goal: 'hire and keep good people', lv: ['a structured interview scorecard', 'a 30-day onboarding plan', 'a monthly one-on-one with each employee', 'a clear path for promotions'] },
    'Operations': { goal: 'make daily work faster and smoother', lv: ['a checklist for opening and closing', 'a simple task board for the week', 'a redesign of the checkout line', 'a schedule that matches busy hours'] },
    'Risk Management': { goal: 'protect the business from surprises', lv: ['a simple emergency plan', 'a review of insurance coverage', 'a cash reserve of one month of costs', 'a backup plan for key suppliers'] },
    'Strategic Management': { goal: 'set a clear direction for the next year', lv: ['a one-page plan with three goals', 'a monthly review of progress', 'a short survey of customer needs', 'a study of one successful competitor'] },
    'Entrepreneurship': { goal: 'turn a new idea into a small pilot', lv: ['a one-week test with a small group', 'a simple budget for the test', 'a partner with a local group', 'a feedback sheet for early users'] },
    'Financial-Information Management': { goal: 'keep financial records accurate and safe', lv: ['a shared cloud folder with backup', 'a weekly bookkeeping check', 'a password and access policy', 'a clear receipt filing routine'] },
    'Information Management': { goal: 'use information better across the team', lv: ['a shared calendar and task list', 'a single customer database', 'a short weekly data review', 'a simple filing system anyone can use'] }
  }
};
