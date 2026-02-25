import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Ban, X, Calendar, Clock, Loader2 } from 'lucide-react';
import { useGetAvailableSlots, useGetAllBookings, useCreateSlot, useBlockSlot, useCancelBooking } from '../../hooks/useQueries';
import { toast } from 'sonner';

function formatDateTime(timestamp: bigint): string {
  return new Date(Number(timestamp) / 1_000_000).toLocaleString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export default function AdminConsultationPage() {
  const { data: slots, isLoading: slotsLoading } = useGetAvailableSlots();
  const { data: bookings, isLoading: bookingsLoading } = useGetAllBookings();
  const createSlot = useCreateSlot();
  const blockSlot = useBlockSlot();
  const cancelBooking = useCancelBooking();

  const [showForm, setShowForm] = useState(false);
  const [slotDate, setSlotDate] = useState('');
  const [slotTime, setSlotTime] = useState('');
  const [slotDuration, setSlotDuration] = useState('60');

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotDate || !slotTime) return;

    const dateTimeMs = new Date(`${slotDate}T${slotTime}`).getTime();
    const dateTimeNs = BigInt(dateTimeMs) * BigInt(1_000_000);
    const id = `slot-${Date.now()}`;

    try {
      await createSlot.mutateAsync({
        id,
        date: dateTimeNs,
        duration: BigInt(slotDuration),
      });
      toast.success('Slot created successfully!');
      setShowForm(false);
      setSlotDate('');
      setSlotTime('');
    } catch {
      toast.error('Failed to create slot.');
    }
  };

  const handleBlockSlot = async (slotId: string) => {
    try {
      await blockSlot.mutateAsync(slotId);
      toast.success('Slot blocked.');
    } catch {
      toast.error('Failed to block slot.');
    }
  };

  const handleCancelBooking = async (slotId: string) => {
    try {
      await cancelBooking.mutateAsync(slotId);
      toast.success('Booking cancelled.');
    } catch {
      toast.error('Failed to cancel booking.');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading font-bold text-2xl text-charcoal">Consultation Management</h1>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
        >
          <Plus className="w-4 h-4 mr-1" /> Add Slot
        </Button>
      </div>

      {/* Create Slot Form */}
      {showForm && (
        <Card className="border border-gold-200 bg-white mb-6">
          <CardContent className="p-5">
            <h3 className="font-heading font-semibold text-charcoal mb-4">Create New Slot</h3>
            <form onSubmit={handleCreateSlot} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Label className="font-body text-sm text-charcoal">Date *</Label>
                <Input
                  type="date"
                  value={slotDate}
                  onChange={(e) => setSlotDate(e.target.value)}
                  className="mt-1 border-gold-200 font-body"
                  required
                />
              </div>
              <div>
                <Label className="font-body text-sm text-charcoal">Time *</Label>
                <Input
                  type="time"
                  value={slotTime}
                  onChange={(e) => setSlotTime(e.target.value)}
                  className="mt-1 border-gold-200 font-body"
                  required
                />
              </div>
              <div>
                <Label className="font-body text-sm text-charcoal">Duration (minutes)</Label>
                <select
                  value={slotDuration}
                  onChange={(e) => setSlotDuration(e.target.value)}
                  className="mt-1 w-full border border-gold-200 rounded-lg px-3 py-2 font-body text-sm text-charcoal focus:outline-none focus:border-gold"
                >
                  <option value="30">30 Minutes</option>
                  <option value="60">60 Minutes (1 Hour)</option>
                </select>
              </div>
              <div className="sm:col-span-3 flex gap-3">
                <Button
                  type="submit"
                  disabled={createSlot.isPending}
                  className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
                >
                  {createSlot.isPending ? <><Loader2 className="w-4 h-4 mr-1 animate-spin" /> Creating...</> : 'Create Slot'}
                </Button>
                <Button
                  type="button"
                  onClick={() => setShowForm(false)}
                  variant="outline"
                  className="border-gold text-gold hover:bg-gold hover:text-white font-heading rounded-full"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Slots List */}
      <Card className="border border-gold-200 bg-white mb-6">
        <div className="px-5 py-4 border-b border-gold-100 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gold" />
          <h2 className="font-heading font-semibold text-charcoal">All Slots</h2>
        </div>
        <CardContent className="p-0">
          {slotsLoading ? (
            <div className="p-5 space-y-2">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 rounded" />)}
            </div>
          ) : !slots || slots.length === 0 ? (
            <p className="font-body text-warm-gray text-sm text-center py-8">No slots created yet.</p>
          ) : (
            <div className="divide-y divide-gold-100">
              {slots.map((slot) => (
                <div key={slot.id} className="flex items-center justify-between px-5 py-3 hover:bg-gold-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <Clock className="w-4 h-4 text-gold flex-shrink-0" />
                    <div>
                      <p className="font-body text-sm text-charcoal font-medium">{formatDateTime(slot.date)}</p>
                      <p className="font-body text-xs text-warm-gray">{Number(slot.duration)} min</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {slot.bookedBy ? (
                      <Badge className="bg-saffron-100 text-saffron-700 border-0 text-xs">Booked</Badge>
                    ) : slot.isBlocked ? (
                      <Badge className="bg-red-100 text-red-700 border-0 text-xs">Blocked</Badge>
                    ) : (
                      <Badge className="bg-green-100 text-green-700 border-0 text-xs">Available</Badge>
                    )}
                    {!slot.isBlocked && !slot.bookedBy && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleBlockSlot(slot.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 text-xs font-heading"
                      >
                        <Ban className="w-3.5 h-3.5 mr-1" /> Block
                      </Button>
                    )}
                    {slot.bookedBy && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleCancelBooking(slot.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 text-xs font-heading"
                      >
                        <X className="w-3.5 h-3.5 mr-1" /> Cancel
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bookings List */}
      <Card className="border border-gold-200 bg-white">
        <div className="px-5 py-4 border-b border-gold-100">
          <h2 className="font-heading font-semibold text-charcoal">All Bookings</h2>
        </div>
        <CardContent className="p-0">
          {bookingsLoading ? (
            <div className="p-5 space-y-2">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 rounded" />)}
            </div>
          ) : !bookings || bookings.length === 0 ? (
            <p className="font-body text-warm-gray text-sm text-center py-8">No bookings yet.</p>
          ) : (
            <div className="divide-y divide-gold-100">
              {bookings.map((booking) => (
                <div key={booking.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="font-body text-sm text-charcoal font-medium">{booking.userId.substring(0, 30)}...</p>
                    <p className="font-body text-xs text-warm-gray">
                      Slot: {booking.slotId} · {new Date(Number(booking.createdAt) / 1_000_000).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleCancelBooking(booking.slotId)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 text-xs font-heading"
                  >
                    <X className="w-3.5 h-3.5 mr-1" /> Cancel
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
