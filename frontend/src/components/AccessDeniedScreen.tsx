import { Link } from '@tanstack/react-router';
import { ShieldX, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AccessDeniedScreenProps {
  message?: string;
}

export default function AccessDeniedScreen({ message }: AccessDeniedScreenProps) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-gold-100 flex items-center justify-center mb-4">
        <ShieldX className="w-8 h-8 text-gold" />
      </div>
      <h2 className="font-heading font-bold text-2xl text-charcoal mb-2">Access Denied</h2>
      <p className="font-body text-warm-gray max-w-sm mb-6">
        {message || 'You do not have permission to access this page. Please log in or contact the administrator.'}
      </p>
      <Button asChild className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full">
        <Link to="/"><Home className="w-4 h-4 mr-2" /> Go Home</Link>
      </Button>
    </div>
  );
}
