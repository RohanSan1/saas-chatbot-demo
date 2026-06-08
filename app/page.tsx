"use client";

import { useState } from "react";
import businessKnowledge from "@/data/business-knowledge.json";
import faqs from "@/data/faqs.json";

// ─── Data ──────────────────────────────────────────────────────────
const plans = businessKnowledge.products.subscriptionPlans;
const modules = businessKnowledge.products.coreModules;
const generalFaqs = faqs.faqs.slice(0, 6);

const logos = ["Acme Corp", "Globex", "Initech", "Umbrella", "Hooli"];

// ─── Components ────────────────────────────────────────────────────

function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-navy/80 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <a href="#" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal/20 flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-teal">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          </div>
          <span className="text-lg font-bold text-white tracking-tight">NexFlow</span>
        </a>
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-sm text-slate-400 hover:text-white transition-colors">Features</a>
          <a href="#pricing" className="text-sm text-slate-400 hover:text-white transition-colors">Pricing</a>
          <a href="#faq" className="text-sm text-slate-400 hover:text-white transition-colors">FAQ</a>
          <a href="#about" className="text-sm text-slate-400 hover:text-white transition-colors">About</a>
        </div>
        <button className="bg-teal hover:bg-teal-dark text-white text-sm font-medium px-5 py-2 rounded-lg transition-colors">
          Get Started
        </button>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <section className="animated-gradient pt-32 pb-20 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 bg-teal/10 border border-teal/20 rounded-full px-4 py-1.5 mb-6">
          <span className="w-2 h-2 rounded-full bg-teal animate-pulse" />
          <span className="text-xs font-medium text-teal">Now with AI-powered workflow suggestions</span>
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
          Automate your ops.
          <br />
          <span className="text-teal">Accelerate your growth.</span>
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          NexFlow is the workflow automation platform built for growing teams.
          Connect your tools, build powerful workflows, and eliminate busywork —
          all without writing a single line of code.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button className="bg-teal hover:bg-teal-dark text-white font-semibold px-8 py-3.5 rounded-xl transition-all hover:shadow-lg hover:shadow-teal/25 w-full sm:w-auto">
            Start Free Trial
          </button>
          <button className="bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium px-8 py-3.5 rounded-xl transition-colors w-full sm:w-auto">
            See Pricing ↓
          </button>
        </div>
      </div>
    </section>
  );
}

function SocialProof() {
  return (
    <section className="py-12 border-y border-white/5 bg-navy-light/50">
      <div className="max-w-5xl mx-auto px-6">
        <p className="text-center text-sm text-slate-500 mb-8">
          Trusted by <span className="text-white font-semibold">2,000+</span> teams worldwide
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
          {logos.map((name) => (
            <div key={name} className="flex items-center gap-2 opacity-40 hover:opacity-70 transition-opacity">
              <div className="w-6 h-6 rounded bg-white/20" />
              <span className="text-sm font-semibold text-slate-400 tracking-wide uppercase">{name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Features() {
  const icons = [
    <svg key="wb" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M17.5 14v7M14 17.5h7" /></svg>,
    <svg key="ad" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 3v18h18" /><path d="M7 16l4-4 4 4 6-6" /></svg>,
    <svg key="ih" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="3" /><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" /></svg>,
  ];

  return (
    <section id="features" className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white mb-4">Everything you need to automate</h2>
          <p className="text-slate-400 max-w-xl mx-auto">Three powerful modules that work together to streamline your entire operation.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {modules.map((mod, i) => (
            <div key={mod.id} className="group bg-navy-light border border-white/5 rounded-2xl p-7 hover:border-teal/30 transition-all hover:-translate-y-1">
              <div className="w-12 h-12 rounded-xl bg-teal/10 flex items-center justify-center mb-5 text-teal group-hover:bg-teal/20 transition-colors">
                {icons[i]}
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{mod.name}</h3>
              <p className="text-sm text-slate-400 leading-relaxed line-clamp-4">
                {mod.description.split(".")[0]}.
              </p>
              <ul className="mt-5 space-y-2">
                {mod.keyFeatures.slice(0, 4).map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs text-slate-500">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-teal mt-0.5 flex-shrink-0">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  return (
    <section id="pricing" className="py-24 px-6 bg-navy-light/30">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white mb-4">Simple, transparent pricing</h2>
          <p className="text-slate-400 max-w-xl mx-auto">Start free. Scale as you grow. No hidden fees.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const isPro = plan.name === "Pro";
            const monthlyPrice = typeof plan.price.monthly === "number" ? plan.price.monthly : null;
            const annualPrice = typeof plan.price.annual === "number" ? plan.price.annual : null;

            return (
              <div
                key={plan.id}
                className={`relative bg-navy-light rounded-2xl p-7 border ${
                  isPro ? "border-teal/50 shadow-lg shadow-teal/10" : "border-white/5"
                }`}
              >
                {isPro && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-teal text-white text-[11px] font-semibold px-3 py-0.5 rounded-full">
                    Most Popular
                  </div>
                )}
                <h3 className="text-lg font-semibold text-white mb-1">{plan.name}</h3>
                <div className="mb-4">
                  {monthlyPrice !== null ? (
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-white">${monthlyPrice}</span>
                      <span className="text-sm text-slate-500">/seat/mo</span>
                    </div>
                  ) : (
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-white">Custom</span>
                    </div>
                  )}
                  {annualPrice !== null && (
                    <p className="text-xs text-teal mt-1">
                      ${annualPrice}/seat/mo billed annually (save 20%)
                    </p>
                  )}
                </div>
                <p className="text-sm text-slate-400 mb-6 line-clamp-2">
                  {plan.description.split(".")[0]}.
                </p>
                <ul className="space-y-2.5 mb-7">
                  {plan.keyFeatures.slice(0, 6).map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-slate-400">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-teal mt-0.5 flex-shrink-0">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  className={`w-full py-3 rounded-xl text-sm font-semibold transition-colors ${
                    isPro
                      ? "bg-teal hover:bg-teal-dark text-white"
                      : "bg-white/5 hover:bg-white/10 text-white border border-white/10"
                  }`}
                >
                  {monthlyPrice !== null ? "Start Free Trial" : "Contact Sales"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <section id="faq" className="py-24 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white mb-4">Frequently asked questions</h2>
          <p className="text-slate-400">Can&apos;t find what you&apos;re looking for? Chat with our assistant below.</p>
        </div>
        <div className="space-y-3">
          {generalFaqs.map((faq, i) => (
            <div key={faq.id} className="border border-white/5 rounded-xl overflow-hidden">
              <button
                onClick={() => setOpenIdx(openIdx === i ? null : i)}
                className="w-full text-left px-6 py-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors"
              >
                <span className="text-sm font-medium text-white pr-4">{faq.question}</span>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className={`text-slate-500 flex-shrink-0 transition-transform ${
                    openIdx === i ? "rotate-180" : ""
                  }`}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
              {openIdx === i && (
                <div className="px-6 pb-4">
                  <p className="text-sm text-slate-400 leading-relaxed">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer id="about" className="border-t border-white/5 py-16 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-4 gap-10 mb-12">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-teal/20 flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-teal">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
              </div>
              <span className="text-lg font-bold text-white">NexFlow</span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              Automate your ops, accelerate your growth. Built for teams that move fast.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Product</h4>
            <ul className="space-y-2.5">
              {["Workflow Builder", "Analytics", "Integrations", "Pricing"].map((l) => (
                <li key={l}><a href="#" className="text-sm text-slate-500 hover:text-white transition-colors">{l}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Company</h4>
            <ul className="space-y-2.5">
              {["About", "Blog", "Careers", "Contact"].map((l) => (
                <li key={l}><a href="#" className="text-sm text-slate-500 hover:text-white transition-colors">{l}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Legal</h4>
            <ul className="space-y-2.5">
              {["Privacy", "Terms", "Security", "DPA"].map((l) => (
                <li key={l}><a href="#" className="text-sm text-slate-500 hover:text-white transition-colors">{l}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-600">© 2024 NexFlow, Inc. All rights reserved.</p>
          <p className="text-xs text-slate-600">Built with ⚡ NexFlow</p>
        </div>
      </div>
    </footer>
  );
}

// ─── Page ──────────────────────────────────────────────────────────

export default function Home() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <Hero />
      <SocialProof />
      <Features />
      <Pricing />
      <FAQ />
      <Footer />
    </main>
  );
}
