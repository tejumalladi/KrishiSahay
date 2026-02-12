
import React from 'react';
import { Sprout, Droplets, Bug, ThermometerSun, ShoppingCart, TestTube2, ChevronRight } from 'lucide-react';
import { Feature } from '../types';

interface FeaturesProps {
  onSelectFeature: (prompt: string) => void;
}

const Features: React.FC<FeaturesProps> = ({ onSelectFeature }) => {
  const features: Feature[] = [
    {
      title: 'Crop Guidance',
      description: 'Which crops will thrive in your soil today?',
      icon: <Sprout className="w-6 h-6 text-green-600" />,
      prompt: "I'm planning my next planting season. Based on my location, what crops would you recommend for the best yield?"
    },
    {
      title: 'Soil Health',
      description: 'Simple ways to test and improve soil quality.',
      icon: <TestTube2 className="w-6 h-6 text-blue-700" />,
      prompt: "How can I improve my soil's nutrient balance naturally?"
    },
    {
      title: 'Pest Diagnosis',
      description: 'AI-guided multi-step pest identification.',
      icon: <Bug className="w-6 h-6 text-red-600" />,
      prompt: "GUIDED_PEST_DIAGNOSIS"
    },
    {
      title: 'Smart Irrigation',
      description: 'Modern, low-cost irrigation techniques.',
      icon: <Droplets className="w-6 h-6 text-blue-500" />,
      prompt: "What are some budget-friendly ways I can implement drip irrigation?"
    }
  ];

  return (
    <div className="flex-1 bg-white safe-top">
      <div className="p-6">
        <h2 className="text-3xl font-black text-blue-900 mb-2 logo-font">Our Services</h2>
        <p className="text-slate-500 font-medium mb-8">Expert tools to boost your farm productivity.</p>

        <div className="grid grid-cols-1 gap-4 pb-12">
          {features.map((feature, idx) => (
            <div 
              key={idx} 
              onClick={() => onSelectFeature(feature.prompt)}
              className="bg-slate-50 p-5 rounded-[2rem] flex items-center gap-5 border border-slate-100 active:scale-[0.98] transition-all cursor-pointer"
            >
              <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center flex-shrink-0">
                {feature.icon}
              </div>
              <div className="flex-1">
                <h3 className="font-black text-blue-950 text-base">{feature.title}</h3>
                <p className="text-xs text-slate-500 font-semibold">{feature.description}</p>
              </div>
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                <ChevronRight className="w-5 h-5 text-slate-300" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Features;
