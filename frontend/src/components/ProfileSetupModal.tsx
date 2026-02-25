import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Star } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useSaveCallerUserProfile } from '../hooks/useQueries';
import { UserRole } from '../backend';
import { toast } from 'sonner';

export default function ProfileSetupModal() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading, isFetched } = useGetCallerUserProfile();
  const saveProfile = useSaveCallerUserProfile();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const isAuthenticated = !!identity;
  const showModal = isAuthenticated && !isLoading && isFetched && userProfile === null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    if (!identity) return;

    try {
      await saveProfile.mutateAsync({
        principalId: identity.getPrincipal().toString(),
        name: name.trim(),
        email: email.trim(),
        role: UserRole.user,
        enrolledCourses: [],
        purchasedWorkshops: [],
        createdAt: BigInt(Date.now()) * BigInt(1_000_000),
      });
      toast.success('Profile created successfully! Welcome to SHRIMADHAV ASTROLOGY.');
    } catch {
      toast.error('Failed to save profile. Please try again.');
    }
  };

  return (
    <Dialog open={showModal}>
      <DialogContent className="sm:max-w-md bg-ivory border-gold-200" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <Star className="w-5 h-5 text-gold fill-gold" />
            <DialogTitle className="font-heading font-bold text-charcoal text-xl">Welcome!</DialogTitle>
          </div>
          <DialogDescription className="font-body text-warm-gray">
            Please complete your profile to get started with SHRIMADHAV ASTROLOGY.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <Label htmlFor="name" className="font-body font-medium text-charcoal">Full Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="mt-1 border-gold-200 focus:border-gold focus:ring-gold font-body"
              required
            />
          </div>
          <div>
            <Label htmlFor="email" className="font-body font-medium text-charcoal">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="mt-1 border-gold-200 focus:border-gold focus:ring-gold font-body"
              required
            />
          </div>
          <Button
            type="submit"
            disabled={saveProfile.isPending || !name.trim() || !email.trim()}
            className="w-full bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
          >
            {saveProfile.isPending ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
            ) : (
              'Complete Profile'
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
