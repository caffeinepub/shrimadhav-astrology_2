import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Plus, Trash2, Lock, Unlock, BookOpen, Loader2, ChevronDown, ChevronRight } from 'lucide-react';
import {
  useGetCourses,
  useCreateCourse,
  useUpdateCourse,
  useDeleteCourse,
  useAddModule,
  useAddLesson,
  useLockLesson,
  useUnlockLesson,
  useGrantAccess,
} from '../../hooks/useQueries';
import { toast } from 'sonner';
import { Principal } from '@dfinity/principal';

export default function AdminCoursesPage() {
  const { data: courses, isLoading } = useGetCourses();
  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse();
  const deleteCourse = useDeleteCourse();
  const addModule = useAddModule();
  const addLesson = useAddLesson();
  const lockLesson = useLockLesson();
  const unlockLesson = useUnlockLesson();
  const grantAccess = useGrantAccess();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [expandedCourse, setExpandedCourse] = useState<string | null>(null);
  const [newCourse, setNewCourse] = useState({ title: '', description: '', price: '' });
  const [newModule, setNewModule] = useState<Record<string, string>>({});
  const [newLesson, setNewLesson] = useState<Record<string, { title: string; videoBlobId: string; pdfBlobId: string; isFree: boolean }>>({});
  const [grantForm, setGrantForm] = useState<Record<string, string>>({});

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `course-${Date.now()}`;
    try {
      await createCourse.mutateAsync({
        id,
        title: newCourse.title,
        description: newCourse.description,
        price: BigInt(Math.round(parseFloat(newCourse.price) || 0)),
      });
      toast.success('Course created!');
      setShowCreateForm(false);
      setNewCourse({ title: '', description: '', price: '' });
    } catch {
      toast.error('Failed to create course.');
    }
  };

  const handleTogglePublish = async (courseId: string, title: string, description: string, price: bigint, published: boolean) => {
    try {
      await updateCourse.mutateAsync({ id: courseId, title, description, price, published: !published });
      toast.success(`Course ${!published ? 'published' : 'unpublished'}.`);
    } catch {
      toast.error('Failed to update course.');
    }
  };

  const handleDeleteCourse = async (id: string) => {
    if (!confirm('Are you sure you want to delete this course?')) return;
    try {
      await deleteCourse.mutateAsync(id);
      toast.success('Course deleted.');
    } catch {
      toast.error('Failed to delete course.');
    }
  };

  const handleAddModule = async (courseId: string) => {
    const title = newModule[courseId];
    if (!title?.trim()) return;
    const moduleId = `module-${Date.now()}`;
    try {
      await addModule.mutateAsync({ courseId, moduleId, title });
      toast.success('Module added!');
      setNewModule((prev) => ({ ...prev, [courseId]: '' }));
    } catch {
      toast.error('Failed to add module.');
    }
  };

  const handleAddLesson = async (courseId: string, moduleId: string) => {
    const key = `${courseId}-${moduleId}`;
    const lesson = newLesson[key];
    if (!lesson?.title?.trim()) return;
    const lessonId = `lesson-${Date.now()}`;
    try {
      await addLesson.mutateAsync({
        courseId,
        moduleId,
        lessonId,
        title: lesson.title,
        videoBlobId: lesson.videoBlobId || '',
        pdfBlobId: lesson.pdfBlobId || null,
        isFree: lesson.isFree,
      });
      toast.success('Lesson added!');
      setNewLesson((prev) => ({ ...prev, [key]: { title: '', videoBlobId: '', pdfBlobId: '', isFree: false } }));
    } catch {
      toast.error('Failed to add lesson.');
    }
  };

  const handleGrantAccess = async (courseId: string) => {
    const principalStr = grantForm[courseId];
    if (!principalStr?.trim()) return;
    try {
      const principal = Principal.fromText(principalStr.trim());
      await grantAccess.mutateAsync({ userId: principal, courseId });
      toast.success('Access granted!');
      setGrantForm((prev) => ({ ...prev, [courseId]: '' }));
    } catch {
      toast.error('Failed to grant access. Check the principal ID.');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading font-bold text-2xl text-charcoal">Course Management</h1>
        <Button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
        >
          <Plus className="w-4 h-4 mr-1" /> New Course
        </Button>
      </div>

      {/* Create Course Form */}
      {showCreateForm && (
        <Card className="border border-gold-200 bg-white mb-6">
          <CardContent className="p-5">
            <h3 className="font-heading font-semibold text-charcoal mb-4">Create New Course</h3>
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="font-body text-sm text-charcoal">Title *</Label>
                  <Input
                    value={newCourse.title}
                    onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                    placeholder="Course title"
                    className="mt-1 border-gold-200 font-body"
                    required
                  />
                </div>
                <div>
                  <Label className="font-body text-sm text-charcoal">Price (₹) *</Label>
                  <Input
                    type="number"
                    value={newCourse.price}
                    onChange={(e) => setNewCourse({ ...newCourse, price: e.target.value })}
                    placeholder="e.g. 28000"
                    className="mt-1 border-gold-200 font-body"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label className="font-body text-sm text-charcoal">Description *</Label>
                  <Input
                    value={newCourse.description}
                    onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                    placeholder="Course description"
                    className="mt-1 border-gold-200 font-body"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={createCourse.isPending}
                  className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full"
                >
                  {createCourse.isPending ? <><Loader2 className="w-4 h-4 mr-1 animate-spin" /> Creating...</> : 'Create Course'}
                </Button>
                <Button type="button" onClick={() => setShowCreateForm(false)} variant="outline" className="border-gold text-gold hover:bg-gold hover:text-white font-heading rounded-full">
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Courses List */}
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
        </div>
      ) : !courses || courses.length === 0 ? (
        <Card className="border border-gold-200 bg-white">
          <CardContent className="p-8 text-center">
            <BookOpen className="w-10 h-10 text-gold mx-auto mb-3" />
            <p className="font-body text-warm-gray">No courses yet. Create your first course!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => (
            <Card key={course.id} className="border border-gold-200 bg-white">
              <div
                className="px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-gold-50 transition-colors"
                onClick={() => setExpandedCourse(expandedCourse === course.id ? null : course.id)}
              >
                <div className="flex items-center gap-3">
                  {expandedCourse === course.id ? (
                    <ChevronDown className="w-4 h-4 text-gold" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gold" />
                  )}
                  <div>
                    <h3 className="font-heading font-semibold text-charcoal">{course.title}</h3>
                    <p className="font-body text-xs text-warm-gray">₹{Number(course.price).toLocaleString('en-IN')} · {course.modules.length} modules</p>
                  </div>
                </div>
                <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-body text-warm-gray">Published</span>
                    <Switch
                      checked={course.published}
                      onCheckedChange={() => handleTogglePublish(course.id, course.title, course.description, course.price, course.published)}
                    />
                  </div>
                  <Badge className={course.published ? 'bg-green-100 text-green-700 border-0 text-xs' : 'bg-gold-100 text-gold-700 border-0 text-xs'}>
                    {course.published ? 'Live' : 'Draft'}
                  </Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteCourse(course.id)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {expandedCourse === course.id && (
                <div className="border-t border-gold-100 p-5 space-y-5">
                  {/* Modules */}
                  {course.modules.map((module) => {
                    const lessonKey = `${course.id}-${module.id}`;
                    const lessonData = newLesson[lessonKey] ?? { title: '', videoBlobId: '', pdfBlobId: '', isFree: false };
                    return (
                      <div key={module.id} className="bg-gold-50 rounded-xl p-4">
                        <h4 className="font-heading font-semibold text-charcoal text-sm mb-3">{module.title}</h4>
                        {module.lessons.map((lesson) => (
                          <div key={lesson.id} className="flex items-center justify-between py-2 border-b border-gold-100 last:border-0">
                            <span className="font-body text-sm text-charcoal">{lesson.title}</span>
                            <div className="flex items-center gap-2">
                              {lesson.isFree ? (
                                <Badge className="bg-green-100 text-green-700 border-0 text-xs">Free</Badge>
                              ) : (
                                <Badge className="bg-gold-100 text-gold-700 border-0 text-xs">Locked</Badge>
                              )}
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => lesson.isFree
                                  ? lockLesson.mutateAsync({ courseId: course.id, moduleId: module.id, lessonId: lesson.id }).then(() => toast.success('Lesson locked.'))
                                  : unlockLesson.mutateAsync({ courseId: course.id, moduleId: module.id, lessonId: lesson.id }).then(() => toast.success('Lesson unlocked.'))
                                }
                                className="text-xs font-heading text-gold hover:text-gold-dark"
                              >
                                {lesson.isFree ? <><Lock className="w-3 h-3 mr-1" /> Lock</> : <><Unlock className="w-3 h-3 mr-1" /> Unlock</>}
                              </Button>
                            </div>
                          </div>
                        ))}

                        {/* Add Lesson */}
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <Input
                            placeholder="Lesson title"
                            value={lessonData.title}
                            onChange={(e) => setNewLesson((prev) => ({ ...prev, [lessonKey]: { ...lessonData, title: e.target.value } }))}
                            className="border-gold-200 font-body text-sm"
                          />
                          <Input
                            placeholder="Vimeo Video ID"
                            value={lessonData.videoBlobId}
                            onChange={(e) => setNewLesson((prev) => ({ ...prev, [lessonKey]: { ...lessonData, videoBlobId: e.target.value } }))}
                            className="border-gold-200 font-body text-sm"
                          />
                          <Input
                            placeholder="PDF URL (optional)"
                            value={lessonData.pdfBlobId}
                            onChange={(e) => setNewLesson((prev) => ({ ...prev, [lessonKey]: { ...lessonData, pdfBlobId: e.target.value } }))}
                            className="border-gold-200 font-body text-sm"
                          />
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={lessonData.isFree}
                              onCheckedChange={(v) => setNewLesson((prev) => ({ ...prev, [lessonKey]: { ...lessonData, isFree: v } }))}
                            />
                            <span className="text-xs font-body text-warm-gray">Free lesson</span>
                          </div>
                          <Button
                            onClick={() => handleAddLesson(course.id, module.id)}
                            size="sm"
                            className="bg-gold hover:bg-gold-dark text-white font-heading font-semibold rounded-full text-xs sm:col-span-2"
                          >
                            <Plus className="w-3 h-3 mr-1" /> Add Lesson
                          </Button>
                        </div>
                      </div>
                    );
                  })}

                  {/* Add Module */}
                  <div className="flex gap-2">
                    <Input
                      placeholder="New module title"
                      value={newModule[course.id] ?? ''}
                      onChange={(e) => setNewModule((prev) => ({ ...prev, [course.id]: e.target.value }))}
                      className="border-gold-200 font-body text-sm"
                    />
                    <Button
                      onClick={() => handleAddModule(course.id)}
                      className="bg-saffron hover:bg-saffron-dark text-white font-heading font-semibold rounded-full text-sm flex-shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" /> Module
                    </Button>
                  </div>

                  {/* Grant Access */}
                  <div className="border-t border-gold-100 pt-4">
                    <p className="font-heading font-semibold text-sm text-charcoal mb-2">Grant Manual Access</p>
                    <div className="flex gap-2">
                      <Input
                        placeholder="User Principal ID"
                        value={grantForm[course.id] ?? ''}
                        onChange={(e) => setGrantForm((prev) => ({ ...prev, [course.id]: e.target.value }))}
                        className="border-gold-200 font-body text-sm"
                      />
                      <Button
                        onClick={() => handleGrantAccess(course.id)}
                        variant="outline"
                        className="border-gold text-gold hover:bg-gold hover:text-white font-heading font-semibold rounded-full text-sm flex-shrink-0"
                      >
                        Grant
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
