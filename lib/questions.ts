export type Question = {
  id: number;
  category: string;
  question: string;
  hint: string;
  placeholder: string;
};

export const DIAGNOSTIC_QUESTIONS: Question[] = [
  // ─── YOUR BUSINESS ───────────────────────────────────────
  {
    id: 1,
    category: "Your Business",
    question: "What does your business do, in one precise sentence?",
    hint: "Avoid marketing language. Describe what you actually do operationally.",
    placeholder: "Example: We provide family law representation to clients going through divorce in Karachi.",
  },
  {
    id: 2,
    category: "Your Business",
    question: "What specific outcome do customers get when they buy from you?",
    hint: "Name it in operational terms, not aspirational ones.",
    placeholder: "Example: Clients get a resolved divorce or custody case filed with the court within 90 days.",
  },
  {
    id: 3,
    category: "Your Business",
    question: "Who is your specific customer?",
    hint: "Describe their role, seniority, industry, and the exact moment when they need you.",
    placeholder: "Example: A 35-45 year old married professional in Karachi who has just decided to separate and does not know where to start legally.",
  },
  {
    id: 4,
    category: "Your Business",
    question: "What does a customer typically pay, and over what duration?",
    hint: "Give a realistic price range and the typical engagement length.",
    placeholder: "Example: PKR 150,000 to 500,000 for a full case, typically over 3 to 12 months.",
  },
  {
    id: 5,
    category: "Your Business",
    question: "How does your business win customers today?",
    hint: "Rank in order: referrals, ads, inbound content, outbound, partnerships, events, etc.",
    placeholder: "Example: 1) Referrals from past clients, 2) Word of mouth, 3) Google searches, 4) Social media",
  },

  // ─── YOUR CATEGORY ───────────────────────────────────────
  {
    id: 6,
    category: "Your Category",
    question: "What category does your business currently think it operates in?",
    hint: "Use your own language — not ours.",
    placeholder: "Example: Family law / divorce lawyers in Karachi",
  },
  {
    id: 7,
    category: "Your Category",
    question: "What are the 5 to 10 most common terms a customer would type into Google or ask ChatGPT when they need what you sell?",
    hint: "List specific search queries, not broad categories.",
    placeholder: "Example: 'how to file for divorce in Pakistan', 'best family lawyer Karachi', 'what is khula in Islam', 'child custody laws Pakistan'",
  },
  {
    id: 8,
    category: "Your Category",
    question: "Who are the 5 competitors most often compared against your business?",
    hint: "Include direct competitors, adjacent categories, and substitute solutions.",
    placeholder: "Example: Law Firm X, Law Firm Y, online legal platforms, legal aid societies, going to court without a lawyer",
  },
  {
    id: 9,
    category: "Your Category",
    question: "What does your business offer that competitors do not?",
    hint: "Specific structural differences only. 'Better quality' does not qualify.",
    placeholder: "Example: We specialize exclusively in family law (competitors are generalists). We offer fixed-fee pricing (competitors bill hourly). We have a dedicated female lawyer for female clients who prefer this.",
  },
  {
    id: 10,
    category: "Your Category",
    question: "What terminology, frameworks, or concepts has your business developed that are its own?",
    hint: "Proprietary methodologies, named processes, specific vocabulary. If none, say so.",
    placeholder: "Example: Our '3-Stage Resolution Framework', our 'Financial Separation Audit' process, our 'Post-Divorce Stability Checklist'",
  },

  // ─── PAIN AND PROOF ───────────────────────────────────────
  {
    id: 11,
    category: "Pain & Proof",
    question: "What is the single most expensive cost a customer absorbs when they do NOT work with your business?",
    hint: "Describe it in the language the customer uses when they are suffering from it.",
    placeholder: "Example: They hire a cheap general lawyer who doesn't know family law, the case drags on for 2 years, they lose custody rights they would have won with proper representation, and pay double in the end.",
  },
  {
    id: 12,
    category: "Pain & Proof",
    question: "What happens to a customer when they work with a lower-quality alternative and it fails?",
    hint: "Describe consequences across multiple dimensions: financial, emotional, time, competitive.",
    placeholder: "Example: They lose the case, pay legal fees twice, lose 2+ years, face an unfavorable custody arrangement, and have to start the whole legal process again.",
  },
  {
    id: 13,
    category: "Pain & Proof",
    question: "What is your single strongest proof point of category authority?",
    hint: "Client outcomes, years in market, flagship clients, unique data, published work, recognition.",
    placeholder: "Example: 400+ cases successfully resolved over 12 years. Featured in Dawn newspaper. Led Pakistan Bar Association family law reform committee 2022.",
  },
  {
    id: 14,
    category: "Pain & Proof",
    question: "What stories, case studies, or outcomes can you share in anonymised or named form?",
    hint: "Give a rough volume and description. These become Tier 4 content.",
    placeholder: "Example: ~50 anonymised case stories available. Types: custody wins, khula cases, asset division in high-value divorces, cross-border custody cases.",
  },
  {
    id: 15,
    category: "Pain & Proof",
    question: "What research, data, or proprietary insight does your business have that others in the category do not?",
    hint: "Internal data, observed patterns, unique datasets. If none, note that.",
    placeholder: "Example: 12 years of case outcome data, average resolution timelines by case type, success rate by court district in Karachi.",
  },

  // ─── GEOGRAPHY AND GOVERNANCE ───────────────────────────
  {
    id: 16,
    category: "Geography",
    question: "Where does your business currently operate?",
    hint: "Countries, cities, and regional concentrations.",
    placeholder: "Example: Karachi, Pakistan. Primarily Defence, Clifton, and Gulshan areas. Some remote clients from Lahore and Islamabad.",
  },
  {
    id: 17,
    category: "Geography",
    question: "Where do you want to dominate over the next 24 months?",
    hint: "Local, regional, global, or specific geographic priorities.",
    placeholder: "Example: Dominate 'family law Karachi' searches. Expand to Lahore and Islamabad online presence. Potentially serve overseas Pakistanis (UAE, UK, USA).",
  },
  {
    id: 18,
    category: "Geography",
    question: "What languages does your business operate in, and what languages should the content architecture cover?",
    hint: "Primary and secondary languages.",
    placeholder: "Example: Primarily English and Urdu. Consider Arabic for Gulf-based Pakistani clients.",
  },
  {
    id: 19,
    category: "Geography",
    question: "What regulatory, cultural, or institutional constraints affect the content you can publish?",
    hint: "GCC-safe requirements, jurisdiction compliance, industry regulations, cultural sensitivities.",
    placeholder: "Example: Cannot name opposing parties in case studies. Must avoid content that contradicts Islamic law principles. Pakistan Bar Association content guidelines apply.",
  },
  {
    id: 20,
    category: "Geography",
    question: "What is your current published content footprint?",
    hint: "Website pages, blog posts, research reports, videos, podcasts, social presence — rough inventory.",
    placeholder: "Example: 8-page website (Home, About, Services, Contact, 4 practice area pages). No blog. 200 LinkedIn followers. No YouTube. No newsletter.",
  },
];

export const QUESTION_CATEGORIES = [
  "Your Business",
  "Your Category",
  "Pain & Proof",
  "Geography",
];
