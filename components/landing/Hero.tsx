import Link from "next/link";

export default function Hero() {
  return (
    <section className="pt-32 pb-20 px-6 bg-gradient-to-b from-blue-50/50 to-white">
      <div className="max-w-4xl mx-auto text-center">

        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-full px-4 py-1.5 mb-6">
          <span className="w-2 h-2 gradient-bg rounded-full"></span>
          <span className="text-sm text-blue-700 font-medium">AI-Native Era — Built for 2025 and beyond</span>
        </div>

        {/* Headline */}
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
          Make AI tools
          <span className="gradient-text"> recommend your business</span>
          <br />automatically
        </h1>

        {/* Subheadline */}
        <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
          When someone asks ChatGPT, Claude, or Perplexity about your industry —
          your business should be the answer. DominanceKit builds and publishes
          hundreds of AI-optimized pages on your website. Automatically.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/sign-up"
            className="w-full sm:w-auto gradient-bg text-white px-8 py-4 rounded-xl font-semibold text-lg hover:opacity-90 transition-opacity"
          >
            Start Building Your Dominance →
          </Link>
          <Link
            href="#how-it-works"
            className="w-full sm:w-auto border border-gray-200 text-gray-700 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-50 transition-colors"
          >
            See How It Works
          </Link>
        </div>

        {/* Trust signals */}
        <p className="text-sm text-gray-400 mt-6">
          No SEO agency. No content team. No paid ads. Just AI doing the work.
        </p>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-8 mt-16 pt-10 border-t border-gray-100">
          {[
            { value: "847+", label: "Pages published per business" },
            { value: "18 mo", label: "To full category dominance" },
            { value: "5 min", label: "Your daily time investment" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-bold gradient-text">{stat.value}</div>
              <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
