export default function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Answer 20 questions about your business",
      description:
        "Claude acts as your strategic advisor. Answer 20 specific diagnostic questions about your business, customers, competitors, and goals. Takes 30–45 minutes.",
      time: "30–45 min — once",
    },
    {
      number: "02",
      title: "Get your complete dominance architecture",
      description:
        "Claude generates a full 6-tier content strategy calibrated specifically to your business — including every page to build, every topic to cover, and a complete 18-month execution plan.",
      time: "Instant — AI generated",
    },
    {
      number: "03",
      title: "AI agent builds and publishes everything",
      description:
        "Your AI agent writes, quality-checks, and publishes content to your website automatically. You read a 5-minute daily summary. The moat builds while you run your business.",
      time: "5 min/day — ongoing",
    },
  ];

  return (
    <section id="how-it-works" className="py-20 px-6 bg-white">
      <div className="max-w-5xl mx-auto">

        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            How it works
          </h2>
          <p className="text-lg text-gray-500 max-w-xl mx-auto">
            Three steps. Then the system runs itself.
          </p>
        </div>

        {/* Steps */}
        <div className="space-y-8">
          {steps.map((step, i) => (
            <div
              key={i}
              className="flex gap-8 items-start p-8 rounded-2xl border border-gray-100 card-shadow hover:border-blue-100 transition-colors"
            >
              {/* Number */}
              <div className="flex-shrink-0 w-14 h-14 gradient-bg rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">{step.number}</span>
              </div>

              {/* Content */}
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-600 leading-relaxed mb-3">{step.description}</p>
                <span className="inline-block text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full font-medium">
                  {step.time}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
