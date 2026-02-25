import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, BookOpen, Calendar, TrendingUp } from 'lucide-react';
import { useGetAllUsers, useGetAllBookings, useGetCourses, useGetAllWorkshops } from '../../hooks/useQueries';

export default function AdminDashboardPage() {
  const { data: users, isLoading: usersLoading } = useGetAllUsers();
  const { data: bookings, isLoading: bookingsLoading } = useGetAllBookings();
  const { data: courses, isLoading: coursesLoading } = useGetCourses();
  const { data: workshops } = useGetAllWorkshops();

  const activeCourses = courses?.filter((c) => c.published).length ?? 0;
  const upcomingBookings = bookings?.filter((b) => {
    // All bookings are considered upcoming for simplicity
    return true;
  }).length ?? 0;

  // Estimate revenue from bookings (placeholder)
  const estimatedRevenue = (bookings?.length ?? 0) * 1600;

  const stats = [
    {
      label: 'Total Students',
      value: usersLoading ? '...' : (users?.length ?? 0),
      icon: Users,
      color: 'text-gold',
      bg: 'bg-gold-100',
    },
    {
      label: 'Total Bookings',
      value: bookingsLoading ? '...' : upcomingBookings,
      icon: Calendar,
      color: 'text-saffron',
      bg: 'bg-saffron-100',
    },
    {
      label: 'Active Courses',
      value: coursesLoading ? '...' : activeCourses,
      icon: BookOpen,
      color: 'text-gold',
      bg: 'bg-gold-100',
    },
    {
      label: 'Est. Revenue',
      value: `₹${estimatedRevenue.toLocaleString('en-IN')}`,
      icon: TrendingUp,
      color: 'text-saffron',
      bg: 'bg-saffron-100',
    },
  ];

  return (
    <div>
      <h1 className="font-heading font-bold text-2xl text-charcoal mb-6">Dashboard Overview</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="border border-gold-200 bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
              </div>
              <div className="font-heading font-bold text-2xl text-charcoal">{value}</div>
              <div className="font-body text-xs text-warm-gray mt-1">{label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Bookings */}
      <Card className="border border-gold-200 bg-white mb-6">
        <div className="px-5 py-4 border-b border-gold-100">
          <h2 className="font-heading font-semibold text-charcoal">Recent Bookings</h2>
        </div>
        <CardContent className="p-5">
          {bookingsLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 rounded" />)}
            </div>
          ) : !bookings || bookings.length === 0 ? (
            <p className="font-body text-warm-gray text-sm text-center py-4">No bookings yet.</p>
          ) : (
            <div className="space-y-2">
              {bookings.slice(0, 5).map((booking) => (
                <div key={booking.id} className="flex items-center justify-between py-2 border-b border-gold-50 last:border-0">
                  <div>
                    <p className="font-body text-sm text-charcoal font-medium">{booking.userId.substring(0, 20)}...</p>
                    <p className="font-body text-xs text-warm-gray">Slot: {booking.slotId}</p>
                  </div>
                  <p className="font-body text-xs text-warm-gray">
                    {new Date(Number(booking.createdAt) / 1_000_000).toLocaleDateString('en-IN')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Workshops Summary */}
      <Card className="border border-gold-200 bg-white">
        <div className="px-5 py-4 border-b border-gold-100">
          <h2 className="font-heading font-semibold text-charcoal">Workshops</h2>
        </div>
        <CardContent className="p-5">
          {!workshops || workshops.length === 0 ? (
            <p className="font-body text-warm-gray text-sm text-center py-4">No workshops created yet.</p>
          ) : (
            <div className="space-y-2">
              {workshops.slice(0, 5).map((w) => (
                <div key={w.id} className="flex items-center justify-between py-2 border-b border-gold-50 last:border-0">
                  <p className="font-body text-sm text-charcoal font-medium">{w.title}</p>
                  <span className="font-body text-xs text-warm-gray">{w.registeredUsers.length} registered</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
