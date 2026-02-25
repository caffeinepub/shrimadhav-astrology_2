import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar, Users, CheckCircle, Loader2 } from 'lucide-react';
import CountdownTimer from '../components/CountdownTimer';
import { useGetUpcomingWorkshops, useRegisterForWorkshop } from '../hooks/useQueries';
import { useAuth } from '../hooks/useAuth';
import { openRazorpayModal } from '../utils/razorpay';
import { toast } from 'sonner';

export default function WorkshopsPage() {
  const { data: workshops, isLoading } = useGetUpcomingWorkshops();
  const { userProfile, isAuthenticated } = useAuth();
  const registerMutation = useRegisterForWorkshop();
  const [processingId, setProcessingId] = useState<string | null>(null);

  const handleRegister = async (workshopId: string, price: bigint, title: string) => {
    if (!isAuthenticated) {
      toast.error('Please log in to register for workshops.');
      return;
    }

    setProcessingId(workshopId);
    try {
      await openRazorpayModal({
        amount: Number(price) * 100,
        currency: 'INR',
        name: 'SHRIMADHAV ASTROLOGY',
        description: `Workshop: ${title}`,
        prefill: {
          name: userProfile?.name,
          email: userProfile?.email,
        },
        onSuccess: async () => {
          try {
            await registerMutation.mutateAsync(workshopId);
            toast.success('Successfully registered for the workshop!');
          } catch {
            toast.error('Payment succeeded but registration failed. Please contact support.');
          }
        },
        onFailure: () => {
          toast.error('Payment failed. Please try again.');
        },
      });
    } catch {
      toast.error('Could not initialize payment. Please try again.');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="bg-ivory min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gold-200 py-12 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <Badge className="bg-gold-100 text-gold-700 border-gold-200 font-body text-xs mb-3 px-3 py-1">
            Live Learning
          </Badge>
          <h1 className="font-heading font-bold text-4xl text-charcoal mb-3">
            Workshops & <span className="text-gold">Live Classes</span>
          </h1>
          <p className="font-body text-warm-gray max-w-xl mx-auto">
            Join live interactive sessions with Astrologer Nishant Madhav. Paid registrants get access to replays.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-2xl" />
            ))}
          </div>
        ) : !workshops || workshops.length === 0 ? (
          <div className="text-center py-16">
            <Calendar className="w-12 h-12 text-gold mx-auto mb-4" />
            <h3 className="font-heading font-semibold text-xl text-charcoal mb-2">No Upcoming Workshops</h3>
            <p className="font-body text-warm-gray">New workshops are being scheduled. Check back soon!</p>
          </div>
        ) : (
          <div className="space-y-5">
            {workshops.map((workshop) => {
              const isRegistered = userProfile?.purchasedWorkshops.includes(workshop.id) ?? false;
              const workshopDate = new Date(Number(workshop.date) / 1_000_000);
              const isProcessing = processingId === workshop.id;

              return (
                <Card key={workshop.id} className="border border-gold-200 bg-white shadow-card hover:shadow-card-hover transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-start gap-5">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className="bg-gold-100 text-gold-700 border-gold-200 text-xs font-body">
                            Live Workshop
                          </Badge>
                          {isRegistered && (
                            <Badge className="bg-green-100 text-green-700 border-0 text-xs">
                              <CheckCircle className="w-3 h-3 mr-1" /> Registered
                            </Badge>
                          )}
                        </div>
                        <h3 className="font-heading font-bold text-xl text-charcoal mb-2">{workshop.title}</h3>
                        <p className="font-body text-warm-gray text-sm mb-3 leading-relaxed">{workshop.description}</p>

                        <div className="flex items-center gap-4 text-xs text-warm-gray font-body">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-gold" />
                            {workshopDate.toLocaleDateString('en-IN', {
                              weekday: 'short',
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-gold" />
                            {workshop.registeredUsers.length} registered
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-start lg:items-end gap-4">
                        <CountdownTimer targetDate={workshopDate} />

                        <div className="text-right">
                          <div className="font-heading font-bold text-2xl text-charcoal">
                            ₹{Number(workshop.price).toLocaleString('en-IN')}
                          </div>
                        </div>

                        {isRegistered ? (
                          <Button
                            disabled
                            className="bg-green-100 text-green-700 font-heading font-semibold rounded-full cursor-default"
                          >
                            <CheckCircle className="w-4 h-4 mr-2" /> Registered
                          </Button>
                        ) : (
                          <Button
                            onClick={() => handleRegister(workshop.id, workshop.price, workshop.title)}
                            disabled={isProcessing}
                            className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
                          >
                            {isProcessing ? (
                              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</>
                            ) : (
                              'Register Now'
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
