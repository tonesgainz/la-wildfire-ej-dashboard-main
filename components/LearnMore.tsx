import React from 'react';

const LearnMore: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 md:p-8 text-slate-300 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-orange-400 mb-2">Learn More</h1>
        <p className="text-slate-400">
          A quick reference for the environmental justice framing behind this dashboard.
        </p>
      </div>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-100">Project Thesis</h2>
        <p className="leading-relaxed">
          “The January 2025 Los Angeles wildfires intensified pre-existing environmental injustices by disproportionately
          exposing high-pollution-burden, high-asthma-risk, high-poverty, and high-housing-burden communities to toxic smoke
          and unequal recovery.”
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-100">Mike Davis (1999) — Malibu and Beyond</h2>
        <ul className="list-disc list-inside space-y-1">
          <li>Wildfire protection resources track wealth and political power, not exposure.</li>
          <li>Media and policy attention concentrate on affluent coastal fires, while inland working-class tracts wait for cleanup.</li>
          <li>Disaster response reproduces existing land-use inequalities and dispossession patterns.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-100">Schlanger (2025) — Urban Fire Toxicity</h2>
        <ul className="list-disc list-inside space-y-1">
          <li>Urban wildfires entrain plastics, metals, and consumer chemicals, making smoke unusually toxic.</li>
          <li>Post-fire particulate matter persists in homes and soils, demanding long-term remediation.</li>
          <li>Downwind exposure falls hardest on communities already facing elevated asthma and cardiovascular stress.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-100">Climate Gap Synthesis</h2>
        <ul className="list-disc list-inside space-y-1">
          <li>Exposure: higher pollution-burden tracts sat directly under January 2025 smoke plumes.</li>
          <li>Sensitivity: elevated asthma, PM2.5, and cardiovascular indicators increased health risk.</li>
          <li>Adaptive capacity: high poverty, rent burden, and unemployment limited recovery options.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-100">How CES Indicators Link to EJ Frameworks</h2>
        <ul className="list-disc list-inside space-y-1">
          <li><strong>Pollution Burden & PM2.5:</strong> baseline exposure that primes communities for severe smoke impacts.</li>
          <li><strong>Asthma & Cardiovascular Percentiles:</strong> sensitivity indicators showing who gets sick faster.</li>
          <li><strong>Poverty & Housing Burden:</strong> proxies for adaptive capacity and displacement risk.</li>
          <li><strong>Unemployment & Pop. Characteristics:</strong> markers of social vulnerability and recovery constraints.</li>
        </ul>
      </section>
    </div>
  );
};

export default LearnMore;
