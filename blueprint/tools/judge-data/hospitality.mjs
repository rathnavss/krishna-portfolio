export default {
  key: 'hospitality', label: 'Hospitality and Tourism',
  money: ['$200', '$450', '$900', '$1,500', '$3,000', '10 percent of the budget'],
  periods: ['two weeks', '30 days', 'the first season', 'the next 60 days'],
  reasons: ['guests remember how the staff made them feel', 'it fills quiet hours without cutting quality', 'it turns one visit into a repeat booking', 'it costs less than a big ad and fits the property', 'it keeps the team calm when the place is busy', 'it protects the guest experience during a problem', 'it matches what visitors are already looking for', 'it is simple to train and repeat every shift'],
  contexts: [
    { rp: 'rp9', biz: 'the lakeside hotel', role: 'the general manager', aud: 'weekend leisure guests', metric: 'occupancy and average nightly rate', channel: 'the hotel website and local partners' },
    { rp: 'rp10', biz: 'the family restaurant', role: 'the owner', aud: 'regular dinner guests', metric: 'food cost percentage and profit per plate', channel: 'the menu and daily specials' },
    { rp: 'rp11', biz: 'the regional tourism bureau', role: 'the executive director', aud: 'families planning winter trips', metric: 'overnight stays and event attendance', channel: 'the visitor website and local media' },
    { rp: 'rp12', biz: 'the conference hotel', role: 'the meetings manager', aud: 'the regional bank planning team', metric: 'rooms booked and meeting space sold', channel: 'the site visit and a written proposal' },
    { rp: 'rp27', biz: 'the Millstone Inn', role: 'the inn owner', aud: 'repeat guests and local visitors', metric: 'direct bookings and repeat stays', channel: 'the inn website and email list' },
    { rp: 'rp28', biz: "Smokin' Birch", role: 'the food truck owner', aud: 'lunchtime office workers', metric: 'average wait time and sales per stop', channel: 'the truck window and social media' },
    { biz: 'a downtown coffee and bakery cafe', role: 'the cafe manager', aud: 'morning commuters', metric: 'customers served per hour', channel: 'the pickup counter and a mobile order line' },
    { biz: 'a small city museum', role: 'the visitor services manager', aud: 'school groups and families', metric: 'tour attendance and gift shop sales', channel: 'the front desk and school newsletters' },
    { biz: 'a beachside bike rental shop', role: 'the shop owner', aud: 'tourists staying nearby', metric: 'rentals per day and damage costs', channel: 'partner hotels and a sidewalk sign' },
    { biz: 'a summer sports camp', role: 'the camp director', aud: 'parents of young athletes', metric: 'returning campers and weekly reviews', channel: 'the camp website and parent emails' }
  ],
  topics: {
    'Information Management': { goal: 'keep guest information accurate and useful', lv: ['a single reservation and guest notes system', 'a short daily shift handoff log', 'a secure folder for group contracts', 'a simple guest feedback tracker'] },
    'Operations': { goal: 'keep service smooth during busy hours', lv: ['a clear opening and closing checklist', 'a staff station plan for peak hours', 'a simple table or room turnover routine', 'a backup plan for a late delivery'] },
    'Selling': { goal: 'help guests choose the right option for them', lv: ['a short list of popular add-ons', 'a clear three-sentence welcome pitch', 'a simple upgrade offer at check-in', 'a follow-up email for group planners'] },
    'Product/Service Management': { goal: 'improve the experience guests pay for', lv: ['a limited seasonal menu or package', 'a guest feedback board in the lobby', 'a quality check before rooms or plates go out', 'a small welcome touch for first-time guests'] },
    'Promotion': { goal: 'fill quiet days with the right guests', lv: ['a midweek package with a local partner', 'a short video tour of the property', 'a community event on a slow night', 'an email offer for past guests'] },
    'Customer Relations': { goal: 'turn one stay or meal into a habit', lv: ['a same-day reply to every online review', 'a small make-it-right rule for staff', 'a handwritten note for repeat guests', 'a simple loyalty perk with no app needed'] },
    'Marketing-Information Management': { goal: 'understand who is booking and why', lv: ['a short exit survey at checkout', 'a review of booking sources each month', 'a quick question at reservation', 'a comparison of guest reviews by topic'] },
    'Financial Analysis': { goal: 'protect the margin without hurting the guest experience', lv: ['a weekly cost per room or per plate sheet', 'a break-even check on the new package', 'a waste log for the kitchen or housekeeping', 'a simple labor cost review by shift'] },
    'Human Resources Management': { goal: 'keep a friendly, reliable team on every shift', lv: ['a 30-day onboarding plan for new staff', 'a short daily huddle before service', 'a simple recognition program for great service', 'a cross-training plan for busy seasons'] },
    'Geography': { goal: 'use the location and its routes to attract visitors', lv: ['a simple map of nearby attractions', 'a partnership with a local tour operator', 'a transit and parking guide for guests', 'a seasonal guide to local events'] },
    'Risk Management': { goal: 'keep guests and staff safe and ready', lv: ['a clear emergency plan for each area', 'a daily safety checklist', 'a review of insurance and waivers', 'a simple weather backup plan for events'] },
    'Economics': { goal: 'adjust to seasonal demand and local costs', lv: ['a monthly look at occupancy or foot traffic', 'a seasonal pricing calendar', 'a review of supplier price changes', 'a short survey of local event dates'] },
    'Business Law': { goal: 'keep the property fair and compliant', lv: ['a plain-language refund and cancellation policy', 'a check of food safety rules', 'a clear privacy rule for guest records', 'proper signage for health and safety notices'] },
    'Communications': { goal: 'make every guest message clear and warm', lv: ['a friendly phone greeting script', 'a short template for delay notices', 'a clear sign for wait times', 'a weekly staff note on the top guest question'] }
  }
};
