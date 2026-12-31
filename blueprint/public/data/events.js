window.BP_CLUSTERS = [
 {key:"core", name:"Business Administration Core", short:"Core", exam:"Business Administration Core exam", desc:"Shared exam for Principles events: business law, communications, economics, emotional intelligence, financial analysis and more."},
 {key:"marketing", name:"Marketing", short:"Marketing", exam:"Marketing cluster exam", desc:"Marketing information, product/service management, promotion, selling, pricing and channel management."},
 {key:"finance", name:"Finance", short:"Finance", exam:"Finance cluster exam", desc:"Financial analysis, financial information management, financial institutions, risk, economics and professional development."},
 {key:"hospitality", name:"Hospitality and Tourism", short:"Hospitality", exam:"Hospitality and Tourism cluster exam", desc:"Lodging, restaurants, travel, tourism, events, geography and guest service."},
 {key:"entrepreneurship", name:"Entrepreneurship", short:"Entrepreneurship", exam:"Entrepreneurship cluster exam", desc:"Starting and growing businesses: opportunity, plans, finance, marketing and risk."},
 {key:"bma", name:"Business Management and Administration", short:"Management", exam:"Business Management and Administration cluster exam", desc:"Management, operations, human resources, business law, project management and quality."},
 {key:"pfl", name:"Personal Financial Literacy", short:"Personal Finance", exam:"Personal Financial Literacy exam", desc:"Earning income, spending, saving, investing, managing credit and managing risk."}
];

// Blueprint weights (percent of the 100-item exam) from the 2026-27 DECA exam blueprints, district column (approximate).
window.BP_BLUEPRINT = {
 core:{ "Emotional Intelligence":22,"Financial Analysis":16,"Communications":15,"Economics":7,"Customer Relations":5,"Marketing":5,"Professional Development":5,"Business Law":4,"Human Resources Management":4,"Operations":4,"Risk Management":4,"Strategic Management":4,"Entrepreneurship":2,"Financial-Information Management":2,"Information Management":1 },
 marketing:{ "Marketing-Information Management":16,"Product/Service Management":15,"Promotion":12,"Selling":10,"Channel Management":8,"Pricing":9,"Customer Relations":6,"Communications":6,"Emotional Intelligence":5,"Economics":4,"Financial Analysis":3,"Human Resources Management":2,"Business Law":2,"Information Management":1,"Operations":1 },
 finance:{ "Financial Analysis":24,"Financial-Information Management":12,"Financial Institutions":10,"Professional Development":12,"Risk Management":9,"Economics":9,"Business Law":6,"Communications":4,"Customer Relations":4,"Emotional Intelligence":3,"Human Resources Management":3,"Investing":3,"Information Management":1 },
 hospitality:{ "Information Management":14,"Operations":13,"Selling":9,"Product/Service Management":9,"Promotion":8,"Customer Relations":8,"Marketing-Information Management":7,"Financial Analysis":7,"Human Resources Management":6,"Geography":6,"Risk Management":5,"Economics":4,"Business Law":2,"Communications":2 },
 entrepreneurship:{ "Entrepreneurship":14,"Operations":13,"Financial Analysis":11,"Marketing":8,"Marketing-Information Management":8,"Promotion":8,"Product/Service Management":7,"Selling":6,"Economics":6,"Business Law":5,"Communications":5,"Human Resources Management":4,"Risk Management":3,"Customer Relations":2 },
 bma:{ "Operations":21,"Human Resources Management":12,"Strategic Management":10,"Business Law":8,"Communications":8,"Knowledge Management":8,"Quality Management":7,"Customer Relations":6,"Economics":5,"Financial Analysis":5,"Project Management":4,"Entrepreneurship":2,"Risk Management":2,"Information Management":1,"Professional Development":1 },
 pfl:{ "Earning Income":25,"Investing":19,"Managing Credit":19,"Saving":15,"Managing Risk":13,"Spending":9 }
};

// 60 high school events, 2026-27 list. Always confirm current-year rules with the chapter advisor.
(function(){
var G="https://www.deca.org/compete/";
var SERIES_W="Prelim: exam 1/3, each role-play 1/3. Finals: role-play weighted twice the exam, and the exam score carries forward.";
var SERIES_R="Two role-plays in the preliminary round; a third role-play for finalists.";
var SERIES_T="10 minutes prep + up to 10 minutes with the judge for each role-play.";
var SERIES_J="Judge scores 5 performance indicators, follow-up questions and 21st century skills on the evaluation form (max 100 points per role-play).";
var SERIES_M="Notes made during prep may be used in the role-play. No printed references or visual aids. Confirm calculator rules with your advisor.";
function series(code,name,cluster,slug,note){return {code:code,name:name,cluster:cluster,category:"Individual Series",kind:"Roleplay",team:"Individual",exam:cluster,weight:SERIES_W,rounds:SERIES_R,timing:SERIES_T,judge:SERIES_J,materials:SERIES_M,url:G+slug,blurb:note};}
function tdm(code,name,cluster,slug,note){return {code:code,name:name,cluster:cluster,category:"Team Decision Making",kind:"Case Study",team:"Team of 2",exam:cluster,weight:"Preliminary: the case study is weighted twice the averaged exam score (both partners take the exam; scores are averaged).",rounds:"One case study in the preliminary round; a second case study for finalists.",timing:"30 minutes prep + 15 minutes with the judge, including the judge's questions.",judge:"Judge scores 5 performance indicators, the follow-up questions and 21st century skills on the evaluation form.",materials:"Notes from prep may be used. No printed references or visual aids. Bring a four-function calculator if allowed.",url:G+slug,blurb:note};}
function principled(code,name,cluster,slug,note){return {code:code,name:name,cluster:cluster,category:"Principles of Business Administration",kind:"Roleplay",team:"Individual (first-year members)",exam:"core",weight:"Role-play is weighted twice the exam score.",rounds:"One role-play in the preliminary round; a second role-play for finalists.",timing:"10 minutes prep + up to 10 minutes with the judge.",judge:"Judge scores 4 performance indicators, follow-up questions and 21st century skills on the evaluation form (max 100 points).",materials:"Notes from prep may be used. No printed references or visual aids.",url:G+slug,blurb:note};}
function written(code,name,cluster,category,slug,team,pages,note){return {code:code,name:name,cluster:cluster,category:category,kind:"Written project",team:team||"1 to 3",exam:null,weight:"No exam. Written entry and presentation are both scored by judges.",rounds:"Written entry is judged before the conference. Teams present to judges in preliminary and final rounds at ICDC.",timing:"Presentation is about 15 minutes and includes the judge's questions.",judge:"Written entry is scored on the event rubric; the presentation is scored on performance indicators and 21st century skills.",materials:pages+" Required forms and citations per the 2026-27 guidelines. Confirm page limits and formatting with your advisor.",url:G+slug,blurb:note};}
function present(code,name,cluster,exam,slug,team,note){var isSell=(code==="FCE"||code==="HTPS"||code==="PSE");return {code:code,name:name,cluster:cluster,category:categoryOf(code),kind:isSell?"Selling and consulting":"Prepared presentation",team:team,exam:exam,weight:"Presentation is weighted twice the exam score.",rounds:"Preliminary round: exam plus presentation. Final round: presentation (exam score carries forward).",timing:"About 15 minutes with the judge, including the judge's questions.",judge:"Judge scores the presentation on performance indicators, the campaign or sales rubric and 21st century skills.",materials:"Presentation materials per the 2026-27 guidelines. Confirm what may be brought in the room with your advisor.",url:G+slug,blurb:note};}
function categoryOf(code){if(code.indexOf("IMC")===0)return "Integrated Marketing Campaign";if(code==="SMG"||code.indexOf("VBC")===0)return "Online Events";return "Professional Selling and Consulting";}
function online(code,name,cluster,slug,note){return {code:code,name:name,cluster:cluster,category:"Online Events",kind:"Online challenge",team:"1 to 3",exam:null,weight:"No written exam. Scored on simulation or portfolio results and, where required, a presentation.",rounds:"Online preliminary competition; qualifiers advance to the final round at ICDC.",timing:"Competition runs online during the posted window. Final presentation time per guidelines.",judge:"Performance is judged on the online results and, for qualifiers, a presentation.",materials:"Follow the online events guidelines for the current guide year. Confirm deadlines and team size with your advisor.",url:G+slug,blurb:note};}

window.BP_EVENTS = [
 principled("PBM","Principles of Business Management and Administration","bma","principles-of-business-management-and-administration","First-year event. Business Administration Core exam plus a management role-play."),
 principled("PEN","Principles of Entrepreneurship","entrepreneurship","principles-of-entrepreneurship","First-year event. Business Administration Core exam plus an entrepreneurship role-play."),
 principled("PFN","Principles of Finance","finance","principles-of-finance","First-year event. Business Administration Core exam plus a finance role-play."),
 principled("PHT","Principles of Hospitality and Tourism","hospitality","principles-of-hospitality","First-year event. Business Administration Core exam plus a hospitality and tourism role-play."),
 principled("PMK","Principles of Marketing","marketing","principles-of-marketing","First-year event. Business Administration Core exam plus a marketing role-play."),

 tdm("BLTDM","Business Law and Ethics Team Decision Making","bma","business-law-and-ethics-team-decision-making","Team case study on legal and ethical business decisions."),
 tdm("BTDM","Buying and Merchandising Team Decision Making","marketing","buying-and-merchandising-team-decision-making","Team case study on retail buying and merchandising."),
 tdm("ETDM","Entrepreneurship Team Decision Making","entrepreneurship","entrepreneurship-team-decision-making","Team case study on small business and start-up decisions."),
 tdm("FTDM","Financial Services Team Decision Making","finance","financial-services-team-decision-making","Team case study on finance and financial services."),
 tdm("HTDM","Hospitality Services Team Decision Making","hospitality","hospitality-services-team-decision-making","Team case study on hotels, restaurants and guest service."),
 tdm("MTDM","Marketing Management Team Decision Making","marketing","marketing-management-team-decision-making","Team case study on marketing strategy and management."),
 tdm("STDM","Sports and Entertainment Marketing Team Decision Making","marketing","sports-and-entertainment-marketing-team-decision-making","Team case study on sports and entertainment marketing."),
 tdm("TTDM","Travel and Tourism Team Decision Making","hospitality","travel-and-tourism-team-decision-making","Team case study on travel and tourism."),

 series("ACT","Accounting Applications Series","finance","accounting-applications-series","Accounting, financial statements and business finance."),
 series("AAM","Apparel and Accessories Marketing Series","marketing","apparel-and-accessories-marketing-series","Fashion, apparel and accessories marketing."),
 series("ASM","Automotive Services Marketing Series","marketing","automotive-services-marketing-series","Auto sales, service and aftermarket marketing."),
 series("BFS","Business Finance Series","finance","business-finance-series","Corporate finance, investments and financial analysis."),
 series("BSM","Business Services Marketing Series","marketing","business-services-marketing-series","Marketing services to other businesses."),
 series("ENT","Entrepreneurship Series","entrepreneurship","entrepreneurship-series","Starting and running a small business."),
 series("FMS","Food Marketing Series","marketing","food-marketing-series","Food retail, restaurant marketing and food trends."),
 series("HLM","Hotel and Lodging Management Series","hospitality","hotel-and-lodging-management-series","Hotel operations, guest service and revenue."),
 series("HRM","Human Resources Management Series","bma","human-resources-management-series","Hiring, training, motivation and employment law."),
 series("MCS","Marketing Communications Series","marketing","marketing-communications-series","Advertising, public relations and promotion."),
 series("QSRM","Quick Serve Restaurant Management Series","hospitality","quick-serve-restaurant-management-series","Fast food and quick serve operations."),
 series("RFSM","Restaurant and Food Service Management Series","hospitality","restaurant-and-food-service-management-series","Full service restaurant operations and food cost."),
 series("RMS","Retail Merchandising Series","marketing","retail-merchandising-series","Retail buying, display and merchandising."),
 series("SEM","Sports and Entertainment Marketing Series","marketing","sports-and-entertainment-marketing-series","Marketing sports teams, events and entertainment."),

 {code:"PFL",name:"Personal Financial Literacy",cluster:"pfl",category:"Personal Financial Literacy",kind:"Roleplay",team:"Individual",exam:"pfl",weight:"Role-play is weighted twice the exam score.",rounds:"One role-play in the preliminary round; a second role-play for finalists.",timing:"10 minutes prep + up to 10 minutes with the judge.",judge:"Judge scores 3 performance indicators, follow-up questions and 21st century skills on the evaluation form.",materials:"Notes from prep may be used. No printed references or visual aids.",url:G+"personal-financial-literacy",blurb:"Personal finance exam plus a client role-play as a financial coach."},

 written("BOR","Business Services Operations Research","bma","Business Operations Research","business-services-operations-research","1 to 3","Written entry up to 20 pages.","Research a real business problem and recommend a solution."),
 written("BMOR","Buying and Merchandising Operations Research","marketing","Business Operations Research","buying-and-merchandising-operations-research","1 to 3","Written entry up to 20 pages.","Research a retail buying or merchandising problem."),
 written("FOR","Finance Operations Research","finance","Business Operations Research","finance-operations-research","1 to 3","Written entry up to 20 pages.","Research a financial problem and present a plan."),
 written("HTOR","Hospitality and Tourism Operations Research","hospitality","Business Operations Research","hospitality-and-tourism-operations-research","1 to 3","Written entry up to 20 pages.","Research a hospitality or tourism problem."),
 written("SEOR","Sports and Entertainment Marketing Operations Research","marketing","Business Operations Research","sports-and-entertainment-marketing-operations-research","1 to 3","Written entry up to 20 pages.","Research a sports or entertainment marketing problem."),

 written("PMBS","Business Solutions Project","bma","Project Management","business-solutions-project","1 to 3","Written project report up to 20 pages.","Plan and carry out a project that solves a business problem."),
 written("PMCD","Career Development Project","bma","Project Management","career-development-project","1 to 3","Written project report up to 20 pages.","Plan and carry out a project that builds career skills."),
 written("PMCA","Community Awareness Project","bma","Project Management","community-awareness-project","1 to 3","Written project report up to 20 pages.","Plan and carry out a project that raises awareness of a cause."),
 written("PMCG","Community Giving Project","bma","Project Management","community-giving-project","1 to 3","Written project report up to 20 pages.","Plan and carry out a charitable or community service project."),
 written("PMFL","Financial Literacy Project","bma","Project Management","financial-literacy-project","1 to 3","Written project report up to 20 pages.","Plan and carry out a project that teaches financial literacy."),
 written("PMSP","Sales Project","bma","Project Management","sales-project","1 to 3","Written project report up to 20 pages.","Plan and carry out a sales or fundraising project."),

 written("EBG","Business Growth Plan","entrepreneurship","Entrepreneurship","business-growth-plan","1 to 3","Written plan up to 20 pages.","A growth plan for an existing business."),
 written("EFB","Franchise Business Plan","entrepreneurship","Entrepreneurship","franchise-business-plan","1 to 3","Written plan up to 20 pages.","A plan to buy and run a franchise."),
 written("EIB","Independent Business Plan","entrepreneurship","Entrepreneurship","independent-business-plan","1 to 3","Written plan up to 20 pages; confirm format in the 2026-27 guidelines.","A full business plan for a new independent business."),
 written("EIP","Innovation Plan","entrepreneurship","Entrepreneurship","innovation-plan","1 to 3","Pitch deck up to 20 slides; confirm format in the 2026-27 guidelines.","A plan for an innovative new product or service, pitched to judges."),
 written("EIBP","International Business Plan","entrepreneurship","Entrepreneurship","international-business-plan","1 to 3","Written plan up to 20 pages.","A plan for a business that enters an international market."),
 written("ESB","Start-Up Business Plan","entrepreneurship","Entrepreneurship","start-up-business-plan","1 to 3","Pitch deck up to 20 slides; confirm format in the 2026-27 guidelines.","A plan for a brand-new start-up, pitched to judges."),

 present("IMCE","Integrated Marketing Campaign - Event","marketing","marketing","integrated-marketing-campaign-event","Team of 2","A full campaign to promote an event."),
 present("IMCP","Integrated Marketing Campaign - Product","marketing","marketing","integrated-marketing-campaign-product","Team of 2","A full campaign to launch or promote a product."),
 present("IMCS","Integrated Marketing Campaign - Service","marketing","marketing","integrated-marketing-campaign-service","Team of 2","A full campaign to promote a service."),

 present("FCE","Financial Consulting","finance","finance","financial-consulting","Individual","A live consulting session with a client played by the judge."),
 present("HTPS","Hospitality and Tourism Professional Selling","hospitality","hospitality","hospitality-and-tourism-professional-selling","Individual","Sell a hospitality or tourism experience to a client played by the judge."),
 present("PSE","Professional Selling","marketing","marketing","professional-selling","Individual","Sell a product or service to a client played by the judge."),

 online("SMG","Stock Market Game","finance","stock-market-game","Manage a virtual investment portfolio and present your strategy."),
 online("VBCAC","Virtual Business Challenge - Accounting","finance","virtual-business-challenge-accounting","Run a simulated business with an accounting focus."),
 online("VBCEN","Virtual Business Challenge - Entrepreneurship","entrepreneurship","virtual-business-challenge-entrepreneurship","Run a simulated start-up business."),
 online("VBCFA","Virtual Business Challenge - Fashion","marketing","virtual-business-challenge-fashion","Run a simulated fashion business."),
 online("VBCHM","Virtual Business Challenge - Hotel Management","hospitality","virtual-business-challenge-hotel-management","Run a simulated hotel."),
 online("VBCPF","Virtual Business Challenge - Personal Finance","pfl","virtual-business-challenge-personal-finance","Manage a simulated personal finance scenario."),
 online("VBCRS","Virtual Business Challenge - Restaurant","hospitality","virtual-business-challenge-restaurant","Run a simulated restaurant."),
 online("VBCRT","Virtual Business Challenge - Retail","marketing","virtual-business-challenge-retail","Run a simulated retail store."),
 online("VBCSP","Virtual Business Challenge - Sports","marketing","virtual-business-challenge-sports","Run a simulated sports business.")
];
})();
