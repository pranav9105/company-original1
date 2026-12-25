import { useState, useEffect } from 'react';
import { 
  Award, 
  Phone, 
  Mail, 
  Layers, 
  ChevronRight, 
  Menu, 
  X,
  FileText,
  ShieldCheck,
  Building2,
  MapPin
} from 'lucide-react';
import DewLogo from './DewLogo';

interface NavbarProps {
  onOpenRfq: () => void;
}

export default function Navbar({ onOpenRfq }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'ABOUT', href: '#about' },
    { label: 'CAPABILITIES', href: '#capabilities' },
    { label: 'PRODUCTS', href: '#products' },
    { label: 'INFRASTRUCTURE', href: '#infrastructure' },
    { label: 'QUALITY', href: '#quality' },
    { label: 'CONTACT', href: '#contact' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full transition-all duration-300">
      {/* Top Information Bar - Premium, Discreet & Automotive */}
      <div className="bg-[#090c10] border-b border-[#181d26] text-[11px] text-zinc-400 py-1.5 px-4 hidden md:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between font-mono-tech">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-zinc-300 tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
              <span className="text-zinc-200 font-semibold">ISO 9001:2015</span> CERTIFIED PRECISION MACHINING
            </span>
            <span className="text-zinc-700">•</span>
            <span className="text-zinc-400 tracking-wide">
              Tier-1 Supplier
            </span>
            <span className="text-zinc-700">•</span>
            <a 
              href="https://maps.app.goo.gl/ygTLugRoxgVP5Xzw7"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-yellow-400 tracking-wide flex items-center gap-1 transition-colors"
              title="View Plant Location on Google Maps"
            >
              <MapPin className="w-3 h-3 text-yellow-500" />
              <span>Plot 218, Bhosari MIDC, Pune</span>
            </a>
          </div>

          <div className="flex items-center gap-4 text-zinc-400 text-[11px]">
            <a 
              href="tel:+919422028029" 
              className="hover:text-zinc-200 transition-colors flex items-center gap-1.5"
            >
              <Phone className="w-3 h-3 text-yellow-500" />
              <span>+91 9422028029</span>
            </a>
            <span className="text-zinc-800">|</span>
            <a 
              href="mailto:desaiengg1@gmail.com" 
              className="hover:text-zinc-200 transition-colors flex items-center gap-1.5"
            >
              <Mail className="w-3 h-3 text-yellow-500" />
              <span>desaiengg1@gmail.com</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className={`px-4 transition-all duration-300 ${
        isScrolled 
          ? 'bg-[#0c1017]/95 backdrop-blur-md border-b border-[#1c2331] shadow-2xl py-3' 
          : 'bg-transparent border-b border-white/5 py-3.5'
      }`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo & Brand Identity */}
          <a href="#" className="flex items-center gap-3 group">
            <div className="flex items-center justify-center p-1 bg-[#10141d]/90 border border-[#263042] group-hover:border-yellow-500 transition-colors shadow-sm">
              <DewLogo size="md" />
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-base sm:text-lg font-bold tracking-tight text-white font-heading">
                  DESAI ENGINEERING
                </span>
                <span className="text-[10px] uppercase font-mono-tech text-yellow-500 font-bold tracking-widest">
                  WORKS
                </span>
              </div>
              <p className="text-[10px] text-zinc-400 font-mono-tech tracking-wider uppercase">
                AUTOMOTIVE CNC &amp; TURNED COMPONENTS • PUNE
              </p>
            </div>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 text-xs font-medium">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="px-3.5 py-1.5 text-zinc-300 hover:text-white hover:bg-[#141822]/80 font-mono-tech uppercase tracking-wider text-[11px] transition-all"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Call to Action Button */}
          <div className="hidden sm:flex items-center gap-3">
            <button
              id="nav-instant-rfq-btn"
              onClick={onOpenRfq}
              className="flex items-center gap-2 px-5 py-2.5 rounded-none bg-yellow-500 hover:bg-yellow-400 text-black font-mono-tech font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 border border-yellow-400"
            >
              <span>ENQUIRE NOW</span>
              <ChevronRight className="w-3.5 h-3.5 text-black" />
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            id="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-none bg-[#141820] border border-[#252c3b] text-zinc-300 hover:text-white"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0d1016]/98 border-b border-[#222937] px-4 py-5 space-y-4 backdrop-blur-xl animate-fadeIn">
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between p-2.5 text-zinc-200 hover:bg-[#161b24] hover:text-yellow-400 text-xs font-mono-tech uppercase tracking-wider transition-colors border border-transparent hover:border-[#263042]"
              >
                <span>{link.label}</span>
                <ChevronRight className="w-4 h-4 text-zinc-500" />
              </a>
            ))}
          </div>

          <div className="pt-3 border-t border-[#1f2633] flex flex-col gap-3">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenRfq();
              }}
              className="w-full flex items-center justify-center gap-2 py-3 bg-yellow-500 hover:bg-yellow-400 text-black font-mono-tech font-bold text-xs uppercase tracking-wider shadow-lg border border-yellow-400"
            >
              <FileText className="w-4 h-4" />
              <span>REQUEST IMMEDIATE RFQ</span>
            </button>
            <div className="text-center font-mono-tech text-[11px] text-zinc-400">
              Bhosari MIDC, Pune, MH • ISO 9001:2015
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
