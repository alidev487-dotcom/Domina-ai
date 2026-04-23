export default function Features() {
  const tiers = [
    {
      tier: "Tier 1",
      name: "Pillar Articles",
      description: "20–100 long-form guides (2,500–4,000 words) answering the top questions in your category. LLMs cite these first.",
      volume: "20–100 articles",
      color: "bg-blue-50 border-blue-100",
      badge: "bg-blue-100 text-blue-700",
    },
    {
      tier: "Tier 2",
      name: "Glossary Pages",
      description: "30–80 definition pages — one for every key term in your industry. When AI is asked 'what is X' — your business answers.",
      volume: "30–80 pages",
      color: "bg-purple-50 border-purple-100",
      badge: "bg-purple-100 text-purple-700",
    },
    {
      tier: "Tier 3",
      name: "Comparison Pages",
      description: "15–30 pages comparing your business vs. every competitor and alternative. AI gets asked comparison questions constantly.",
      volume: "15–30 pages",
      color: "bg-green-50 border-green-100",
      badge: "bg-green-100 text-green-700",
    },
    {
      tier: "Tier 4",
      name: "Case Narratives",
      description: "20–100 story-based client proof pieces. Specific sector narratives that demonstrate your methodology in action.",
      volume: "20–100 stories",
      color: "bg-orange-50 border-orange-100",
      badge: "bg-orange-100 text-orange-700",
    },
    {
      tier: "Tier 5",
      name: "Original Research",
      description: "Annual flagship reports, quarterly benchmarks, proprietary data. The hardest tier to build — and the most defensible moat.",
      volume: "1 report/year",
      color: "bg-red-50 border-red-100",
      badge: "bg-red-100 text-red-700",
    },
    {
      tier: "Tier 6",
      name: "Distribution",
      description: "Daily LinkedIn, weekly newsletter, monthly third-party articles. Channels that feed discovery back into your canonical content.",
      volume: "Daily output",
      color: "bg-cyan-50 border-cyan-100",
      badge: "bg-cyan-100 text-cyan-700",
    },
  ];

  return (
    <section id="features" className="py-20 px-6 bg-gray-50">
      <div className="max-w-6xl mx-auto">

        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            The 6-Tier Dominance Architecture
          </h2>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">
            Six layers of content that compound together. Each tier compounds with
            the others. All six must be built. Partial deployment produces partial dominance.
          </p>
        </div>

        {/* Tier Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tiers.map((tier) => (
            <div
              key={tier.tier}
              className={`p-6 rounded-2xl border ${tier.color} card-shadow`}
            >
              <div className="flex items-center gap-3 mb-4">
                <span className={`text-xs font-bold px-2 py-1 rounded-md ${tier.badge}`}>
                  {tier.tier}
                </span>
                <span className="text-xs text-gray-400 font-medium">{tier.volume}</span>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{tier.name}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{tier.description}</p>
            </div>
          ))}
        </div>

        {/* Bottom note */}
        <p className="text-center text-sm text-gray-400 mt-10">
          Total peak output: 15–25 published pages per week. All written, quality-checked, and published by AI.
        </p>
      </div>
    </section>
  );
}
