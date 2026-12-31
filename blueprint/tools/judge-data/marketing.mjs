export default {
  key: 'marketing', label: 'Marketing',
  money: ['$150', '$300', '$500', '$1,000', '$2,000', '15 percent of the budget'],
  periods: ['two weeks', '30 days', 'the first month', 'the first campaign cycle'],
  reasons: ['it reaches people who already know the business', 'it costs less than paid ads and is easy to test', 'it gives customers a clear reason to come back this week', 'it stands out from what the competitor offers', 'it turns one happy customer into several new ones', 'it is simple enough to run with the current staff', 'it matches what the target customer already cares about', 'it can be repeated every month without starting over'],
  contexts: [
    { rp: 'rp1', biz: 'Northstar Coffee', role: 'the shop owner', aud: 'the 8,000 loyalty members', metric: 'redemptions at the register', channel: 'email and in-store signs' },
    { rp: 'rp2', biz: 'the high school team store', role: 'the athletic director', aud: 'students and parents at games', metric: 'items sold per home game', channel: 'social media and the school app' },
    { rp: 'rp3', biz: 'the fitness studio chain', role: 'the regional manager', aud: 'lapsed members', metric: 'weekly class attendance', channel: 'text reminders and front desk signs' },
    { rp: 'rp4', biz: 'the charity 5K', role: 'the events director', aud: 'first-time runners', metric: 'registrations and funds raised', channel: 'local posters and social media' },
    { rp: 'rp5', biz: 'the three-location sandwich shop', role: 'the shop owner', aud: 'the lunch rush customers', metric: 'checkout time and error rate', channel: 'the demo and a printed proposal' },
    { rp: 'rp23', biz: 'Petal & Stem', role: 'the flower shop owner', aud: 'local gift buyers', metric: 'pre-orders and average order value', channel: 'email and Instagram' },
    { rp: 'rp24', biz: 'the Rosemount River Cats', role: 'the general manager', aud: 'families and youth teams', metric: 'weekday ticket sales and group bookings', channel: 'school flyers and social media' },
    { biz: 'a neighborhood pizza shop', role: 'the owner', aud: 'college students nearby', metric: 'orders on weeknights', channel: 'text offers and campus flyers' },
    { biz: 'a local skating rink', role: 'the marketing manager', aud: 'families with young children', metric: 'open-skate admissions', channel: 'the rink calendar and parent Facebook groups' },
    { biz: 'a handmade candle brand', role: 'the founder', aud: 'online gift shoppers', metric: 'online cart conversion rate', channel: 'TikTok and the email list' }
  ],
  topics: {
    'Marketing-Information Management': { goal: 'learn what customers actually want to buy', lv: ['a short five-question exit survey', 'a review of last month\'s sales by product', 'a quick poll on social media', 'two small focus groups with regular customers'] },
    'Product/Service Management': { goal: 'improve the product people already buy', lv: ['a limited-time new flavor or bundle', 'a simple packaging refresh', 'a customer feedback board in the store', 'a quality check before items leave the counter'] },
    'Promotion': { goal: 'get more of the right people to walk in', lv: ['a double-points week for current members', 'a short video series made by staff', 'a community event booth', 'a partnership with a nearby business'] },
    'Selling': { goal: 'help customers say yes without pushing too hard', lv: ['a short list of likely add-on items', 'a simple three-sentence pitch for staff', 'a try-before-you-buy offer', 'a follow-up text for people who asked questions'] },
    'Channel Management': { goal: 'sell through the places customers already use', lv: ['a simple online order form', 'a weekly pickup table at a partner spot', 'a direct-to-customer email menu', 'a small stall at a local market'] },
    'Pricing': { goal: 'set prices that protect the margin', lv: ['a small trial price on two popular items', 'a value bundle with a lower unit price', 'a price check against three local competitors', 'a modest increase for premium options'] },
    'Customer Relations': { goal: 'keep regulars coming back and talking about us', lv: ['a handwritten thank-you note for regulars', 'a simple loyalty punch card', 'a birthday offer with no strings', 'a fast fix for any complaint within a day'] },
    'Communications': { goal: 'keep the brand voice clear and friendly', lv: ['a one-page guide to how we talk to customers', 'a weekly social media calendar', 'a short template for answering complaints', 'a staff huddle on the one message of the week'] },
    'Emotional Intelligence': { goal: 'handle stressed customers with care', lv: ['a short script for angry customers', 'a two-minute pause before replying online', 'a buddy system for tough shifts', 'a weekly team check-in on mood'] },
    'Economics': { goal: 'stay ahead of what the local market is doing', lv: ['a monthly look at competitor prices', 'a short survey of what customers cut back on', 'a review of supplier costs and seasonality', 'a report on local events that bring people downtown'] },
    'Financial Analysis': { goal: 'make sure the campaign pays for itself', lv: ['a simple break-even sheet for each offer', 'a weekly cost per booking report', 'a comparison of revenue and spend', 'a small cash reserve for the next campaign'] },
    'Human Resources Management': { goal: 'get staff excited to run the promotion', lv: ['a five-minute training on the new offer', 'a simple incentive for top sales', 'a clear task list for each shift', 'a quick hiring checklist for event helpers'] },
    'Business Law': { goal: 'keep promotions honest and legal', lv: ['a plain-language set of contest rules', 'a check on advertising claims before posting', 'a signed photo release for customer images', 'a clear price and refund policy on signs'] },
    'Information Management': { goal: 'keep customer and sales data useful', lv: ['a single customer list with clear permissions', 'a weekly sales dashboard anyone can read', 'a secure folder for campaign files', 'a simple way to track where each lead came from'] },
    'Operations': { goal: 'keep service fast during busy hours', lv: ['a clear role for each staff member on peak days', 'a prep checklist before the rush', 'a simple order line for online pickup', 'a short cleanup routine at closing'] }
  }
};
