import { ShieldCheck, Mail, Phone, MapPin, ArrowUp, ExternalLink, Globe } from 'lucide-react';
import DewLogo from './DewLogo';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#070a0e] border-t border-[#1c222c] text-zinc-400 text-xs">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-1 bg-[#10141d] border border-[#222a38] flex items-center justify-center">
                <DewLogo size="lg" />
              </div>
              <div>
                <span className="text-base font-bold text-white font-heading tracking-tight uppercase">
                  DESAI ENGINEERING WORKS
                </span>
                <p className="text-[10px] text-yellow-500 font-mono-tech uppercase tracking-wider font-semibold">
                  देसाई इंजिनिअरिंग वर्क्स • CNC MACHINED COMPONENTS
                </p>
              </div>
            </div>

            <p className="text-zinc-400 text-xs leading-relaxed max-w-sm">
              Manufacturing &amp; supply of precision CNC machined components. Situated in Bhosari MIDC, Pune. Reliable manufacturing partner for automotive powertrain, driveline, and precision industrial assemblies.
            </p>

            <div className="flex flex-wrap items-center gap-2 text-zinc-300 font-mono-tech text-[11px]">
              <span className="px-2.5 py-1 rounded-none bg-[#10141d] border border-[#1f2633] text-yellow-500 uppercase tracking-wider font-semibold">
                ISO 9001:2015
              </span>
              <span className="px-2.5 py-1 rounded-none bg-[#10141d] border border-[#1f2633] text-emerald-400 uppercase tracking-wider font-semibold">
                Bhosari MIDC, Pune
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-3 font-mono-tech">
            <h4 className="text-white font-bold font-heading text-sm uppercase tracking-wider">Navigation</h4>
            <ul className="space-y-2 text-[11px] uppercase tracking-wider">
              <li><a href="#hero" className="hover:text-yellow-400 transition-colors">Home</a></li>
              <li><a href="#about" className="hover:text-yellow-400 transition-colors">About Us</a></li>
              <li><a href="#capabilities" className="hover:text-yellow-400 transition-colors">Capabilities</a></li>
              <li><a href="#products" className="hover:text-yellow-400 transition-colors">Products Catalog</a></li>
              <li><a href="#infrastructure" className="hover:text-yellow-400 transition-colors">The Shop Floor</a></li>
              <li><a href="#quality" className="hover:text-yellow-400 transition-colors">Quality &amp; Metrology</a></li>
              <li><a href="#industries" className="hover:text-yellow-400 transition-colors">Automotive Applications</a></li>
              <li><a href="#contact" className="hover:text-yellow-400 transition-colors">Contact / RFQ</a></li>
            </ul>
          </div>

          {/* Automotive Components */}
          <div className="space-y-3 font-mono-tech">
            <h4 className="text-white font-bold font-heading text-sm uppercase tracking-wider">Components</h4>
            <ul className="space-y-2 text-[11px] uppercase tracking-wider">
              <li><a href="#products" className="hover:text-yellow-400 transition-colors">Speedo Body Adapters</a></li>
              <li><a href="#products" className="hover:text-yellow-400 transition-colors">Shift Rails &amp; Detents</a></li>
              <li><a href="#products" className="hover:text-yellow-400 transition-colors">Hub Sleeves</a></li>
              <li><a href="#products" className="hover:text-yellow-400 transition-colors">Gear Crank Shafts</a></li>
              <li><a href="#products" className="hover:text-yellow-400 transition-colors">Gear Drives &amp; Blanks</a></li>
              <li><a href="#products" className="hover:text-yellow-400 transition-colors">Damper Piston Rods</a></li>
            </ul>
          </div>

          {/* Plant Address & Links */}
          <div className="space-y-3">
            <h4 className="text-white font-bold font-heading text-sm uppercase tracking-wider">Pune Works &amp; Links</h4>
            <div className="space-y-2 text-xs text-zinc-400">
              <p className="font-semibold text-white uppercase font-mono-tech text-[11px]">Desai Engineering Works</p>
              <a
                href="https://maps.app.goo.gl/ygTLugRoxgVP5Xzw7"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-yellow-400 transition-colors"
                title="Open in Google Maps"
              >
                <p className="font-mono-tech text-[11px]">S-Block, Plot No. 218, MIDC Bhosari,</p>
                <p className="font-mono-tech text-[11px]">Pune - 411026, Maharashtra, India</p>
              </a>
              <p className="pt-2 text-white font-bold font-mono-tech text-[11px]">
                <a href="mailto:desaiengg1@gmail.com" className="hover:text-yellow-400">
                  desaiengg1@gmail.com
                </a>
              </p>
              <div className="text-zinc-300 font-mono-tech text-[11px] space-y-0.5">
                <div>Mob: <a href="tel:+919422028029" className="hover:text-yellow-400 text-white font-semibold">+91 9422028029</a></div>
                <div>Alt: <a href="tel:+917798139582" className="hover:text-yellow-400 text-zinc-300">+91 7798139582</a></div>
              </div>

              <div className="pt-2 flex flex-col gap-1.5 font-mono-tech text-[11px]">
                <a
                  href="https://maps.app.goo.gl/ygTLugRoxgVP5Xzw7"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-yellow-500 hover:text-yellow-400 flex items-center gap-1.5 uppercase tracking-wider font-semibold"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Google Maps Location</span>
                  <ExternalLink className="w-3 h-3" />
                </a>

                <a
                  href="https://www.linkedin.com/company/desai-engineering"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-300 hover:text-white flex items-center gap-1.5 uppercase tracking-wider"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>LinkedIn Corporate Page</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[#1c222c] bg-[#05070a] px-4 py-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-zinc-500 font-mono-tech text-[11px] text-center sm:text-left uppercase tracking-wider">
            © {new Date().getFullYear()} Desai Engineering. All rights reserved. Precision Engineering &amp; Automotive Components.
          </p>

          <div className="flex items-center gap-4">
            <span className="text-[11px] text-zinc-500 font-mono-tech uppercase tracking-wider">
              Official Website: desaiengineering.co.in
            </span>
            <button
              onClick={scrollToTop}
              className="p-2 rounded-none bg-[#141924] hover:bg-yellow-500 text-zinc-300 hover:text-black transition-colors flex items-center gap-1 font-mono-tech text-[11px] border border-[#222c3c] uppercase tracking-wider"
              title="Scroll to Top"
            >
              <span>TOP</span>
              <ArrowUp className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
