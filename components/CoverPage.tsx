import React from 'react';
import { Flame, BarChart3, MessageSquare, Map, Filter, BookOpen } from 'lucide-react';

const CoverPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 md:p-8 text-slate-300">
      <h1 className="text-3xl md:text-4xl font-bold text-orange-500 mb-2">
        Burning Inequality: Environmental Justice and the 2025 Los Angeles Wildfires
      </h1>
      <p className="text-slate-400 mb-8">
        <strong className="text-slate-200">By: Anthony (Tony) Lo Ji Him</strong><br />
        University of California, Santa Barbara – Environmental Studies 116
      </p>

      {/* Thesis Box */}
      <div className="bg-slate-800/50 border-l-4 border-orange-500 p-6 rounded-r-lg mb-8">
        <h2 className="text-xl font-semibold text-orange-400 mb-3 flex items-center gap-2">
          <Flame className="w-5 h-5" />
          Project Thesis
        </h2>
        <p className="text-slate-300 leading-relaxed">
          The January 2025 Los Angeles wildfires intensified existing racialized and class-based environmental
          vulnerability. Communities already experiencing the highest CalEnviroScreen cumulative pollution burdens
          were also the most exposed to toxic urban wildfire smoke and the slowest to receive recovery resources.
          Structural inequality—not just the hazard itself—determined who suffered most.
        </p>
      </div>

      {/* About This Project */}
      <h2 className="text-xl font-semibold text-orange-400 mb-3 mt-8">About This Project</h2>
      <p className="text-slate-300 leading-relaxed mb-4">
        This project integrates spatial datasets with environmental justice analysis to visualize who was most
        exposed and least able to recover from the 2025 Palisades and Eaton Fires. It accompanies an 8–12 page
        analytical essay using evidence from course readings (Davis, Schlanger, Climate Gap lectures) and two
        empirical datasets:
      </p>
      <ul className="list-disc list-inside space-y-2 text-slate-300 mb-6 ml-2">
        <li><strong className="text-slate-200">CalEnviroScreen 4.0</strong> (OEHHA) – census-tract pollution burden & vulnerability</li>
        <li><strong className="text-slate-200">California Historic Fire Perimeters</strong> – January 2025 wildfire boundaries</li>
      </ul>
      <p className="text-slate-300 leading-relaxed">
        The interactive dashboard was built using Leaflet.js, Chart.js, and Turf.js, and deployed on Netlify.
      </p>

      {/* How to Use the Dashboard */}
      <h2 className="text-xl font-semibold text-orange-400 mb-4 mt-8">How to Use the Dashboard</h2>
      <div className="bg-slate-800/50 border-l-4 border-orange-500 p-6 rounded-r-lg space-y-4">
        <div className="flex items-start gap-3">
          <Filter className="w-5 h-5 text-orange-400 mt-0.5 shrink-0" />
          <p><strong className="text-slate-200">1. Filter Communities:</strong> Use the CES Score slider to highlight high-burden census tracts.</p>
        </div>
        <div className="flex items-start gap-3">
          <Map className="w-5 h-5 text-orange-400 mt-0.5 shrink-0" />
          <p><strong className="text-slate-200">2. Inspect Communities:</strong> Click map markers for poverty rates, asthma burden, and distance to nearest fire.</p>
        </div>
        <div className="flex items-start gap-3">
          <BarChart3 className="w-5 h-5 text-orange-400 mt-0.5 shrink-0" />
          <p><strong className="text-slate-200">3. Compare Risks:</strong> View automated charts showing "combined risk" (CES ÷ distance).</p>
        </div>
        <div className="flex items-start gap-3">
          <BookOpen className="w-5 h-5 text-orange-400 mt-0.5 shrink-0" />
          <p><strong className="text-slate-200">4. Read the Analysis:</strong> Open the "Analysis" tab for integrated essay-style findings.</p>
        </div>
        <div className="flex items-start gap-3">
          <MessageSquare className="w-5 h-5 text-orange-400 mt-0.5 shrink-0" />
          <p><strong className="text-slate-200">5. Use the Chatbot:</strong> Ask questions about data sources, interpretation, EJ theory, or fire exposure patterns. The chatbot is designed to explain visualizations, point to datasets, and summarize findings from the essay.</p>
        </div>
      </div>

      {/* Chatbot Instructions */}
      <h2 className="text-xl font-semibold text-orange-400 mb-3 mt-8">Chatbot Instructions</h2>
      <p className="text-slate-300 leading-relaxed mb-4">
        The integrated assistant supports user queries such as:
      </p>
      <ul className="list-disc list-inside space-y-2 text-slate-300 mb-4 ml-2">
        <li>"Which communities have the highest combined risk?"</li>
        <li>"Explain why Altadena shows higher vulnerability in the data."</li>
        <li>"Summarize the PM2.5 readings after the Eaton Fire."</li>
        <li>"Show me all tracts above 80 CES that are within 5 miles of a fire."</li>
      </ul>
      <p className="text-slate-300 leading-relaxed">
        It responds using the same evidence base as the analytical essay.
      </p>

      {/* Academic Context */}
      <h2 className="text-xl font-semibold text-orange-400 mb-3 mt-8">Academic Context</h2>
      <p className="text-slate-300 leading-relaxed">
        This project fulfills the ENV S 116 final assignment requirement by combining quantitative GIS analysis,
        course readings, and an environmental justice framework that interrogates inequitable exposure and recovery.
      </p>
    </div>
  );
};

export default CoverPage;
