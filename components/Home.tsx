
import React from 'react';
import { Sparkles, Sun, TrendingUp, ChevronRight, Droplets, Wind, MapPin, CloudRain, Lightbulb } from 'lucide-react';
import { UserData } from '../types';

interface HomeProps {
  onNavigateToChat: () => void;
  user: UserData;
}

const Home: React.FC<HomeProps> = ({ onNavigateToChat, user }) => {
  const firstName = user.name.split(' ')[0];
  const isPlanning = user.status === 'Planning';

  return (
    <div className="flex-1 bg-stone-50 safe-top">
      {/* Mobile App Header */}
      <header className="p-6 pb-0">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-900 rounded-xl flex items-center justify-center text-white shadow-lg">
              <Sparkles className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-blue-950 logo-font">Krishi<span className="text-green-600">Sahay</span></h1>
          </div>
          <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border border-slate-100 shadow-sm">
            <MapPin className="w-3 h-3 text-red-500" />
            <span className="text-[9px] font-black text-slate-500 uppercase tracking-tight">{user.city}, {user.district}</span>
          </div>
        </div>

        {/* Hero Dashboard Card */}
        <div 
          onClick={onNavigateToChat}
          className={`bg-gradient-to-br ${isPlanning ? 'from-green-600 to-green-700' : 'from-blue-900 to-blue-800'} rounded-[2.5rem] p-6 text-white shadow-2xl relative overflow-hidden active:scale-[0.98] transition-all cursor-pointer`}
        >
          <div className="relative z-10">
            <h2 className="text-2xl font-black mb-1">Namaste, {firstName}!</h2>
            {isPlanning ? (
              <p className="text-green-50 text-xs font-medium mb-5 leading-relaxed">
                Ready to start farming? Let's find the best crops for your <span className="text-white font-bold">{user.waterFacility}</span> water source in <span className="text-white font-bold">{user.district}</span>.
              </p>
            ) : (
              <p className="text-blue-100 text-xs font-medium mb-5 leading-relaxed">
                Analyzing local conditions in <span className="text-white font-bold">{user.city}</span> for your <span className="text-green-400 font-bold">{user.crop}</span> crops.
              </p>
            )}
            <button className={`${isPlanning ? 'bg-white text-green-700' : 'bg-green-500 text-blue-950'} px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-lg`}>
              {isPlanning ? 'Get Crop Suggestions' : 'Start AI Consultation'}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full -ml-8 -mb-8 blur-2xl"></div>
        </div>
      </header>

      {/* Quick Stats Grid */}
      <section className="p-6 grid grid-cols-2 gap-4">
        <StatCard 
          icon={<Sun className="w-5 h-5 text-amber-500" />}
          label="Today's Weather"
          value="31°C"
          subValue="Partly Cloudy"
          bgColor="bg-white"
        />
        <StatCard 
          icon={<TrendingUp className="w-5 h-5 text-green-600" />}
          label="Market Rate"
          value="₹2,100"
          subValue={isPlanning ? "Top Regional Crop" : `${user.crop} / Qtl`}
          bgColor="bg-white"
        />
        <StatCard 
          icon={<CloudRain className="w-5 h-5 text-blue-500" />}
          label="Rain Forecast"
          value="10%"
          subValue="Isolated Showers"
          bgColor="bg-white"
        />
        <StatCard 
          icon={<Droplets className="w-5 h-5 text-slate-400" />}
          label="Water Status"
          value={user.waterFacility || 'Rain-fed'}
          subValue="Current Source"
          bgColor="bg-white"
        />
      </section>

      {/* Dynamic Insights */}
      <section className="px-6 pb-12">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4 ml-1">
          {isPlanning ? 'Discovery Tips' : 'Field Insights'}
        </h3>
        <div className="space-y-4">
          {isPlanning ? (
            <ActionTile 
              title="First-Time Guide"
              desc={`How to prepare your field for the upcoming ${user.district} season.`}
              icon={<Lightbulb className="w-5 h-5 text-amber-500" />}
            />
          ) : (
            <ActionTile 
              title="Localized Soil Tip"
              desc={`Typical ${user.district} soil needs phosphorus boost for ${user.crop}.`}
              icon="🌱"
            />
          )}
          <ActionTile 
            title="Regional Report"
            desc={`No outbreaks reported near ${user.city} this week.`}
            icon="🛡️"
          />
        </div>
      </section>
    </div>
  );
};

const StatCard = ({ icon, label, value, subValue, bgColor }: any) => (
  <div className={`${bgColor} p-4 rounded-[1.5rem] border border-slate-100 shadow-sm flex flex-col gap-2 active:scale-95 transition-all`}>
    <div className="flex items-center justify-between">
      {icon}
      <span className="text-[8px] font-black text-slate-400 uppercase tracking-wider">{label}</span>
    </div>
    <div>
      <div className="text-lg font-black text-blue-900">{value}</div>
      <div className="text-[8px] font-bold text-slate-400 uppercase leading-none truncate">{subValue}</div>
    </div>
  </div>
);

const ActionTile = ({ title, desc, icon }: any) => (
  <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 active:bg-slate-50 transition-colors">
    <div className="text-xl">{icon}</div>
    <div className="flex-1">
      <h4 className="text-xs font-black text-blue-950">{title}</h4>
      <p className="text-[10px] text-slate-500 font-medium leading-relaxed">{desc}</p>
    </div>
    <ChevronRight className="w-3 h-3 text-slate-300" />
  </div>
);

export default Home;
