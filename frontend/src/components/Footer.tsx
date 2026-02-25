import { Link } from '@tanstack/react-router';
import { Phone, Mail, Heart } from 'lucide-react';
import { SiFacebook, SiInstagram, SiYoutube, SiX } from 'react-icons/si';
import { Star } from 'lucide-react';

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'Courses', to: '/courses' },
  { label: 'Consultations', to: '/book-consultation' },
  { label: 'Workshops', to: '/workshops' },
  { label: 'Blog', to: '/blog' },
  { label: 'Dashboard', to: '/dashboard' },
];

export default function Footer() {
  const year = new Date().getFullYear();
  const appId = encodeURIComponent(typeof window !== 'undefined' ? window.location.hostname : 'shrimadhav-astrology');

  return (
    <footer className="bg-charcoal text-ivory-dark">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Star className="w-5 h-5 text-gold fill-gold" />
              <span className="font-heading font-bold text-ivory text-lg">SHRIMADHAV ASTROLOGY</span>
            </div>
            <p className="text-sm text-gold-300 font-body mb-4">By Astrologer Nishant Madhav</p>
            <p className="text-sm text-ivory-dark/70 font-body leading-relaxed">
              Your trusted guide to cosmic wisdom, Vedic astrology, and spiritual transformation.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading font-semibold text-gold mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-ivory-dark/70 hover:text-gold transition-colors font-body"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-heading font-semibold text-gold mb-4 text-sm uppercase tracking-wider">Contact</h4>
            <div className="space-y-3">
              <a
                href="tel:8700810124"
                className="flex items-center gap-2 text-sm text-ivory-dark/70 hover:text-gold transition-colors font-body"
              >
                <Phone className="w-4 h-4 text-gold flex-shrink-0" />
                8700810124
              </a>
              <a
                href="mailto:shrimadhavastrology@gmail.com"
                className="flex items-center gap-2 text-sm text-ivory-dark/70 hover:text-gold transition-colors font-body"
              >
                <Mail className="w-4 h-4 text-gold flex-shrink-0" />
                shrimadhavastrology@gmail.com
              </a>
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-3 mt-5">
              <a href="#" aria-label="Facebook" className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center text-gold hover:bg-gold hover:text-charcoal transition-all duration-200">
                <SiFacebook className="w-4 h-4" />
              </a>
              <a href="#" aria-label="Instagram" className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center text-gold hover:bg-gold hover:text-charcoal transition-all duration-200">
                <SiInstagram className="w-4 h-4" />
              </a>
              <a href="#" aria-label="YouTube" className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center text-gold hover:bg-gold hover:text-charcoal transition-all duration-200">
                <SiYoutube className="w-4 h-4" />
              </a>
              <a href="#" aria-label="X (Twitter)" className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center text-gold hover:bg-gold hover:text-charcoal transition-all duration-200">
                <SiX className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-ivory/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-ivory-dark/50 font-body">
            © {year} SHRIMADHAV ASTROLOGY. All rights reserved.
          </p>
          <p className="text-xs text-ivory-dark/50 font-body flex items-center gap-1">
            Built with <Heart className="w-3 h-3 text-saffron fill-saffron" /> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold hover:text-gold-300 transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
