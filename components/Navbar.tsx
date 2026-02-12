
import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-blue-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex items-center">
            <div className="flex items-center gap-3">
              <img 
                src="logo.png" 
                alt="KrishiSahay Logo" 
                className="h-14 w-auto object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="flex flex-col">
                <span className="text-2xl font-bold tracking-tight text-blue-900 logo-font leading-tight">
                  Krishi<span className="text-green-600">Sahay</span>
                </span>
                <p className="text-[10px] uppercase tracking-widest text-blue-400 font-bold leading-none">
                  AI Agricultural Expert
                </p>
              </div>
            </div>
          </div>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#" className="text-sm font-bold text-blue-900 hover:text-green-600 transition-colors">Home</a>
            <a href="#about" className="text-sm font-bold text-blue-900 hover:text-green-600 transition-colors">About</a>
            <a href="#services" className="text-sm font-bold text-blue-900 hover:text-green-600 transition-colors">Services</a>
            <a href="#contact" className="text-sm font-bold text-blue-900 hover:text-green-600 transition-colors">Contact</a>
            <button className="bg-blue-900 text-white px-6 py-2.5 rounded-full text-sm font-bold shadow-lg shadow-blue-900/20 hover:bg-green-700 transition-all">
              Consult AI
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-blue-900 p-2">
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Links */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-blue-50 py-4 px-6 space-y-4 shadow-xl">
          <a href="#" className="block text-base font-bold text-blue-900">Home</a>
          <a href="#about" className="block text-base font-bold text-blue-900">About</a>
          <a href="#services" className="block text-base font-bold text-blue-900">Services</a>
          <a href="#contact" className="block text-base font-bold text-blue-900">Contact</a>
          <button className="w-full bg-blue-900 text-white px-5 py-3 rounded-xl text-base font-bold">
            Consult AI
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
