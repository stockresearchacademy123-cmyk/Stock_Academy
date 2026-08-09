import React, { useState } from "react";
import {
  GraduationCap,
  CheckCircle2,
  Phone,
  Mail,
  Instagram,
  Sparkles,
  Zap,
  BookOpen,
  Award,
  Users,
  ShieldCheck,
  Send,
  ArrowRight,
  TrendingUp,
  Clock,
  Check
} from "lucide-react";

interface AcademySectionProps {
  onSelectPlan?: (planName: string, price: string) => void;
}

export const AcademySection: React.FC<AcademySectionProps> = ({ onSelectPlan }) => {
  const [enrollModalOpen, setEnrollModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<{ name: string; price: string }>({
    name: "Complete Package",
    price: "₹8,999",
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [studentForm, setStudentForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    experience: "Beginner",
  });

  const handleOpenEnroll = (planName: string, price: string) => {
    setSelectedPlan({ name: planName, price });
    setFormSubmitted(false);
    setEnrollModalOpen(true);
    if (onSelectPlan) onSelectPlan(planName, price);
  };

  const handleSubmitEnrollment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentForm.fullName || !studentForm.phone) return;
    setFormSubmitted(true);
  };

  return (
    <section id="stock-research-academy" className="w-full space-y-8">
      {/* Academy Banner Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border border-indigo-500/30 p-6 md:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-bold tracking-wide">
            <GraduationCap size={16} className="text-indigo-400" />
            <span>STOCK RESEARCH ACADEMY</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Learn To Trade Like A Pro With <br className="hidden sm:inline" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-violet-300 to-emerald-400">
              Stock Research Academy
            </span>
          </h1>

          <p className="text-slate-300 text-sm md:text-base leading-relaxed max-w-2xl">
            Master stock market research, technical chart analysis, risk management, and live market paper trading. Get hands-on training, expert mentorship, and access to live trade alerts.
          </p>

          {/* Contact Details Bar */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium pt-2">
            <a
              href="tel:9285481006"
              className="flex items-center space-x-2 px-4 py-2 bg-slate-800/80 hover:bg-slate-800 text-slate-200 rounded-xl border border-slate-700/80 transition-all hover:border-emerald-500/50"
            >
              <Phone size={14} className="text-emerald-400" />
              <span className="font-bold">+91 92854 81006</span>
            </a>

            <a
              href="mailto:stockresearchacademy123@gmail.com"
              className="flex items-center space-x-2 px-4 py-2 bg-slate-800/80 hover:bg-slate-800 text-slate-200 rounded-xl border border-slate-700/80 transition-all hover:border-indigo-500/50"
            >
              <Mail size={14} className="text-indigo-400" />
              <span>stockresearchacademy123@gmail.com</span>
            </a>

            <a
              href="https://www.instagram.com/stock_research_academy_?igsh=b2Z4Njhtd3hrdXVi"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-2 px-4 py-2 bg-slate-800/80 hover:bg-slate-800 text-slate-200 rounded-xl border border-slate-700/80 transition-all hover:border-pink-500/50"
            >
              <Instagram size={14} className="text-pink-400" />
              <span>@stock_research_academy_</span>
            </a>
          </div>
        </div>
      </div>

      {/* Courses & Pricing Packages */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <Zap size={22} className="text-amber-400" />
              Academy Training Packages
            </h2>
            <p className="text-xs text-slate-400">
              Choose the learning track that fits your goals and experience level.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: 2 Free Demo Trades */}
          <div className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 shadow-xl space-y-5 flex flex-col justify-between transition-all hover:-translate-y-1">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold">
                  STARTER
                </span>
                <Clock size={18} className="text-slate-500" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-white">2 Free Demo Trades</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Test your strategies risk-free with 2 complimentary simulated live trades.
                </p>
              </div>

              <div className="text-3xl font-extrabold text-white">
                FREE <span className="text-xs text-slate-400 font-normal">/ 0 Rs</span>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-400 shrink-0" />
                  <span>2 Live Simulated Demo Trades</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-400 shrink-0" />
                  <span>Real-time Stock Ticker Access</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-400 shrink-0" />
                  <span>Basic Candlestick Guide</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-400 shrink-0" />
                  <span>Virtual Portfolio Experience</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => handleOpenEnroll("2 Free Demo Trades", "FREE")}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all border border-slate-700 text-xs flex items-center justify-center gap-1.5"
            >
              <span>Claim Free Demo</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {/* Card 2: Registration & Training Package */}
          <div className="bg-slate-900 border border-indigo-500/40 hover:border-indigo-500 rounded-2xl p-6 shadow-xl space-y-5 flex flex-col justify-between transition-all hover:-translate-y-1 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-indigo-500 to-violet-600 text-white px-3 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider shadow-md">
              POPULAR
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold">
                  TRAINING COURSE
                </span>
                <BookOpen size={18} className="text-indigo-400" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-white">Registration & Training</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Complete stock market course covering technical analysis, chart patterns, and trading psychology.
                </p>
              </div>

              <div className="text-3xl font-extrabold text-white">
                ₹4,999 <span className="text-xs text-slate-400 font-normal">/ One-time</span>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-indigo-400 shrink-0" />
                  <span>Full Stock Market Training Program</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-indigo-400 shrink-0" />
                  <span>Technical & Fundamental Analysis</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-indigo-400 shrink-0" />
                  <span>Breakout & Reversal Trading Strategies</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-indigo-400 shrink-0" />
                  <span>Risk Management & Stop Loss Rules</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-indigo-400 shrink-0" />
                  <span>Live Q&A Sessions & Doubt Clearing</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => handleOpenEnroll("Registration & Training", "₹4,999")}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/30"
            >
              <span>Enroll For ₹4,999</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {/* Card 3: Complete Package */}
          <div className="bg-gradient-to-b from-slate-900 to-indigo-950/60 border border-violet-500/50 hover:border-violet-400 rounded-2xl p-6 shadow-xl space-y-5 flex flex-col justify-between transition-all hover:-translate-y-1">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <span className="px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 text-xs font-bold">
                  BEST VALUE
                </span>
                <Award size={18} className="text-amber-400" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-white">Complete Package</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Everything in Training + Extended Live Market Mentorship, VIP Trade Alerts, and Paper Trading Suite.
                </p>
              </div>

              <div className="text-3xl font-extrabold text-white">
                ₹8,999 <span className="text-xs text-slate-400 font-normal">/ Full Access</span>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-400 shrink-0" />
                  <span>Complete Course + Live Market Trading</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-400 shrink-0" />
                  <span>VIP Live Market Call Alerts</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-400 shrink-0" />
                  <span>1-on-1 Strategy Review with Mentors</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-400 shrink-0" />
                  <span>Unlimited Demo Trades & Paper Portfolio</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-400 shrink-0" />
                  <span>Academy Certificate of Completion</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => handleOpenEnroll("Complete Package", "₹8,999")}
              className="w-full py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold rounded-xl transition-all text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-violet-600/30"
            >
              <span>Get Complete Package ₹8,999</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Academy Pillars / Features */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2">
        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2">
          <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-lg w-fit">
            <Users size={18} />
          </div>
          <h4 className="font-bold text-white text-sm">Expert Mentors</h4>
          <p className="text-xs text-slate-400">
            Learn directly from seasoned research analysts with practical trading setups.
          </p>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2">
          <div className="p-2 bg-emerald-600/20 text-emerald-400 rounded-lg w-fit">
            <TrendingUp size={18} />
          </div>
          <h4 className="font-bold text-white text-sm">Live Paper Trading</h4>
          <p className="text-xs text-slate-400">
            Practice buying and selling in simulated real-time markets with zero capital risk.
          </p>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2">
          <div className="p-2 bg-violet-600/20 text-violet-400 rounded-lg w-fit">
            <Sparkles size={18} />
          </div>
          <h4 className="font-bold text-white text-sm">Gemini AI Analysis</h4>
          <p className="text-xs text-slate-400">
            Utilize AI-generated technical levels, support/resistance targets, and stock reports.
          </p>
        </div>

        <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2">
          <div className="p-2 bg-amber-600/20 text-amber-400 rounded-lg w-fit">
            <ShieldCheck size={18} />
          </div>
          <h4 className="font-bold text-white text-sm">Direct Support</h4>
          <p className="text-xs text-slate-400">
            Get your questions answered quickly via WhatsApp, Phone, or Gmail support.
          </p>
        </div>
      </div>

      {/* Enrollment & Inquiry Modal */}
      {enrollModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <GraduationCap size={18} className="text-indigo-400" />
                  Enrollment Request
                </h3>
                <p className="text-slate-400 text-[11px]">
                  Selected Track: <span className="text-indigo-300 font-bold">{selectedPlan.name} ({selectedPlan.price})</span>
                </p>
              </div>
              <button
                onClick={() => setEnrollModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg bg-slate-800"
              >
                ✕
              </button>
            </div>

            {formSubmitted ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 size={24} />
                </div>
                <h4 className="text-base font-bold text-white">Enrollment Request Received!</h4>
                <p className="text-slate-300">
                  Thank you <span className="font-bold text-indigo-300">{studentForm.fullName}</span>. Our Stock Research Academy team will contact you shortly at <span className="font-mono text-slate-100">{studentForm.phone}</span> to complete your course registration.
                </p>

                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-2 text-left">
                  <div className="text-slate-400 text-[11px] font-semibold">Direct Contact Details:</div>
                  <div className="text-slate-200">📞 Phone: +91 92854 81006</div>
                  <div className="text-slate-200">📧 Gmail: stockresearchacademy123@gmail.com</div>
                  <div className="text-slate-200">📸 Instagram: @stock_research_academy_</div>
                </div>

                <button
                  onClick={() => setEnrollModalOpen(false)}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl"
                >
                  Close Window
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitEnrollment} className="space-y-3">
                <div>
                  <label className="text-slate-400">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={studentForm.fullName}
                    onChange={(e) => setStudentForm({ ...studentForm, fullName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 mt-1 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400">Mobile / WhatsApp Number *</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g., 9285481006"
                    value={studentForm.phone}
                    onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 mt-1 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-400">Email Address</label>
                  <input
                    type="email"
                    placeholder="yourname@gmail.com"
                    value={studentForm.email}
                    onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 mt-1 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400">Trading Experience</label>
                  <select
                    value={studentForm.experience}
                    onChange={(e) => setStudentForm({ ...studentForm, experience: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 mt-1 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Beginner">Beginner (New to market)</option>
                    <option value="Intermediate">Intermediate (1-2 years experience)</option>
                    <option value="Advanced">Advanced (Looking for refined setups)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
                >
                  <Send size={15} />
                  <span>Submit Academy Registration</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
