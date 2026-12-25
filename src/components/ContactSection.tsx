import React, { useState } from 'react';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Building2, 
  ShieldCheck, 
  Send, 
  CheckCircle2, 
  ExternalLink 
} from 'lucide-react';

export default function ContactSection() {
  const [inquirySent, setInquirySent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });

  const handleQuickContact = (e: React.FormEvent) => {
    e.preventDefault();
    setInquirySent(true);
    setTimeout(() => {
      setInquirySent(false);
      setForm({ name: '', email: '', phone: '', message: '' });
    }, 4000);
  };

  return (
    <section id="contact-location" className="py-16 px-4 bg-neutral-900/30 border-t border-neutral-800/80">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono-tech font-semibold mb-3">
            <Building2 className="w-3.5 h-3.5" />
            <span>Plant Location &amp; Engineering Contacts</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-heading">
            Connect With Our Pune Manufacturing Works
          </h2>
          <p className="text-sm text-neutral-400 mt-2">
            Schedule a technical plant audit, drop in for drawing feasibility reviews, or dispatch direct drawing packages to our manufacturing team.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Plant Address & Direct Contacts */}
          <div className="lg:col-span-6 space-y-6">
            
            <div className="p-6 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-4">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-heading">Manufacturing Works &amp; Registered Plant</h3>
                  <p className="text-sm text-neutral-300 mt-1 leading-relaxed">
                    <strong>Desai Engineering Works</strong><br />
                    Bhosari Industrial Area / MIDC, Pune - 411026<br />
                    Maharashtra, India
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-mono-tech text-amber-400">
                    <span>Pune Automotive Hub • 15 Mins from Chakan Auto Corridor</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-800/80 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono-tech">
                <div>
                  <div className="text-neutral-500 mb-1 flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-amber-400" />
                    <span>Technical &amp; RFQ Email:</span>
                  </div>
                  <a 
                    href="mailto:desaiengg1@gmail.com" 
                    className="text-white hover:text-amber-400 font-bold transition-colors"
                  >
                    desaiengg1@gmail.com
                  </a>
                </div>

                <div>
                  <div className="text-neutral-500 mb-1 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-amber-400" />
                    <span>Works Desk:</span>
                  </div>
                  <a href="tel:+919422028029" className="text-white font-bold hover:text-amber-400 transition-colors">
                    +91 9422028029
                  </a>
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-800/80 flex items-center justify-between text-xs font-mono-tech text-neutral-400">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-sky-400" />
                  <span>Production Shifts: 24/7 CNC Operations</span>
                </div>
                <span className="text-emerald-400 font-semibold">ISO 9001:2015</span>
              </div>
            </div>

            {/* Strategic Logistics Card */}
            <div className="p-6 rounded-2xl bg-neutral-950 border border-neutral-800">
              <h4 className="text-sm font-bold text-white font-heading mb-3">
                Automotive OEM Supply Chain Reach
              </h4>
              <ul className="space-y-2 text-xs text-neutral-400 font-mono-tech">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Direct daily JIT delivery to Pune, Pimpri &amp; Chakan industrial lines</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Corridor access to Talegaon, Ranjangaon &amp; Aurangabad auto clusters</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Seamless multi-modal containerized freight to JNPT Port, Navi Mumbai</span>
                </li>
              </ul>
            </div>

          </div>

          {/* Right: Quick Engineering Callback Form */}
          <div className="lg:col-span-6 p-6 sm:p-8 rounded-2xl bg-neutral-950 border border-neutral-800">
            <h3 className="text-lg font-bold text-white font-heading mb-2">
              Direct Engineering Inquiry
            </h3>
            <p className="text-xs text-neutral-400 mb-6">
              Have an urgent machining requirement, tooling query, or VMC job work need? Message our shop floor leadership directly.
            </p>

            {inquirySent ? (
              <div className="p-6 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <h4 className="text-sm font-bold text-white font-heading">Inquiry Received</h4>
                <p className="text-xs text-neutral-300">
                  Our plant manager will connect with you via phone / email within 2 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleQuickContact} className="space-y-4">
                <div>
                  <label className="block text-xs text-neutral-400 font-mono-tech mb-1">
                    Your Name
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Enter your name"
                    value={form.name}
                    onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-neutral-400 font-mono-tech mb-1">
                      Email
                    </label>
                    <input
                      required
                      type="email"
                      placeholder="name@company.com"
                      value={form.email}
                      onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-neutral-400 font-mono-tech mb-1">
                      Phone Number
                    </label>
                    <input
                      required
                      type="tel"
                      placeholder="+91 98220 XXXXX"
                      value={form.phone}
                      onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-neutral-400 font-mono-tech mb-1">
                    Brief Requirements / Part Description
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Tell us about the component, material, tolerance or annual requirement..."
                    value={form.message}
                    onChange={(e) => setForm(prev => ({ ...prev, message: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs tracking-wider transition-all shadow-md active:scale-98"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>TRANSMIT INQUIRY TO BHOSARI WORKS</span>
                </button>
              </form>
            )}

          </div>

        </div>

      </div>
    </section>
  );
}
