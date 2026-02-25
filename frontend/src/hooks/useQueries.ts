import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useInternetIdentity } from './useInternetIdentity';
import type {
  UserProfile,
  Course,
  ConsultationSlot,
  Booking,
  Workshop,
  BlogPost,
  UserRole,
} from '../backend';
import { Principal } from '@dfinity/principal';

// ── Auth / Profile ──────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching && !!identity,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && !!identity && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<boolean>({
    queryKey: ['isCallerAdmin', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !actorFetching && !!identity,
    retry: false,
  });
}

// ── Courses ─────────────────────────────────────────────────────────────────

export function useGetCourses() {
  const { actor, isFetching } = useActor();

  return useQuery<Course[]>({
    queryKey: ['courses'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCourses();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCourseById(courseId: string) {
  const { actor, isFetching } = useActor();

  return useQuery<Course | null>({
    queryKey: ['course', courseId],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCourseById(courseId);
    },
    enabled: !!actor && !isFetching && !!courseId,
  });
}

export function useCreateCourse() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { id: string; title: string; description: string; price: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createCourse(params.id, params.title, params.description, params.price);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
  });
}

export function useUpdateCourse() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { id: string; title: string; description: string; price: bigint; published: boolean }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateCourse(params.id, params.title, params.description, params.price, params.published);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
  });
}

export function useDeleteCourse() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteCourse(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
  });
}

export function useAddModule() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { courseId: string; moduleId: string; title: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addModule(params.courseId, params.moduleId, params.title);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['course', variables.courseId] });
    },
  });
}

export function useAddLesson() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      courseId: string;
      moduleId: string;
      lessonId: string;
      title: string;
      videoBlobId: string;
      pdfBlobId: string | null;
      isFree: boolean;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addLesson(
        params.courseId,
        params.moduleId,
        params.lessonId,
        params.title,
        params.videoBlobId,
        params.pdfBlobId,
        params.isFree
      );
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['course', variables.courseId] });
    },
  });
}

export function useLockLesson() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { courseId: string; moduleId: string; lessonId: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.lockLesson(params.courseId, params.moduleId, params.lessonId);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['course', variables.courseId] });
    },
  });
}

export function useUnlockLesson() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { courseId: string; moduleId: string; lessonId: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.unlockLesson(params.courseId, params.moduleId, params.lessonId);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['course', variables.courseId] });
    },
  });
}

export function useGrantAccess() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { userId: Principal; courseId: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.grantAccess(params.userId, params.courseId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    },
  });
}

// ── Consultation Slots ───────────────────────────────────────────────────────

export function useGetAvailableSlots() {
  const { actor, isFetching } = useActor();

  return useQuery<ConsultationSlot[]>({
    queryKey: ['availableSlots'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAvailableSlots();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateSlot() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { id: string; date: bigint; duration: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createSlot(params.id, params.date, params.duration);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['availableSlots'] });
    },
  });
}

export function useBlockSlot() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (slotId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.blockSlot(slotId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['availableSlots'] });
    },
  });
}

export function useBookSlot() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (slotId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.bookSlot(slotId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['availableSlots'] });
      queryClient.invalidateQueries({ queryKey: ['myBookings'] });
    },
  });
}

export function useBookSlotGuest() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      slotId: string;
      name: string;
      email: string;
      phone: string;
      birthDetails: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.bookSlotGuest(
        params.slotId,
        params.name,
        params.email,
        params.phone,
        params.birthDetails
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['availableSlots'] });
    },
  });
}

export function useCancelBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (slotId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.cancelBooking(slotId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['availableSlots'] });
      queryClient.invalidateQueries({ queryKey: ['allBookings'] });
    },
  });
}

export function useGetAllBookings() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Booking[]>({
    queryKey: ['allBookings'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBookings();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useGetMyBookings() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Booking[]>({
    queryKey: ['myBookings'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyBookings();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

// ── Workshops ────────────────────────────────────────────────────────────────

export function useGetUpcomingWorkshops() {
  const { actor, isFetching } = useActor();

  return useQuery<Workshop[]>({
    queryKey: ['upcomingWorkshops'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUpcomingWorkshops();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllWorkshops() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Workshop[]>({
    queryKey: ['allWorkshops'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllWorkshops();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useCreateWorkshop() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { id: string; title: string; description: string; date: bigint; price: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createWorkshop(params.id, params.title, params.description, params.date, params.price);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allWorkshops'] });
      queryClient.invalidateQueries({ queryKey: ['upcomingWorkshops'] });
    },
  });
}

export function useUpdateWorkshopReplay() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { workshopId: string; replayVideoBlobId: string | null }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateWorkshopReplay(params.workshopId, params.replayVideoBlobId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allWorkshops'] });
    },
  });
}

export function useRegisterForWorkshop() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (workshopId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.registerForWorkshop(workshopId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['upcomingWorkshops'] });
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

// ── Blog ─────────────────────────────────────────────────────────────────────

export function useGetBlogPosts() {
  const { actor, isFetching } = useActor();

  return useQuery<BlogPost[]>({
    queryKey: ['blogPosts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getBlogPosts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetBlogPostBySlug(slug: string) {
  const { actor, isFetching } = useActor();

  return useQuery<BlogPost | null>({
    queryKey: ['blogPost', slug],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getBlogPostBySlug(slug);
    },
    enabled: !!actor && !isFetching && !!slug,
  });
}

export function useCreateBlogPost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: string;
      title: string;
      slug: string;
      content: string;
      metaTitle: string;
      metaDescription: string;
      publishedAt: bigint | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createBlogPost(
        params.id,
        params.title,
        params.slug,
        params.content,
        params.metaTitle,
        params.metaDescription,
        params.publishedAt
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blogPosts'] });
    },
  });
}

export function useUpdateBlogPost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: string;
      title: string;
      slug: string;
      content: string;
      metaTitle: string;
      metaDescription: string;
      publishedAt: bigint | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateBlogPost(
        params.id,
        params.title,
        params.slug,
        params.content,
        params.metaTitle,
        params.metaDescription,
        params.publishedAt
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blogPosts'] });
    },
  });
}

export function useDeleteBlogPost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteBlogPost(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blogPosts'] });
    },
  });
}

// ── Admin ────────────────────────────────────────────────────────────────────

export function useGetAllUsers() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<UserProfile[]>({
    queryKey: ['allUsers'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}
