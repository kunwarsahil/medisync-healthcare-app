import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuthSession from '../hooks/useSession';

const AuthSignUpPage = () => {
  const [registrationData, setRegistrationData] = useState({ name: '', email: '', password: '', role: 'USER' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { handleSignUp } = useAuthSession();
  const navigateTo = useNavigate();

  const updateFormField = (fieldName) => (event) => setRegistrationData(prevData => ({ ...prevData, [fieldName]: event.target.value }));

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      await handleSignUp(registrationData);
      toast.success('Account created! Please sign in.');
      navigateTo('/signin');
    } catch (registrationError) {
      toast.error(registrationError.response?.data?.detail || 'Registration failed');
    } finally { setIsSubmitting(false); }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0B1120]">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-to-br from-blue-600 to-cyan-600 p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA4KSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3QgZmlsbD0idXJsKCNnKSIgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIvPjwvc3ZnPg==')] opacity-50" />
        <div className="relative z-10">
          <div className="flex items-center gap-2.5 mb-20">
            <div className="w-9 h-9 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
            </div>
            <span className="font-bold text-lg text-white">MediSync</span>
          </div>
          <h2 className="text-3xl font-bold text-white mb-4 leading-tight">Start your healthcare journey today</h2>
          <p className="text-blue-100 text-sm leading-relaxed max-w-sm">Create your account and instantly book appointments with top physicians.</p>
        </div>
        <p className="text-blue-200/60 text-xs relative z-10">© {new Date().getFullYear()} MediSync</p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-sm animate-fade-up">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
            </div>
            <span className="font-bold text-lg text-slate-900 dark:text-white">MediSync</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Create account</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">Fill in your details to get started</p>
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div><label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Full name</label><input type="text" value={registrationData.name} onChange={updateFormField('name')} required placeholder="Jane Doe" className="input-field" /></div>
            <div><label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email</label><input type="email" value={registrationData.email} onChange={updateFormField('email')} required placeholder="you@example.com" className="input-field" /></div>
            <div><label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Password</label><input type="password" value={registrationData.password} onChange={updateFormField('password')} required placeholder="Min 6 characters" className="input-field" /></div>
            <div><label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">I am a</label><select value={registrationData.role} onChange={updateFormField('role')} className="input-field"><option value="USER">Patient</option><option value="DOCTOR">Physician</option></select></div>
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full !py-3 text-sm disabled:opacity-60 disabled:cursor-not-allowed">{isSubmitting ? 'Creating account…' : 'Create account'}</button>
          </form>
          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">Already have an account?{' '}<Link to="/signin" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
};

export default AuthSignUpPage;
