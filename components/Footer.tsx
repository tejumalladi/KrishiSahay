
import React from 'react';
import { Mail, Phone, MapPin, Facebook, Twitter, Instagram } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer id="contact" className="bg-blue-950 text-blue-300 py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-16">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center space-x-3 mb-8">
              <img 
                src="logo.png" 
                alt="KrishiSahay Logo" 
                className="h-12 w-auto brightness-0 invert opacity-90" 
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <span className="text-2xl font-bold text-white logo-font tracking-tight">Krishi<span className="text-green-400">Sahay</span></span>
            </div>
            <p className="text-sm leading-relaxed font-medium">
              We are committed to empowering every Indian farmer with the world's most advanced AI technology for a more prosperous future.
            </p>
          </div>

          <div>
            <h4 className="text-white font-black mb-8 uppercase tracking-widest text-[10px]">Quick Links</h4>
            <ul className="space-y-4 text-sm font-bold">
              <li><a href="#" className="hover:text-green-400 transition-colors">Home</a></li>
              <li><a href="#about" className="hover:text-green-400 transition-colors">About Us</a></li>
              <li><a href="#services" className="hover:text-green-400 transition-colors">Services</a></li>
              <li><a href="#" className="hover:text-green-400 transition-colors">AI Diagnostics</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-black mb-8 uppercase tracking-widest text-[10px]">Get In Touch</h4>
            <ul className="space-y-4 text-sm font-bold">
              <li className="flex items-center gap-3"><Mail className="w-4 h-4 text-green-400" /> hello@krishisahay.ai</li>
              <li className="flex items-center gap-3"><Phone className="w-4 h-4 text-green-400" /> +91 800-GROW-AI</li>
              <li className="flex items-center gap-3 text-left"><MapPin className="w-4 h-4 text-green-400" /> Agri-Tech Hub, Bangalore, India</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-black mb-8 uppercase tracking-widest text-[10px]">Community</h4>
            <div className="flex gap-4 mb-10">
              <a href="#" className="w-12 h-12 rounded-xl bg-blue-900/50 flex items-center justify-center hover:bg-green-600 hover:text-white transition-all border border-blue-800"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="w-12 h-12 rounded-xl bg-blue-900/50 flex items-center justify-center hover:bg-green-600 hover:text-white transition-all border border-blue-800"><Twitter className="w-5 h-5" /></a>
              <a href="#" className="w-12 h-12 rounded-xl bg-blue-900/50 flex items-center justify-center hover:bg-green-600 hover:text-white transition-all border border-blue-800"><Instagram className="w-5 h-5" /></a>
            </div>
            <div className="">
              <p className="text-[10px] font-black uppercase tracking-widest mb-3">Newsletter</p>
              <div className="flex">
                <input type="email" placeholder="Your email" className="bg-blue-900/30 border border-blue-800 rounded-l-xl px-4 py-3 text-sm focus:ring-1 focus:ring-green-500 outline-none w-full text-white" />
                <button className="bg-green-600 text-blue-950 px-6 py-3 rounded-r-xl font-bold hover:bg-green-500 transition-colors">Join</button>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-20 pt-10 border-t border-blue-900 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-blue-500">
          <p>© {new Date().getFullYear()} KrishiSahay. Designed for the Future of Bharat.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
