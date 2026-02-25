import { useParams, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ChevronLeft, FileText, Lock, CheckCircle } from 'lucide-react';
import { useGetCourseById } from '../hooks/useQueries';
import { useAuth } from '../hooks/useAuth';
import AccessDeniedScreen from '../components/AccessDeniedScreen';
import { toast } from 'sonner';

export default function LessonViewerPage() {
  const { courseId, lessonId } = useParams({ from: '/courses/$courseId/lesson/$lessonId' });
  const { data: course, isLoading } = useGetCourseById(courseId);
  const { userProfile, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [completed, setCompleted] = useState(false);

  const isEnrolled = userProfile?.enrolledCourses.includes(courseId) ?? false;

  const lesson = course?.modules
    .flatMap((m) => m.lessons)
    .find((l) => l.id === lessonId);

  const canAccess = isEnrolled || (lesson?.isFree ?? false);

  useEffect(() => {
    if (!isLoading && course && lesson && !canAccess) {
      toast.error('Please purchase this course to unlock access.');
      navigate({ to: '/courses/$courseId', params: { courseId } });
    }
  }, [isLoading, course, lesson, canAccess, courseId, navigate]);

  if (!isAuthenticated) {
    return <AccessDeniedScreen message="Please log in to access course lessons." />;
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  if (!course || !lesson) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <h2 className="font-heading font-bold text-2xl text-charcoal">Lesson not found</h2>
        <Button
          className="mt-4 bg-saffron text-white rounded-full"
          onClick={() => navigate({ to: '/courses/$courseId', params: { courseId } })}
        >
          Back to Course
        </Button>
      </div>
    );
  }

  if (!canAccess) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <Lock className="w-12 h-12 text-gold mx-auto mb-4" />
        <h2 className="font-heading font-bold text-2xl text-charcoal mb-2">Lesson Locked</h2>
        <p className="font-body text-warm-gray mb-4">Please purchase this course to unlock access.</p>
        <Button
          className="bg-saffron text-white rounded-full"
          onClick={() => navigate({ to: '/courses/$courseId', params: { courseId } })}
        >
          View Course
        </Button>
      </div>
    );
  }

  const module = course.modules.find((m) => m.lessons.some((l) => l.id === lessonId));
  const allLessons = course.modules.flatMap((m) => m.lessons);
  const currentIdx = allLessons.findIndex((l) => l.id === lessonId);
  const nextLesson = allLessons[currentIdx + 1];

  return (
    <div className="bg-ivory min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gold-200 py-4 px-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <button
            onClick={() => navigate({ to: '/courses/$courseId', params: { courseId } })}
            className="flex items-center gap-1 text-sm text-warm-gray hover:text-gold font-body transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> {course.title}
          </button>
          <div className="flex items-center gap-2">
            {module && (
              <Badge className="bg-gold-100 text-gold-700 border-gold-200 text-xs font-body">{module.title}</Badge>
            )}
            {completed && (
              <Badge className="bg-green-100 text-green-700 border-0 text-xs">
                <CheckCircle className="w-3 h-3 mr-1" /> Completed
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="font-heading font-bold text-2xl text-charcoal mb-6">{lesson.title}</h1>

        {/* Video Embed */}
        {lesson.videoBlobId ? (
          <div className="relative w-full rounded-2xl overflow-hidden shadow-card bg-charcoal mb-6" style={{ paddingTop: '56.25%' }}>
            <iframe
              src={`https://player.vimeo.com/video/${lesson.videoBlobId}?badge=0&autopause=0&player_id=0&app_id=58479&dnt=1&byline=0&portrait=0&title=0`}
              className="absolute inset-0 w-full h-full"
              frameBorder="0"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              title={lesson.title}
            />
          </div>
        ) : (
          <div
            className="w-full rounded-2xl bg-gold-100 border-2 border-dashed border-gold-300 flex items-center justify-center mb-6"
            style={{ height: '360px' }}
          >
            <div className="text-center">
              <div className="text-4xl mb-2">🎬</div>
              <p className="font-body text-warm-gray text-sm">Video content will be available soon</p>
            </div>
          </div>
        )}

        {/* PDF Download */}
        {lesson.pdfBlobId && (
          <div className="flex items-center gap-3 p-4 rounded-xl border border-gold-200 bg-white mb-6">
            <FileText className="w-5 h-5 text-gold flex-shrink-0" />
            <div className="flex-1">
              <p className="font-heading font-semibold text-sm text-charcoal">Lesson PDF</p>
              <p className="font-body text-xs text-warm-gray">Download the lesson notes</p>
            </div>
            <Button
              asChild
              size="sm"
              variant="outline"
              className="border-gold text-gold hover:bg-gold hover:text-white rounded-full font-heading"
            >
              <a href={lesson.pdfBlobId} target="_blank" rel="noopener noreferrer">Download</a>
            </Button>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <Button
            onClick={() => {
              setCompleted(true);
              toast.success('Lesson marked as complete!');
            }}
            disabled={completed}
            variant="outline"
            className="border-green-300 text-green-700 hover:bg-green-50 font-heading font-semibold rounded-full"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            {completed ? 'Completed' : 'Mark as Complete'}
          </Button>

          {nextLesson && (
            <Button
              onClick={() => navigate({
                to: '/courses/$courseId/lesson/$lessonId',
                params: { courseId, lessonId: nextLesson.id },
              })}
              className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
            >
              Next Lesson →
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
