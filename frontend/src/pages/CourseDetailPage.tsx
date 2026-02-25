import { useParams, Link, useNavigate } from '@tanstack/react-router';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Lock, Play, FileText, ChevronLeft, BookOpen } from 'lucide-react';
import { useGetCourseById } from '../hooks/useQueries';
import { useAuth } from '../hooks/useAuth';

export default function CourseDetailPage() {
  const { courseId } = useParams({ from: '/courses/$courseId' });
  const { data: course, isLoading } = useGetCourseById(courseId);
  const { userProfile, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const isEnrolled = userProfile?.enrolledCourses.includes(courseId) ?? false;

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h2 className="font-heading font-bold text-2xl text-charcoal">Course not found</h2>
        <Button asChild className="mt-4 bg-saffron text-white rounded-full">
          <Link to="/courses">Back to Courses</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-ivory min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gold-200 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <Link to="/courses" className="flex items-center gap-1 text-sm text-warm-gray hover:text-gold font-body mb-4 transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back to Courses
          </Link>
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="font-heading font-bold text-3xl text-charcoal mb-2">{course.title}</h1>
              <p className="font-body text-warm-gray max-w-2xl">{course.description}</p>
            </div>
            <div className="text-right">
              <div className="font-heading font-bold text-3xl text-charcoal">
                ₹{Number(course.price).toLocaleString('en-IN')}
              </div>
              {isEnrolled ? (
                <Badge className="bg-green-100 text-green-700 border-0 mt-1">Enrolled</Badge>
              ) : (
                <Button
                  onClick={() => isAuthenticated
                    ? navigate({ to: '/book-consultation' })
                    : navigate({ to: '/dashboard' })
                  }
                  className="mt-2 bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
                >
                  {isAuthenticated ? 'Purchase Course' : 'Login to Enroll'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Curriculum */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <h2 className="font-heading font-semibold text-xl text-charcoal mb-5">Course Curriculum</h2>

        {course.modules.length === 0 ? (
          <Card className="border border-gold-200 bg-white">
            <CardContent className="p-8 text-center">
              <BookOpen className="w-10 h-10 text-gold mx-auto mb-3" />
              <p className="font-body text-warm-gray">Course content is being prepared. Check back soon!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {course.modules.map((module, mIdx) => (
              <Card key={module.id} className="border border-gold-200 bg-white">
                <div className="px-5 py-4 border-b border-gold-100 bg-gold-50">
                  <h3 className="font-heading font-semibold text-charcoal">
                    Module {mIdx + 1}: {module.title}
                  </h3>
                  <p className="text-xs text-warm-gray font-body mt-0.5">{module.lessons.length} lessons</p>
                </div>
                <div className="divide-y divide-gold-100">
                  {module.lessons.map((lesson) => {
                    const canAccess = isEnrolled || lesson.isFree;
                    return (
                      <div
                        key={lesson.id}
                        className="flex items-center justify-between px-5 py-3 hover:bg-gold-50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          {canAccess ? (
                            <Play className="w-4 h-4 text-gold flex-shrink-0" />
                          ) : (
                            <Lock className="w-4 h-4 text-warm-gray flex-shrink-0" />
                          )}
                          <span className={`font-body text-sm ${canAccess ? 'text-charcoal' : 'text-warm-gray'}`}>
                            {lesson.title}
                          </span>
                          {lesson.isFree && (
                            <Badge className="bg-green-100 text-green-700 border-0 text-xs">Free</Badge>
                          )}
                          {lesson.pdfBlobId && (
                            <FileText className="w-3.5 h-3.5 text-warm-gray" />
                          )}
                        </div>
                        {canAccess && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-gold hover:text-gold-dark hover:bg-gold-50 text-xs font-heading"
                            onClick={() => navigate({
                              to: '/courses/$courseId/lesson/$lessonId',
                              params: { courseId, lessonId: lesson.id },
                            })}
                          >
                            Watch
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>
        )}

        {!isEnrolled && (
          <Card className="mt-6 border-2 border-saffron bg-saffron-50">
            <CardContent className="p-5 flex items-center justify-between flex-wrap gap-4">
              <div>
                <p className="font-heading font-semibold text-charcoal">Ready to unlock full access?</p>
                <p className="font-body text-sm text-warm-gray">Please purchase this course to unlock access to all lessons.</p>
              </div>
              <Button
                onClick={() => navigate({ to: isAuthenticated ? '/book-consultation' : '/dashboard' })}
                className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
              >
                {isAuthenticated ? 'Purchase Now' : 'Login to Enroll'}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
