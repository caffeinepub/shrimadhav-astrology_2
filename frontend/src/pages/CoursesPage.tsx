import { useNavigate } from '@tanstack/react-router';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Lock, BookOpen, ChevronRight } from 'lucide-react';
import { useGetCourses } from '../hooks/useQueries';
import { useAuth } from '../hooks/useAuth';

export default function CoursesPage() {
  const { data: courses, isLoading } = useGetCourses();
  const { userProfile, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const publishedCourses = courses?.filter((c) => c.published) ?? [];

  return (
    <div className="bg-ivory min-h-screen">
      {/* Hero */}
      <div className="bg-white border-b border-gold-200 py-12 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <Badge className="bg-gold-100 text-gold-700 border-gold-200 font-body text-xs mb-3 px-3 py-1">
            Learn Vedic Astrology
          </Badge>
          <h1 className="font-heading font-bold text-4xl text-charcoal mb-3">
            Our <span className="text-gold">Courses</span>
          </h1>
          <p className="font-body text-warm-gray max-w-xl mx-auto">
            Comprehensive Vedic astrology courses designed for all levels — from beginners to advanced practitioners.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        ) : publishedCourses.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="w-12 h-12 text-gold mx-auto mb-4" />
            <h3 className="font-heading font-semibold text-xl text-charcoal mb-2">Courses Coming Soon</h3>
            <p className="font-body text-warm-gray">New courses are being prepared. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedCourses.map((course) => {
              const isEnrolled = userProfile?.enrolledCourses.includes(course.id);
              return (
                <Card
                  key={course.id}
                  className="border border-gold-200 hover:border-gold hover:shadow-card-hover transition-all duration-300 bg-white group"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-gold-100 flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-gold" />
                      </div>
                      {isEnrolled && (
                        <Badge className="bg-green-100 text-green-700 border-0 text-xs">Enrolled</Badge>
                      )}
                    </div>
                    <h3 className="font-heading font-semibold text-lg text-charcoal mb-2 leading-tight">{course.title}</h3>
                    <p className="font-body text-sm text-warm-gray mb-4 leading-relaxed line-clamp-3">{course.description}</p>

                    <div className="flex items-center gap-2 text-xs text-warm-gray font-body mb-4">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{course.modules.length} modules</span>
                      <span>·</span>
                      <span>{course.modules.reduce((acc, m) => acc + m.lessons.length, 0)} lessons</span>
                    </div>

                    <div className="mb-4">
                      <div className="font-heading font-bold text-2xl text-charcoal">
                        ₹{Number(course.price).toLocaleString('en-IN')}
                      </div>
                    </div>

                    {isEnrolled ? (
                      <Button
                        onClick={() => navigate({ to: '/courses/$courseId', params: { courseId: course.id } })}
                        className="w-full bg-gold hover:bg-gold-dark text-white font-heading font-semibold rounded-full"
                      >
                        Continue Learning <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    ) : (
                      <Button
                        onClick={() => navigate({ to: '/courses/$courseId', params: { courseId: course.id } })}
                        className="w-full bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
                      >
                        {isAuthenticated ? 'Enroll Now' : <><Lock className="w-3.5 h-3.5 mr-1" /> Login to Enroll</>}
                      </Button>
                    )}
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
