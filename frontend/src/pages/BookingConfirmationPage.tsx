import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, Calendar, Mail, Phone, Video } from 'lucide-react';

export default function BookingConfirmationPage() {
  return (
    <div className="bg-ivory min-h-screen flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full">
        <Card className="border-2 border-gold-200 bg-white shadow-card-hover">
          <CardContent className="p-8 text-center">
            {/* Success Icon */}
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>

            <h1 className="font-heading font-bold text-2xl text-charcoal mb-2">
              Booking Confirmed! 🌟
            </h1>
            <p className="font-body text-warm-gray mb-6">
              Your consultation with Astrologer Nishant Madhav has been successfully booked.
            </p>

            {/* Details */}
            <div className="bg-gold-50 rounded-xl p-5 mb-6 text-left space-y-3">
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-gold flex-shrink-0" />
                <div>
                  <p className="font-body text-xs text-warm-gray">Appointment</p>
                  <p className="font-heading font-semibold text-charcoal text-sm">Details sent to your email</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Video className="w-4 h-4 text-gold flex-shrink-0" />
                <div>
                  <p className="font-body text-xs text-warm-gray">Meeting Link</p>
                  <p className="font-heading font-semibold text-charcoal text-sm">Google Meet / Zoom link will be shared via email</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-gold flex-shrink-0" />
                <div>
                  <p className="font-body text-xs text-warm-gray">Confirmation</p>
                  <p className="font-heading font-semibold text-charcoal text-sm">shrimadhavastrology@gmail.com</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-gold flex-shrink-0" />
                <div>
                  <p className="font-body text-xs text-warm-gray">Support</p>
                  <p className="font-heading font-semibold text-charcoal text-sm">8700810124</p>
                </div>
              </div>
            </div>

            <p className="font-body text-xs text-warm-gray mb-6">
              Please keep your birth details ready for the session. Astrologer Nishant Madhav will contact you shortly to confirm the meeting link.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                asChild
                className="flex-1 bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
              >
                <Link to="/dashboard">Go to Dashboard</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="flex-1 border-gold text-gold hover:bg-gold hover:text-white font-heading font-semibold rounded-full"
              >
                <Link to="/">Back to Home</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
