// Which AI fits which business. All the data lives here; edit this file to add a sector or service.
// A starting suggestion only: it is confirmed after looking at the actual business.
(function (root) {
  // ai: what goes on the AI shift. human: what stays with the client's people. {c} = customers.
  const MODULES = {
    reception: { name: 'AI front desk', ai: 'Answers {c} on WhatsApp, Instagram and your website, takes details and books or orders from your approved information and price list.', human: 'Complaints, special requests and anything the price list does not cover.' },
    social:    { name: 'Social media shift', ai: 'Plans the month, drafts posts and captions, schedules them and drafts replies to comments and messages.', human: 'Approving posts, and replying to anything sensitive.' },
    studio:    { name: 'Video and image studio', ai: 'Makes advert videos, posters and product images for your offers.', human: 'Checking every picture and price is true before it goes out.' },
    website:   { name: 'Website that works', ai: 'A clear, fast website that shows what you offer and turns visits into enquiries.', human: 'Deciding what you offer and keeping prices current.' },
    leads:     { name: 'Client finder and follow-up', ai: 'Researches likely {c} from public sources, drafts personal first messages and reminds you who to follow up.', human: 'Sending, meeting and closing. Nothing goes out without your approval.' },
    money:     { name: 'Payments follow-up', ai: 'Sends invoices and polite M-Pesa payment reminders and shows who still owes you.', human: 'Disputes, discounts and anything about hardship.' },
    admin:     { name: 'Back-office automation', ai: 'Moves data between your forms, sheets and messages, files documents and builds your weekly report.', human: 'Decisions made from the report, and exceptions.' },
    private:   { name: 'Private AI on your premises', ai: 'An open AI model on your own computer that searches and summarises your records, with no internet needed.', human: 'Who gets access, and checking answers against the source file.' },
    learning:  { name: 'Online campus', ai: 'Puts courses online, with help for lecturers to convert material and run assessments.', human: 'Teaching, marking decisions and student welfare.' },
    training:  { name: 'Staff AI training and rules', ai: 'Hands-on training on your own work, plus a short AI-use policy your staff can follow.', human: 'Enforcing the policy and choosing what data is off limits.' },
  };

  const SECTORS = [
    { id: 'stay',     name: 'Guesthouse, hotel or short stay', phrase: 'a guesthouse or short stay', c: 'guests', base: ['reception', 'social', 'studio', 'money'], never: 'Handling a guest safety problem.' },
    { id: 'food',     name: 'Restaurant, café or bakery', phrase: 'a restaurant or bakery', c: 'diners and cake orders', base: ['reception', 'social', 'studio', 'admin'], never: 'Answering allergy questions without a person checking.' },
    { id: 'clinic',   name: 'Clinic, dental or optical practice', phrase: 'a clinic', c: 'patients', base: ['reception', 'admin', 'private', 'training'], never: 'Medical advice or diagnosis of any kind.' },
    { id: 'beauty',   name: 'Salon, barber or spa', phrase: 'a salon or spa', c: 'clients', base: ['reception', 'social', 'studio', 'money'], never: 'Advising on skin reactions or health conditions.' },
    { id: 'events',   name: 'Events, photography or décor', phrase: 'an events or creative business', c: 'people planning events', base: ['studio', 'social', 'reception', 'leads'], never: 'Promising a date or price you have not confirmed.' },
    { id: 'travel',   name: 'Car hire, tours or safaris', phrase: 'a car hire or tour company', c: 'travellers', base: ['reception', 'leads', 'social', 'money'], never: 'Safety, insurance or accident decisions.' },
    { id: 'property', name: 'Real estate', phrase: 'a real estate business', c: 'buyers and tenants', base: ['reception', 'leads', 'studio', 'money'], never: 'Statements about title or ownership.' },
    { id: 'retail',   name: 'Shop, boutique or fashion brand', phrase: 'a shop or fashion brand', c: 'shoppers', base: ['social', 'studio', 'reception', 'website'], never: 'Showing a product picture that differs from the real item.' },
    { id: 'gym',      name: 'Gym or fitness studio', phrase: 'a gym or fitness studio', c: 'members', base: ['reception', 'social', 'money', 'studio'], never: 'Health or injury advice.' },
    { id: 'school',   name: 'School or training centre', phrase: 'a school or training centre', c: 'parents and learners', base: ['reception', 'money', 'training', 'learning'], edu: true, never: 'Discipline, welfare or grading decisions about a child.' },
    { id: 'college',  name: 'College, TVET or university', phrase: 'a college or university', c: 'applicants and students', base: ['learning', 'private', 'training', 'reception'], edu: true, never: 'Final grades, admissions and disciplinary decisions.' },
    { id: 'sacco',    name: 'SACCO or microfinance', phrase: 'a SACCO', c: 'members', base: ['private', 'reception', 'money', 'training'], never: 'Approving or refusing a loan.' },
    { id: 'firm',     name: 'Law, accounting or consulting firm', phrase: 'a professional firm', c: 'clients', base: ['private', 'admin', 'leads', 'training'], never: 'Giving legal, tax or financial advice to a client.' },
    { id: 'corporate', name: 'Large company or group', phrase: 'a large company or group', c: 'customers', base: ['private', 'admin', 'training', 'reception'], never: 'Hiring, firing or disciplinary decisions.' },
    { id: 'bank',     name: 'Bank or insurer', phrase: 'a bank or insurer', c: 'customers', base: ['private', 'reception', 'admin', 'training'], never: 'Approving or refusing credit, cover or a claim.' },
    { id: 'industry', name: 'Manufacturer, distributor or logistics', phrase: 'a manufacturing, distribution or logistics company', c: 'trade customers', base: ['admin', 'money', 'private', 'training'], never: 'Safety-critical decisions about people, machines or vehicles.' },
    { id: 'hospital', name: 'Hospital or health network', phrase: 'a hospital or health network', c: 'patients', base: ['private', 'reception', 'admin', 'training'], never: 'Diagnosis, triage or treatment decisions.' },
    { id: 'public',   name: 'Government, county or public body', phrase: 'a public body', c: 'members of the public', base: ['private', 'admin', 'training', 'reception'], never: "Deciding anyone's rights, benefits or penalties." },
    { id: 'ngo',      name: 'NGO or development organisation', phrase: 'an NGO or development organisation', c: 'partners and communities', base: ['admin', 'training', 'social', 'private'], never: 'Deciding who receives aid or support.' },
    { id: 'other',    name: 'Another kind of organisation', phrase: 'another kind of organisation', c: 'customers', base: ['reception', 'admin', 'social', 'leads'], never: 'Any decision that affects a person without a human check.' },
  ];

  const GOALS = [
    { id: 'customers', name: 'win more customers', mods: ['leads', 'social', 'website'] },
    { id: 'replies',   name: 'answer and book faster', mods: ['reception', 'admin'] },
    { id: 'content',   name: 'run social media and adverts', mods: ['social', 'studio'] },
    { id: 'admin',     name: 'cut admin and get paid', mods: ['admin', 'money'] },
    { id: 'private',   name: 'use AI on private records', mods: ['private', 'training'] },
    { id: 'team',      name: 'get our team using AI well', mods: ['training', 'learning'] },
  ];

  function recommend(sectorId, goalId) {
    const sector = SECTORS.find(s => s.id === sectorId);
    const goal = GOALS.find(g => g.id === goalId);
    if (!sector || !goal) throw new Error('Unknown business type or goal');
    // The goal leads; the sector fills the remaining places. The online campus only suits schools and colleges.
    const ids = [...new Set([...goal.mods, ...sector.base])].filter(id => id !== 'learning' || sector.edu).slice(0, 3);
    const rows = ids.map(id => ({ id, name: MODULES[id].name, ai: MODULES[id].ai.replaceAll('{c}', sector.c), human: MODULES[id].human }));
    const message = `We are ${sector.phrase} and we want to ${goal.name}. Please send a free sample. Suggested starting point: ${rows.map(r => r.name).join(', ')}.`;
    return { sector, goal, rows, never: sector.never, message };
  }

  const api = { MODULES, SECTORS, GOALS, recommend };
  if (typeof module !== 'undefined') module.exports = api;
  else root.SVECTIM = api;
})(typeof window !== 'undefined' ? window : globalThis);
