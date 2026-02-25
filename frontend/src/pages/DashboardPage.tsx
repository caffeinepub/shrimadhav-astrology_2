import { Link, useNavigate } from '@tanstack/react-router';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, Play, Video, Lock, User, Calendar } from 'lucide-react';
import { useGetCourses, useGetUpcomingWorkshops } from '../hooks/useQueries';
import { useAuth } from '../hooks/useAuth';
import AccessDeniedScreen from '../components/AccessDeniedScreen';

export default function DashboardPage() {
  const { isAuthenticated, userProfile, profileLoading } = useAuth();
  const { data: allCourses, isLoading: coursesLoading } = useGetCourses();
  const { data: workshops, isLoading: workshopsLoading } = useGetUpcomingWorkshops();
  const navigate = useNavigate();

  if (!isAuthenticated && !profileLoading) {
    return <AccessDeniedScreen message="Please log in to access your dashboard." />;
  }

  if (profileLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Skeleton className="h-8 w-48 mb-6" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  const enrolledCourseIds = userProfile?.enrolledCourses ?? [];
  const purchasedWorkshopIds = userProfile?.purchasedWorkshops ?? [];

  const enrolledCourses = allCourses?.filter((c) => enrolledCourseIds.includes(c.id)) ?? [];
  const registeredWorkshops = workshops?.filter((w) => purchasedWorkshopIds.includes(w.id)) ?? [];

  return (
    <div className="bg-ivory min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gold-200 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-full bg-gold-100 flex items-center justify-center">
              <User className="w-5 h-5 text-gold" />
            </div>
            <div>
              <h1 className="font-heading font-bold text-2xl text-charcoal">
                Welcome, {userProfile?.name ?? 'Student'}!
              </h1>
              <p className="font-body text-xs text-warm-gray">{userProfile?.email}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          <Card className="border border-gold-200 bg-white">
            <CardContent className="p-4 text-center">
              <div className="font-heading font-bold text-2xl text-gold">{enrolledCourseIds.length}</div>
              <div className="font-body text-xs text-warm-gray mt-1">Enrolled Courses</div>
            </CardContent>
          </Card>
          <Card className="border border-gold-200 bg-white">
            <CardContent className="p-4 text-center">
              <div className="font-heading font-bold text-2xl text-saffron">{purchasedWorkshopIds.length}</div>
              <div className="font-body text-xs text-warm-gray mt-1">Workshops</div>
            </CardContent>
          </Card>
          <Card className="border border-gold-200 bg-white col-span-2 sm:col-span-1">
            <CardContent className="p-4 text-center">
              <div className="font-heading font-bold text-2xl text-charcoal">
                {enrolledCourses.reduce((acc, c) => acc + c.modules.reduce((a, m) => a + m.lessons.length, 0), 0)}
              </div>
              <div className="font-body text-xs text-warm-gray mt-1">Total Lessons</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="courses">
          <TabsList className="bg-gold-50 border border-gold-200 mb-6">
            <TabsTrigger value="courses" className="font-heading font-semibold data-[state=active]:bg-white data-[state=active]:text-gold">
              My Courses
            </TabsTrigger>
            <TabsTrigger value="workshops" className="font-heading font-semibold data-[state=active]:bg-white data-[state=active]:text-gold">
              My Workshops
            </TabsTrigger>
          </TabsList>

          {/* My Courses Tab */}
          <TabsContent value="courses">
            {coursesLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
              </div>
            ) : enrolledCourses.length === 0 ? (
              <Card className="border border-gold-200 bg-white">
                <CardContent className="p-8 text-center">
                  <BookOpen className="w-10 h-10 text-gold mx-auto mb-3" />
                  <h3 className="font-heading font-semibold text-lg text-charcoal mb-2">No Courses Yet</h3>
                  <p className="font-body text-warm-gray text-sm mb-4">
                    You haven't enrolled in any courses yet. Explore our courses to get started.
                  </p>
                  <Button asChild className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full">
                    <Link to="/courses">Explore Courses</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {enrolledCourses.map((course) => {
                  const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
                  const firstLesson = course.modules[0]?.lessons[0];
                  return (
                    <Card key={course.id} className="border border-gold-200 bg-white hover:shadow-card-hover transition-all duration-300">
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between flex-wrap gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <BookOpen className="w-4 h-4 text-gold" />
                              <h3 className="font-heading font-semibold text-charcoal">{course.title}</h3>
                            </div>
                            <p className="font-body text-xs text-warm-gray mb-3">
                              {course.modules.length} modules · {totalLessons} lessons
                            </p>
                            <div className="flex items-center gap-2 mb-1">
                              <Progress value={0} className="flex-1 h-2" />
                              <span className="text-xs text-warm-gray font-body">0%</span>
                            </div>
                            <p className="text-xs text-warm-gray font-body">Start learning to track progress</p>
                          </div>
                          <div className="flex flex-col gap-2">
                            {firstLesson ? (
                              <Button
                                onClick={() => navigate({
                                  to: '/courses/$courseId/lesson/$lessonId',
                                  params: { courseId: course.id, lessonId: firstLesson.id },
                                })}
                                className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full text-sm"
                              >
                                <Play className="w-3.5 h-3.5 mr-1" /> Resume Lesson
                              </Button>
                            ) : (
                              <Button
                                onClick={() => navigate({ to: '/courses/$courseId', params: { courseId: course.id } })}
                                variant="outline"
                                className="border-gold text-gold hover:bg-gold hover:text-white font-heading font-semibold rounded-full text-sm"
                              >
                                View Course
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
          </TabsContent>

          {/* My Workshops Tab */}
          <TabsContent value="workshops">
            {workshopsLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
              </div>
            ) : registeredWorkshops.length === 0 ? (
              <Card className="border border-gold-200 bg-white">
                <CardContent className="p-8 text-center">
                  <Calendar className="w-10 h-10 text-gold mx-auto mb-3" />
                  <h3 className="font-heading font-semibold text-lg text-charcoal mb-2">No Workshops Yet</h3>
                  <p className="font-body text-warm-gray text-sm mb-4">
                    You haven't registered for any workshops yet.
                  </p>
                  <Button asChild className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full">
                    <Link to="/workshops">Browse Workshops</Link>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {registeredWorkshops.map((workshop) => {
                  const workshopDate = new Date(Number(workshop.date) / 1_000_000);
                  return (
                    <Card key={workshop.id} className="border border-gold-200 bg-white">
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between flex-wrap gap-4">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <Badge className="bg-green-100 text-green-700 border-0 text-xs">Registered</Badge>
                            </div>
                            <h3 className="font-heading font-semibold text-charcoal mb-1">{workshop.title}</h3>
                            <p className="font-body text-xs text-warm-gray">
                              {workshopDate.toLocaleDateString('en-IN', {
                                weekday: 'short',
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </p>
                          </div>
                          {workshop.replayVideoBlobId && (
                            <Button
                              asChild
                              className="bg-gold hover:bg-gold-dark text-white font-heading font-semibold rounded-full text-sm"
                            >
                              <a
                                href={`https://player.vimeo.com/video/${workshop.replayVideoBlobId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Video className="w-3.5 h-3.5 mr-1" /> Watch Replay
                              </a>
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Locked courses notice */}
        {allCourses && allCourses.filter(c => c.published && !enrolledCourseIds.includes(c.id)).length > 0 && (
          <div className="mt-8">
            <h3 className="font-heading font-semibold text-charcoal mb-4 flex items-center gap-2">
              <Lock className="w-4 h-4 text-warm-gray" /> Available Courses
            </h3>
            <div className="space-y-3">
              {allCourses.filter(c => c.published && !enrolledCourseIds.includes(c.id)).map((course) => (
                <Card key={course.id} className="border border-gold-100 bg-ivory">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Lock className="w-4 h-4 text-warm-gray" />
                      <div>
                        <p className="font-heading font-semibold text-sm text-charcoal">{course.title}</p>
                        <p className="font-body text-xs text-warm-gray">Please purchase this course to unlock access.</p>
                      </div>
                    </div>
                    <Button
                      asChild
                      size="sm"
                      className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full text-xs"
                    >
                      <Link to="/courses">Enroll</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
