
import React, { useState, useEffect } from 'react';
import Home from './components/Home';
import Features from './components/Features';
import ChatInterface from './components/ChatInterface';
import Signup from './components/Signup';
import { Home as HomeIcon, MessageCircle, Grid, Info, User, Phone, MapPin, Sprout, Droplets, Languages, LogOut, ChevronRight, Settings } from 'lucide-react';
import { UserData } from './types';

type Screen = 'home' | 'chat' | 'services' | 'info';

const App: React.FC = () => {
  const [activeScreen, setActiveScreen] = useState<Screen>('home');
  const [selectedPrompt, setSelectedPrompt] = useState<string | undefined>();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('krishi_user');
    if (savedUser) {
      setUserData(JSON.parse(savedUser));
    }
    setIsInitialized(true);
  }, []);

  const handleSignupComplete = (data: UserData) => {
    localStorage.setItem('krishi_user', JSON.stringify(data));
    setUserData(data);
  };

  const handleUpdateUser = (updatedData: UserData) => {
    localStorage.setItem('krishi_user', JSON.stringify(updatedData));
    setUserData(updatedData);
  };

  const handleFeatureSelect = (prompt: string) => {
    setSelectedPrompt(prompt);
    setActiveScreen('chat');
  };

  if (!isInitialized) return null;

  if (!userData) {
    return <Signup onComplete={handleSignupComplete} />;
  }

  const renderScreen = () => {
    switch (activeScreen) {
      case 'home':
        return <Home user={userData} onNavigateToChat={() => setActiveScreen('chat')} />;
      case 'chat':
        return (
          <ChatInterface 
            initialPrompt={selectedPrompt} 
            onClearPrompt={() => setSelectedPrompt(undefined)} 
          />
        );
      case 'services':
        return <Features onSelectFeature={handleFeatureSelect} />;
      case 'info':
        return (
          <div className="flex-1 flex flex-col bg-slate-50/50 safe-top overflow-y-auto no-scrollbar">
            {/* Header */}
            <div className="p-8 pb-4 bg-white border-b border-slate-100">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-blue-900 rounded-[1.5rem] flex items-center justify-center text-white shadow-xl shadow-blue-900/20">
                  <User className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-blue-950">My Profile</h2>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-green-600">Verified Farmer</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6 pb-24">
              {/* Language Section */}
              <div className="space-y-3">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1 flex items-center gap-2">
                  <Languages className="w-3 h-3" /> App Language
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {(['English', 'Hindi', 'Telugu'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => handleUpdateUser({ ...userData, language: lang })}
                      className={`py-3 rounded-2xl font-bold text-xs border transition-all ${
                        userData.language === lang 
                          ? 'bg-blue-900 border-blue-900 text-white shadow-lg' 
                          : 'bg-white border-slate-100 text-slate-500 hover:border-blue-200'
                      }`}
                    >
                      {lang === 'Hindi' ? 'हिन्दी' : lang === 'Telugu' ? 'తెలుగు' : 'English'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Personal Info Group */}
              <div className="space-y-3">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Contact Details</h3>
                <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
                  <SettingRow icon={<User className="w-4 h-4 text-blue-600" />} label="Name" value={userData.name} />
                  <SettingRow icon={<Phone className="w-4 h-4 text-green-600" />} label="Phone" value={userData.phone} />
                  <SettingRow icon={<MapPin className="w-4 h-4 text-red-500" />} label="Location" value={`${userData.city}, ${userData.district}, ${userData.state}`} />
                </div>
              </div>

              {/* Farm Info Group */}
              <div className="space-y-3">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Farm Details</h3>
                <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm">
                  <SettingRow 
                    icon={<Sprout className="w-4 h-4 text-amber-600" />} 
                    label="Status" 
                    value={userData.status === 'Growing' ? 'Active Cultivation' : 'Planning Season'} 
                  />
                  {userData.status === 'Growing' && (
                    <SettingRow icon={<Sprout className="w-4 h-4 text-green-600" />} label="Main Crop" value={userData.crop} />
                  )}
                  <SettingRow 
                    icon={<Droplets className="w-4 h-4 text-blue-500" />} 
                    label="Water Source" 
                    value={userData.waterFacility || 'Rain-fed'} 
                  />
                </div>
              </div>

              {/* App Info */}
              <div className="pt-4 space-y-4">
                <div className="flex items-center justify-between px-2 text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                  <span>Version 2.0.4-Build</span>
                  <span>KrishiSahay Bharat</span>
                </div>
                
                <button 
                  onClick={() => {
                    if(confirm("Are you sure you want to sign out? This will clear all your farm data from this device.")) {
                      localStorage.removeItem('krishi_user');
                      window.location.reload();
                    }
                  }}
                  className="w-full p-5 bg-red-50 text-red-600 rounded-[2rem] font-black uppercase text-xs tracking-widest border border-red-100 flex items-center justify-center gap-3 active:scale-95 transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  Reset Account & Log Out
                </button>
              </div>
            </div>
          </div>
        );
      default:
        return <Home user={userData} onNavigateToChat={() => setActiveScreen('chat')} />;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden selection:bg-green-100">
      <main className="flex-1 overflow-y-auto no-scrollbar relative flex flex-col">
        {renderScreen()}
      </main>

      <nav className="bg-white border-t border-slate-100 safe-bottom app-shadow z-50">
        <div className="flex justify-around items-center px-4 py-3">
          <NavButton 
            isActive={activeScreen === 'home'} 
            onClick={() => setActiveScreen('home')} 
            icon={<HomeIcon className="w-6 h-6" />} 
            label="Home" 
          />
          <NavButton 
            isActive={activeScreen === 'chat'} 
            onClick={() => setActiveScreen('chat')} 
            icon={<MessageCircle className="w-6 h-6" />} 
            label="AI Chat" 
          />
          <NavButton 
            isActive={activeScreen === 'services'} 
            onClick={() => setActiveScreen('services')} 
            icon={<Grid className="w-6 h-6" />} 
            label="Services" 
          />
          <NavButton 
            isActive={activeScreen === 'info'} 
            onClick={() => setActiveScreen('info')} 
            icon={<Settings className="w-6 h-6" />} 
            label="Settings" 
          />
        </div>
      </nav>
    </div>
  );
};

interface NavButtonProps {
  isActive: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ isActive, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-all duration-300 active:scale-90 ${
      isActive ? 'text-green-600' : 'text-slate-400'
    }`}
  >
    <div className={`p-1 rounded-xl transition-colors ${isActive ? 'bg-green-50' : ''}`}>
      {icon}
    </div>
    <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
  </button>
);

interface SettingRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

const SettingRow: React.FC<SettingRowProps> = ({ icon, label, value }) => (
  <div className="flex items-center gap-4 p-5 border-b border-slate-50 last:border-0">
    <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center shrink-0">
      {icon}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-0.5">{label}</p>
      <p className="font-bold text-blue-900 text-sm truncate">{value}</p>
    </div>
    <ChevronRight className="w-4 h-4 text-slate-200" />
  </div>
);

export default App;
