import React from 'react';
import { Link } from 'react-router-dom';

const STATS = [
  { num: '50+', label: 'Physicians', icon: '👨‍⚕️' },
  { num: '10k+', label: 'Patients', icon: '👥' },
  { num: '99%', label: 'Satisfaction', icon: '⭐' },
  { num: '24/7', label: 'Support', icon: '🕐' },
];

const FEATURES = [
  { icon: '📋', title: 'Smart Scheduling', desc: 'Real-time availability with conflict detection and working-hour validation.' },
  { icon: '🔒', title: 'Secure Platform', desc: 'Enterprise-grade JWT authentication with role-based access control.' },
  { icon: '📊', title: 'Analytics Dashboard', desc: 'Interactive charts and insights for admins to track appointments.' },
  { icon: '🔔', title: 'Live Updates', desc: 'Auto-refreshing dashboards with 30-second polling intervals.' },
  { icon: '🌙', title: 'Dark Mode', desc: 'Beautiful dark theme that adapts to your system preferences.' },
  { icon: '📱', title: 'Fully Responsive', desc: 'Works flawlessly on desktop, tablet, and mobile devices.' },
];

const Landing = () => (
  <div className="min-h-screen bg-white dark:bg-[#0B1120]">
    {/* Navbar */}
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-[#0B1120]/80 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <span className="font-bold text-lg text-slate-900 dark:text-white tracking-tight">MediSync</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/signin" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors px-3 py-2">Sign in</Link>
          <Link to="/signup" className="btn-primary text-sm !py-2 !px-5">Get started</Link>
        </div>
      </div>
    </nav>

    {/* Hero */}
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-blue-50/50 to-transparent dark:from-blue-950/20 dark:to-transparent" />
      <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-gradient-to-br from-blue-400/10 to-cyan-400/10 rounded-full blur-[100px]" />
      <div className="absolute -bottom-20 -left-20 w-[400px] h-[400px] bg-gradient-to-tr from-cyan-400/10 to-blue-400/5 rounded-full blur-[80px]" />

      <div className="max-w-6xl mx-auto px-6 pt-20 pb-28 relative z-10">
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/50 rounded-full px-4 py-1.5 mb-6">
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse-soft" />
            <span className="text-xs font-semibold text-blue-700 dark:text-blue-300">Accepting new patients</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white leading-[1.1] tracking-tight mb-5">
            Healthcare,{' '}<span className="gradient-text">reimagined</span>
          </h1>
          <p className="text-lg text-slate-500 dark:text-slate-400 mb-8 max-w-lg mx-auto leading-relaxed">
            The modern platform for booking appointments, managing schedules, and tracking your health journey — all in one place.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/signup" className="btn-primary text-base !px-8 !py-3.5">Get started free</Link>
            <Link to="/signin" className="btn-secondary text-base !px-8 !py-3.5">Sign in</Link>
          </div>
        </div>

        {/* Preview card */}
        <div className="mt-16 max-w-lg mx-auto">
          <div className="card p-6 animate-fade-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Today's Schedule</h3>
              <span className="text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-full">3 appointments</span>
            </div>
            {[
              { name: 'Dr. Sarah Johnson', spec: 'Cardiology', time: '9:00 AM', color: 'from-blue-500 to-blue-600' },
              { name: 'Dr. Michael Chen', spec: 'Neurology', time: '11:30 AM', color: 'from-cyan-500 to-teal-500' },
              { name: 'Dr. Priya Sharma', spec: 'Orthopedics', time: '2:00 PM', color: 'from-violet-500 to-purple-500' },
            ].map((d, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl mb-2 last:mb-0 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors">
                <div className={`w-10 h-10 bg-gradient-to-br ${d.color} rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-lg flex-shrink-0`}>
                  {d.name.split(' ')[1]?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-slate-800 dark:text-white truncate">{d.name}</p>
                  <p className="text-[11px] text-slate-400">{d.spec}</p>
                </div>
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-1 rounded-lg flex-shrink-0">{d.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>

    {/* Stats */}
    <section className="bg-slate-50 dark:bg-[#111827] border-y border-slate-100 dark:border-slate-800 py-12">
      <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        {STATS.map(s => (
          <div key={s.label}>
            <div className="text-2xl mb-1">{s.icon}</div>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{s.num}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{s.label}</p>
          </div>
        ))}
      </div>
    </section>

    {/* Features */}
    <section className="py-24 dark:bg-[#0B1120]">
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-3xl font-bold text-center text-slate-900 dark:text-white mb-3">Built for modern healthcare</h2>
        <p className="text-center text-slate-500 dark:text-slate-400 mb-14 max-w-md mx-auto">Everything you need, nothing you don't.</p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 stagger-list">
          {FEATURES.map(f => (
            <div key={f.title} className="card-hover p-7 animate-fade-up">
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-950/30 rounded-xl flex items-center justify-center mb-4 text-2xl">{f.icon}</div>
              <h3 className="text-[15px] font-bold text-slate-900 dark:text-white mb-2">{f.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* CTA */}
    <section className="py-20 dark:bg-[#0B1120]">
      <div className="max-w-3xl mx-auto px-6">
        <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-3xl p-10 md:p-14 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
          <h2 className="text-3xl font-bold text-white mb-3 relative z-10">Ready to get started?</h2>
          <p className="text-blue-100 mb-8 max-w-md mx-auto relative z-10">Join our platform and take control of your healthcare journey today.</p>
          <Link to="/signup" className="inline-block bg-white text-blue-700 font-bold px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-all hover:scale-105 shadow-xl relative z-10">
            Create free account
          </Link>
        </div>
      </div>
    </section>

    {/* Footer */}
    <footer className="bg-slate-50 dark:bg-[#111827] border-t border-slate-100 dark:border-slate-800 py-8">
      <div className="max-w-6xl mx-auto px-6 text-center text-xs text-slate-400 dark:text-slate-500">
        © {new Date().getFullYear()} MediSync Healthcare. Built by Kunwar, Sahil & Darshan.
      </div>
    </footer>
  </div>
);

export default Landing;
