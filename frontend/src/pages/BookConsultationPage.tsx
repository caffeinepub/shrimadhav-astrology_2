import { useState, useRef, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { ChevronLeft, ChevronRight, Clock, User, CheckCircle, Star } from 'lucide-react';
import { useGetAvailableSlots, useBookSlotGuest } from '../hooks/useQueries';
import { ConsultationSlot } from '../backend';
import { toast } from 'sonner';
import { openRazorpayModal } from '../utils/razorpay';

interface BookingFormData {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
  birthTime: string;
  birthPlace: string;
}

const DAYS_OF_WEEK = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function toIST(timestamp: bigint): Date {
  // Convert nanoseconds to ms
  return new Date(Number(timestamp) / 1_000_000);
}

function getDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function formatTimeIST(timestamp: bigint): string {
  const d = toIST(timestamp);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Kolkata',
  });
}

function formatSelectedDateLabel(year: number, month: number, day: number): string {
  const d = new Date(year, month, day);
  return d.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

function getSlotDateKey(timestamp: bigint): string {
  const d = toIST(timestamp);
  // Use IST date
  const ist = new Date(d.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  return `${ist.getFullYear()}-${String(ist.getMonth() + 1).padStart(2, '0')}-${String(ist.getDate()).padStart(2, '0')}`;
}

export default function BookConsultationPage() {
  const { data: slots, isLoading } = useGetAvailableSlots();
  const bookSlotGuest = useBookSlotGuest();
  const navigate = useNavigate();
  const formRef = useRef<HTMLDivElement>(null);

  const today = new Date();
  const [calendarYear, setCalendarYear] = useState(today.getFullYear());
  const [calendarMonth, setCalendarMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<ConsultationSlot | null>(null);
  const [step, setStep] = useState<'select' | 'form' | 'payment'>('select');
  const [isProcessing, setIsProcessing] = useState(false);
  const [form, setForm] = useState<BookingFormData>({
    name: '',
    email: '',
    phone: '',
    birthDate: '',
    birthTime: '',
    birthPlace: '',
  });

  // Build a map of dateKey -> slots (all slots, including booked/blocked)
  const allSlotsByDate = (slots ?? []).reduce<Record<string, ConsultationSlot[]>>((acc, slot) => {
    const key = getSlotDateKey(slot.date);
    if (!acc[key]) acc[key] = [];
    acc[key].push(slot);
    return acc;
  }, {});

  // Available (not blocked, not booked) slots by date
  const availableSlotsByDate = (slots ?? [])
    .filter((s) => !s.isBlocked && !s.bookedBy)
    .reduce<Record<string, ConsultationSlot[]>>((acc, slot) => {
      const key = getSlotDateKey(slot.date);
      if (!acc[key]) acc[key] = [];
      acc[key].push(slot);
      return acc;
    }, {});

  // Calendar grid
  const firstDayOfMonth = new Date(calendarYear, calendarMonth, 1).getDay();
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
  const todayKey = getDateKey(today);

  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfMonth; i++) calendarCells.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarCells.push(d);

  const handlePrevMonth = () => {
    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear((y) => y - 1);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear((y) => y + 1);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  };

  const handleDateClick = (day: number) => {
    const key = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDateKey(key);
    setSelectedSlot(null);
  };

  const handleSlotSelect = (slot: ConsultationSlot) => {
    setSelectedSlot(slot);
    // Scroll to form after a short delay
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const slotsForSelectedDate = selectedDateKey
    ? (allSlotsByDate[selectedDateKey] ?? []).sort((a, b) => Number(a.date) - Number(b.date))
    : [];

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('payment');
  };

  const handlePayment = async () => {
    if (!selectedSlot) return;
    const price = Number(selectedSlot.duration) === 60 ? 2100 : 1100;
    setIsProcessing(true);

    try {
      await openRazorpayModal({
        amount: price * 100,
        currency: 'INR',
        name: 'SHRIMADHAV ASTROLOGY',
        description: `${Number(selectedSlot.duration)}-Minute Consultation`,
        prefill: { name: form.name, email: form.email, contact: form.phone },
        onSuccess: async () => {
          try {
            const birthDetails = `${form.birthDate} ${form.birthTime} - ${form.birthPlace}`;
            await bookSlotGuest.mutateAsync({
              slotId: selectedSlot.id,
              name: form.name,
              email: form.email,
              phone: form.phone,
              birthDetails,
            });
            toast.success('Consultation booked successfully!');
            navigate({ to: '/booking-confirmation' });
          } catch {
            toast.error('Payment succeeded but booking failed. Please contact support.');
          }
        },
        onFailure: () => {
          toast.error('Payment failed. Please try again.');
        },
      });
    } catch {
      toast.error('Could not initialize payment. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const stepLabels = ['Select Slot', 'Your Details', 'Payment'];
  const stepKeys: Array<typeof step> = ['select', 'form', 'payment'];

  return (
    <div className="bg-ivory min-h-screen">
      {/* Page Header */}
      <div className="bg-white border-b border-gold-200 py-10 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <Badge className="bg-gold-100 text-gold-700 border-gold-200 font-body text-xs mb-3 px-3 py-1">
            Personal Guidance
          </Badge>
          <h1 className="font-heading font-bold text-3xl text-charcoal mb-2">
            Book a <span className="text-gold">Consultation</span>
          </h1>
          <p className="font-body text-warm-gray">
            Select a date and time slot for your personalized astrology consultation.
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {stepLabels.map((label, i) => {
            const isActive = step === stepKeys[i];
            const isDone = stepKeys.indexOf(step) > i;
            return (
              <div key={label} className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-heading font-bold transition-colors ${
                  isDone ? 'bg-green-500 text-white' : isActive ? 'bg-saffron text-white' : 'bg-gold-100 text-warm-gray'
                }`}>
                  {isDone ? <CheckCircle className="w-4 h-4" /> : i + 1}
                </div>
                <span className={`text-xs font-body hidden sm:block ${isActive ? 'text-charcoal font-semibold' : 'text-warm-gray'}`}>
                  {label}
                </span>
                {i < 2 && <div className="w-8 h-px bg-gold-200" />}
              </div>
            );
          })}
        </div>

        {/* Step 1: Calendar + Slot Selection */}
        {step === 'select' && (
          <div className="space-y-6">
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-80 rounded-2xl" />
                <Skeleton className="h-48 rounded-2xl" />
              </div>
            ) : (
              <>
                {/* Calendar Card */}
                <Card className="border border-gold-200 bg-white shadow-sm rounded-2xl overflow-hidden">
                  <CardContent className="p-5 sm:p-6">
                    {/* Month Navigation */}
                    <div className="flex items-center justify-between mb-5">
                      <button
                        onClick={handlePrevMonth}
                        className="w-9 h-9 rounded-full border border-gold-200 flex items-center justify-center text-charcoal hover:bg-gold-50 hover:border-gold transition-all duration-200"
                        aria-label="Previous month"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <h2 className="font-heading font-bold text-charcoal text-lg">
                        {MONTH_NAMES[calendarMonth]} {calendarYear}
                      </h2>
                      <button
                        onClick={handleNextMonth}
                        className="w-9 h-9 rounded-full border border-gold-200 flex items-center justify-center text-charcoal hover:bg-gold-50 hover:border-gold transition-all duration-200"
                        aria-label="Next month"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Day Headers */}
                    <div className="grid grid-cols-7 mb-2">
                      {DAYS_OF_WEEK.map((d) => (
                        <div key={d} className="text-center text-xs font-body font-semibold text-warm-gray py-1">
                          {d}
                        </div>
                      ))}
                    </div>

                    {/* Calendar Grid */}
                    <div className="grid grid-cols-7 gap-y-1">
                      {calendarCells.map((day, idx) => {
                        if (day === null) {
                          return <div key={`empty-${idx}`} />;
                        }
                        const cellKey = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        const isToday = cellKey === todayKey;
                        const isSelected = cellKey === selectedDateKey;
                        const hasAvailableSlots = !!availableSlotsByDate[cellKey]?.length;
                        const hasAnySlots = !!allSlotsByDate[cellKey]?.length;
                        const isPast = new Date(calendarYear, calendarMonth, day) < new Date(today.getFullYear(), today.getMonth(), today.getDate());

                        return (
                          <div key={cellKey} className="flex items-center justify-center py-0.5">
                            <button
                              onClick={() => !isPast && handleDateClick(day)}
                              disabled={isPast}
                              className={`
                                w-9 h-9 rounded-full text-sm font-body font-medium transition-all duration-200 relative
                                ${isPast ? 'text-gold-200 cursor-not-allowed' : ''}
                                ${!isPast && !isSelected && !isToday ? 'text-charcoal hover:bg-gold-50' : ''}
                                ${isToday && !isSelected ? 'ring-2 ring-gold text-gold font-bold' : ''}
                                ${isSelected ? 'bg-saffron text-white font-bold shadow-sm' : ''}
                              `}
                              aria-label={`${day} ${MONTH_NAMES[calendarMonth]} ${calendarYear}`}
                            >
                              {day}
                              {/* Dot indicator for available slots */}
                              {hasAvailableSlots && !isSelected && !isPast && (
                                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-gold" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Legend */}
                    <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gold-100">
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded-full ring-2 ring-gold" />
                        <span className="text-xs font-body text-warm-gray">Today</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-saffron" />
                        <span className="text-xs font-body text-warm-gray">Selected</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-gold" />
                        <span className="text-xs font-body text-warm-gray">Has slots</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Time Slots Section */}
                {selectedDateKey && (
                  <Card className="border border-gold-200 bg-white shadow-sm rounded-2xl overflow-hidden">
                    <CardContent className="p-5 sm:p-6">
                      <div className="flex items-center gap-2 mb-1">
                        <Clock className="w-5 h-5 text-gold" />
                        <h3 className="font-heading font-bold text-charcoal text-lg">Select Time (IST)</h3>
                      </div>
                      <p className="font-body text-sm text-warm-gray mb-5">
                        Available slots for {formatSelectedDateLabel(
                          parseInt(selectedDateKey.split('-')[0]),
                          parseInt(selectedDateKey.split('-')[1]) - 1,
                          parseInt(selectedDateKey.split('-')[2])
                        )}
                      </p>

                      {slotsForSelectedDate.length === 0 ? (
                        <div className="text-center py-8">
                          <Star className="w-8 h-8 text-gold-200 mx-auto mb-2" />
                          <p className="font-body text-warm-gray text-sm">No slots available for this date.</p>
                          <p className="font-body text-warm-gray text-xs mt-1">Please select another date.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-3 gap-2 sm:gap-3">
                          {slotsForSelectedDate.map((slot) => {
                            const isBooked = slot.isBlocked || !!slot.bookedBy;
                            const isSlotSelected = selectedSlot?.id === slot.id;
                            return (
                              <button
                                key={slot.id}
                                onClick={() => !isBooked && handleSlotSelect(slot)}
                                disabled={isBooked}
                                className={`
                                  py-3 px-2 rounded-xl border text-sm font-body font-semibold transition-all duration-200
                                  ${isBooked
                                    ? 'bg-gray-50 border-gray-200 text-gray-300 cursor-not-allowed'
                                    : isSlotSelected
                                      ? 'bg-saffron border-saffron text-white shadow-sm'
                                      : 'bg-white border-gold-200 text-charcoal hover:border-gold hover:bg-gold-50'
                                  }
                                `}
                              >
                                {formatTimeIST(slot.date)}
                                {isBooked && (
                                  <span className="block text-xs font-normal text-gray-300 mt-0.5">Booked</span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Prompt if no date selected */}
                {!selectedDateKey && (
                  <div className="text-center py-4">
                    <p className="font-body text-warm-gray text-sm">
                      👆 Click on a date in the calendar to see available time slots.
                    </p>
                  </div>
                )}

                {/* Continue Button */}
                <div ref={formRef}>
                  <Button
                    onClick={() => setStep('form')}
                    disabled={!selectedSlot}
                    className="w-full bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full py-3 disabled:opacity-50"
                  >
                    Continue to Details
                  </Button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Step 2: Form */}
        {step === 'form' && (
          <form onSubmit={handleFormSubmit} className="space-y-5">
            <Card className="border border-gold-200 bg-white">
              <CardContent className="p-5">
                <h3 className="font-heading font-semibold text-charcoal mb-4 flex items-center gap-2">
                  <User className="w-4 h-4 text-gold" /> Your Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="font-body text-sm text-charcoal">Full Name *</Label>
                    <Input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your full name"
                      className="mt-1 border-gold-200 focus:border-gold font-body"
                      required
                    />
                  </div>
                  <div>
                    <Label className="font-body text-sm text-charcoal">Email *</Label>
                    <Input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="your@email.com"
                      className="mt-1 border-gold-200 focus:border-gold font-body"
                      required
                    />
                  </div>
                  <div>
                    <Label className="font-body text-sm text-charcoal">Phone *</Label>
                    <Input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="10-digit mobile number"
                      className="mt-1 border-gold-200 focus:border-gold font-body"
                      required
                    />
                  </div>
                  <div>
                    <Label className="font-body text-sm text-charcoal">Birth Date *</Label>
                    <Input
                      type="date"
                      value={form.birthDate}
                      onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                      className="mt-1 border-gold-200 focus:border-gold font-body"
                      required
                    />
                  </div>
                  <div>
                    <Label className="font-body text-sm text-charcoal">Birth Time *</Label>
                    <Input
                      type="time"
                      value={form.birthTime}
                      onChange={(e) => setForm({ ...form, birthTime: e.target.value })}
                      className="mt-1 border-gold-200 focus:border-gold font-body"
                      required
                    />
                  </div>
                  <div>
                    <Label className="font-body text-sm text-charcoal">Birth Place *</Label>
                    <Input
                      value={form.birthPlace}
                      onChange={(e) => setForm({ ...form, birthPlace: e.target.value })}
                      placeholder="City, State"
                      className="mt-1 border-gold-200 focus:border-gold font-body"
                      required
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {selectedSlot && (
              <Card className="border border-gold-200 bg-gold-50">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-heading font-semibold text-charcoal text-sm">Selected Slot</p>
                    <p className="font-body text-xs text-warm-gray">
                      {selectedDateKey && formatSelectedDateLabel(
                        parseInt(selectedDateKey.split('-')[0]),
                        parseInt(selectedDateKey.split('-')[1]) - 1,
                        parseInt(selectedDateKey.split('-')[2])
                      )} at {formatTimeIST(selectedSlot.date)} IST · {Number(selectedSlot.duration)} min
                    </p>
                  </div>
                  <p className="font-heading font-bold text-charcoal">
                    ₹{Number(selectedSlot.duration) === 60 ? '2,100' : '1,100'}
                  </p>
                </CardContent>
              </Card>
            )}

            <div className="flex gap-3">
              <Button
                type="button"
                onClick={() => setStep('select')}
                variant="outline"
                className="flex-1 border-gold text-gold hover:bg-gold hover:text-white font-heading font-semibold rounded-full"
              >
                Back
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
              >
                Continue to Payment
              </Button>
            </div>
          </form>
        )}

        {/* Step 3: Payment */}
        {step === 'payment' && selectedSlot && (
          <div className="space-y-5">
            <Card className="border border-gold-200 bg-white">
              <CardContent className="p-6">
                <h3 className="font-heading font-semibold text-charcoal mb-4">Order Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between font-body text-sm">
                    <span className="text-warm-gray">Session Type</span>
                    <span className="text-charcoal font-medium">
                      {Number(selectedSlot.duration) === 60 ? '1 Hour' : '30 Minute'} Consultation
                    </span>
                  </div>
                  <div className="flex justify-between font-body text-sm">
                    <span className="text-warm-gray">Date & Time</span>
                    <span className="text-charcoal font-medium">
                      {selectedDateKey && formatSelectedDateLabel(
                        parseInt(selectedDateKey.split('-')[0]),
                        parseInt(selectedDateKey.split('-')[1]) - 1,
                        parseInt(selectedDateKey.split('-')[2])
                      )} at {formatTimeIST(selectedSlot.date)} IST
                    </span>
                  </div>
                  <div className="flex justify-between font-body text-sm">
                    <span className="text-warm-gray">Name</span>
                    <span className="text-charcoal font-medium">{form.name}</span>
                  </div>
                  <div className="flex justify-between font-body text-sm">
                    <span className="text-warm-gray">Email</span>
                    <span className="text-charcoal font-medium">{form.email}</span>
                  </div>
                  <div className="border-t border-gold-200 pt-3 flex justify-between">
                    <span className="font-heading font-semibold text-charcoal">Total</span>
                    <span className="font-heading font-bold text-xl text-charcoal">
                      ₹{Number(selectedSlot.duration) === 60 ? '2,100' : '1,100'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-3">
              <Button
                onClick={() => setStep('form')}
                variant="outline"
                className="flex-1 border-gold text-gold hover:bg-gold hover:text-white font-heading font-semibold rounded-full"
              >
                Back
              </Button>
              <Button
                onClick={handlePayment}
                disabled={isProcessing}
                className="flex-1 bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
              >
                {isProcessing ? 'Processing...' : 'Pay Now'}
              </Button>
            </div>

            <p className="text-center text-xs text-warm-gray font-body">
              🔒 Secure payment powered by Razorpay
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
