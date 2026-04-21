import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-gray-800 text-white pt-16 pb-8">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-brand-yellow rounded-full flex items-center justify-center font-bold text-gray-800 text-sm">H</div>
            <span className="font-bold text-lg">HealthDesk</span>
          </div>
          <ul className="space-y-2 text-gray-400 text-sm">
            <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
            <li><Link to="/login" className="hover:text-white transition-colors">Log in</Link></li>
            <li><Link to="/register" className="hover:text-white transition-colors">Sign up</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4">Discover</h4>
          <ul className="space-y-2 text-gray-400 text-sm">
            <li className="hover:text-white cursor-pointer transition-colors">Find Doctors</li>
            <li className="hover:text-white cursor-pointer transition-colors">Browse Specialties</li>
            <li className="hover:text-white cursor-pointer transition-colors">Health Resources</li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4">For Providers</h4>
          <ul className="space-y-2 text-gray-400 text-sm">
            <li className="hover:text-white cursor-pointer transition-colors">List Your Practice</li>
            <li className="hover:text-white cursor-pointer transition-colors">Provider Dashboard</li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4">Support</h4>
          <ul className="space-y-2 text-gray-400 text-sm">
            <li className="hover:text-white cursor-pointer transition-colors">Help Center</li>
            <li className="hover:text-white cursor-pointer transition-colors">Contact Us</li>
            <li className="hover:text-white cursor-pointer transition-colors">Privacy Policy</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-700 pt-6 text-xs text-gray-500 flex flex-col md:flex-row justify-between items-center gap-4">
        <p>&copy; {new Date().getFullYear()} HealthDesk. All rights reserved.</p>
        <div className="flex gap-6">
          <span className="hover:text-white cursor-pointer">Terms</span>
          <span className="hover:text-white cursor-pointer">Privacy</span>
          <span className="hover:text-white cursor-pointer">Accessibility</span>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
