import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Users, Download, Search, BookOpen, Calendar } from 'lucide-react';
import { useGetAllUsers } from '../../hooks/useQueries';
import { exportToCSV } from '../../utils/csvExport';

export default function AdminStudentsPage() {
  const { data: users, isLoading } = useGetAllUsers();
  const [search, setSearch] = useState('');

  const filteredUsers =
    users?.filter(
      (u) =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
    ) ?? [];

  const handleExport = () => {
    if (!users) return;
    const data = users.map((u) => ({
      Name: u.name,
      Email: u.email,
      Role: u.role,
      'Enrolled Courses': u.enrolledCourses.join('; '),
      'Purchased Workshops': u.purchasedWorkshops.join('; '),
      Joined: new Date(Number(u.createdAt) / 1_000_000).toLocaleDateString('en-IN'),
    }));
    exportToCSV(data, 'students-export.csv');
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading font-bold text-2xl text-charcoal">Student Management</h1>
        <Button
          onClick={handleExport}
          variant="outline"
          className="border-gold text-gold hover:bg-gold hover:text-white font-heading font-semibold rounded-full"
        >
          <Download className="w-4 h-4 mr-1" /> Export CSV
        </Button>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray" />
        <Input
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 border-gold-200 font-body"
        />
      </div>

      <Card className="border border-gold-200 bg-white">
        <div className="px-5 py-4 border-b border-gold-100 flex items-center gap-2">
          <Users className="w-4 h-4 text-gold" />
          <h2 className="font-heading font-semibold text-charcoal">
            All Students ({filteredUsers.length})
          </h2>
        </div>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-5 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-lg" />
              ))}
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-8 text-center">
              <Users className="w-10 h-10 text-gold mx-auto mb-3" />
              <p className="font-body text-warm-gray text-sm">
                {search ? 'No students match your search.' : 'No students registered yet.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gold-100">
              {filteredUsers.map((user) => (
                <div
                  key={user.principalId}
                  className="px-5 py-4 hover:bg-gold-50 transition-colors"
                >
                  <div className="flex items-start justify-between flex-wrap gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-heading font-semibold text-charcoal text-sm truncate">
                          {user.name}
                        </p>
                        <Badge
                          className={`text-xs border-0 flex-shrink-0 ${
                            user.role === 'admin'
                              ? 'bg-saffron-100 text-saffron-700'
                              : 'bg-gold-100 text-gold-700'
                          }`}
                        >
                          {user.role}
                        </Badge>
                      </div>
                      <p className="font-body text-xs text-warm-gray mb-2 truncate">{user.email}</p>
                      <div className="flex items-center gap-4 flex-wrap">
                        <div className="flex items-center gap-1 text-xs text-warm-gray font-body">
                          <BookOpen className="w-3 h-3 text-gold" />
                          {user.enrolledCourses.length} course
                          {user.enrolledCourses.length !== 1 ? 's' : ''}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-warm-gray font-body">
                          <Calendar className="w-3 h-3 text-gold" />
                          {user.purchasedWorkshops.length} workshop
                          {user.purchasedWorkshops.length !== 1 ? 's' : ''}
                        </div>
                        <div className="text-xs text-warm-gray font-body">
                          Joined:{' '}
                          {new Date(Number(user.createdAt) / 1_000_000).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                  {user.enrolledCourses.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {user.enrolledCourses.map((courseId) => (
                        <Badge
                          key={courseId}
                          variant="outline"
                          className="text-xs border-gold-200 text-gold-700 font-body"
                        >
                          {courseId}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
