import Link from "next/link";

export default function Pricing() {
  const plans = [
    {
      name: "Starter",
      price: "$49",
      period: "/month",
      description: "For small businesses just getting started with AI dominance.",
      features: [
        "20-question AI diagnostic",
        "6-tier content architecture",
        "Up to 5 pages published/week",
        "Basic quality gate checking",
        "llms.txt + sitemap automation",
        "Weekly progress report",
        "Email support",
      ],
      cta: "Start Starter Plan",
      highlight: false,
    },
    {
      name: "Growth",
      price: "$149",
      period: "/month",
      description: "For businesses serious about category dominance.",
      features: [
        "Everything in Starter",
        "Up to 20 pages published/week",
        "All 10 quality gates enforced",
        "Monthly LLM citation audit",
        "Search Console integration",
        "Daily progress summaries",
        "Quarterly research reports",
        "Priority support",
      ],
      cta: "Start Growth Plan",
      highlight: true,
    },
    {
      name: "Dominator",
      price: "$299",
      period: "/month",
      description: "For businesses that want full category saturation.",
      features: [
        "Everything in Growth",
        "Unlimited page publishing",
        "All 6 distribution channels",
        "Competitive moat auditing",
        "Custom schema architecture",
        "White-glove onboarding",
        "Dedicated account manager",
        "Custom integrations",
      ],
      cta: "Start Dominator Plan",
      highlight: false,
    },
  ];

  return (
    <section id="pricing" className="py-20 px-6 bg-white">
      <div className="max-w-5xl mx-auto">

        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Simple pricing
          </h2>
          <p className="text-lg text-gray-500 max-w-xl mx-auto">
            One subscription. AI does all the work. Cancel anytime.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative p-8 rounded-2xl border transition-all ${
                plan.highlight
                  ? "border-blue-500 shadow-lg shadow-blue-100 scale-105"
                  : "border-gray-200 card-shadow hover:border-gray-300"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="gradient-bg text-white text-xs font-bold px-4 py-1.5 rounded-full">
                    MOST POPULAR
                  </span>
                </div>
              )}

              <h3 className="text-xl font-bold text-gray-900 mb-1">{plan.name}</h3>
              <p className="text-sm text-gray-500 mb-4">{plan.description}</p>

              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                <span className="text-gray-400">{plan.period}</span>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>

              <Link
                href="/sign-up"
                className={`block text-center py-3 rounded-xl font-semibold text-sm transition-opacity ${
                  plan.highlight
                    ? "gradient-bg text-white hover:opacity-90"
                    : "border border-gray-200 text-gray-700 hover:bg-gray-50"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
