import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import Features from "@/components/landing/Features";
import Pricing from "@/components/landing/Pricing";
import Footer from "@/components/landing/Footer";
import Link from "next/link";

export default function LandingPage() {
  return (
    <main>
      <Navbar />
      <Hero />
      <HowItWorks />
      <Features />
      <Pricing />

      {/* Final CTA Section */}
      <section className="py-20 px-6 gradient-bg text-white">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">
            Ready to dominate your category?
          </h2>
          <p className="text-xl opacity-90 mb-8">
            Answer 20 questions. The AI does the rest.
            18 months from now, your competitors are years behind.
          </p>
          <Link
            href="/sign-up"
            className="inline-block bg-white text-blue-600 px-10 py-4 rounded-xl font-bold text-lg hover:bg-blue-50 transition-colors"
          >
            Get Started Free →
          </Link>
          <p className="text-sm opacity-70 mt-4">No credit card required to start.</p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
