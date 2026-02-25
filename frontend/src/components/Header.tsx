import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { Menu, X, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import LoginButton from './LoginButton';
import { useAuth } from '../hooks/useAuth';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Courses', to: '/courses' },
  { label: 'Consultations', to: '/book-consultation' },
  { label: 'Workshops', to: '/workshops' },
  { label: 'Blog', to: '/blog' },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-ivory/95 backdrop-blur-sm border-b border-gold-200 shadow-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/assets/generated/logo.dim_400x120.png"
              alt="SHRIMADHAV ASTROLOGY logo"
              className="h-10 lg:h-12 w-auto object-contain"
              onError={(e) => {
                const target = e.currentTarget;
                target.style.display = 'none';
                const sibling = target.nextElementSibling as HTMLElement;
                if (sibling) sibling.style.display = 'flex';
              }}
            />
            <div className="hidden items-center gap-2" style={{ display: 'none' }}>
              <Star className="w-6 h-6 text-gold fill-gold" />
              <div>
                <div className="font-heading font-bold text-charcoal text-sm leading-tight">SHRIMADHAV ASTROLOGY</div>
                <div className="text-warm-gray text-xs font-body">By Astrologer Nishant Madhav</div>
              </div>
            </div>
            <div className="hidden sm:block">
              <div className="font-heading font-bold text-charcoal text-base leading-tight">SHRIMADHAV ASTROLOGY</div>
              <div className="text-warm-gray text-xs font-body">By Astrologer Nishant Madhav</div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="font-body text-sm font-medium text-charcoal hover:text-gold transition-colors duration-200 relative group"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gold transition-all duration-200 group-hover:w-full" />
              </Link>
            ))}
            {isAuthenticated && (
              <Link
                to="/dashboard"
                className="font-body text-sm font-medium text-charcoal hover:text-gold transition-colors duration-200 relative group"
              >
                Dashboard
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gold transition-all duration-200 group-hover:w-full" />
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin"
                className="font-body text-sm font-medium text-saffron hover:text-saffron-dark transition-colors duration-200"
              >
                Admin
              </Link>
            )}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-3">
            <LoginButton />
            <Button
              onClick={() => navigate({ to: '/book-consultation' })}
              className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold text-sm px-5 py-2 rounded-full shadow-sm transition-all duration-200 hover:shadow-md"
            >
              Book Now
            </Button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="lg:hidden p-2 rounded-lg text-charcoal hover:bg-gold-50 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-ivory border-t border-gold-200 px-4 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="block font-body text-sm font-medium text-charcoal hover:text-gold py-2 border-b border-gold-100 last:border-0"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          {isAuthenticated && (
            <Link
              to="/dashboard"
              className="block font-body text-sm font-medium text-charcoal hover:text-gold py-2 border-b border-gold-100"
              onClick={() => setMobileOpen(false)}
            >
              Dashboard
            </Link>
          )}
          {isAdmin && (
            <Link
              to="/admin"
              className="block font-body text-sm font-medium text-saffron py-2 border-b border-gold-100"
              onClick={() => setMobileOpen(false)}
            >
              Admin Panel
            </Link>
          )}
          <div className="flex flex-col gap-2 pt-2">
            <LoginButton />
            <Button
              onClick={() => { navigate({ to: '/book-consultation' }); setMobileOpen(false); }}
              className="w-full bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
            >
              Book Now
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
