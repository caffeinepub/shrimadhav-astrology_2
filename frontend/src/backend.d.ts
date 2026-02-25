import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Workshop {
    id: string;
    title: string;
    date: bigint;
    description: string;
    registeredUsers: Array<string>;
    replayVideoBlobId?: string;
    price: bigint;
}
export interface Course {
    id: string;
    title: string;
    published: boolean;
    description: string;
    price: bigint;
    modules: Array<Module>;
}
export interface BlogPost {
    id: string;
    metaDescription: string;
    title: string;
    content: string;
    slug: string;
    publishedAt?: bigint;
    metaTitle: string;
}
export interface Lesson {
    id: string;
    pdfBlobId?: string;
    title: string;
    videoBlobId: string;
    isFree: boolean;
}
export interface ConsultationSlot {
    id: string;
    duration: bigint;
    bookedByEmail?: string;
    bookedBy?: string;
    date: bigint;
    isBlocked: boolean;
    bookedByPhone?: string;
    bookedByName?: string;
    bookedByBirthDetails?: string;
}
export interface Booking {
    id: string;
    userId: string;
    createdAt: bigint;
    slotId: string;
}
export interface Module {
    id: string;
    title: string;
    lessons: Array<Lesson>;
}
export interface UserProfile {
    name: string;
    createdAt: bigint;
    role: UserRole;
    email: string;
    purchasedWorkshops: Array<string>;
    principalId: string;
    enrolledCourses: Array<string>;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addLesson(courseId: string, moduleId: string, lessonId: string, title: string, videoBlobId: string, pdfBlobId: string | null, isFree: boolean): Promise<void>;
    addModule(courseId: string, moduleId: string, title: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    blockSlot(slotId: string): Promise<void>;
    bookSlot(slotId: string): Promise<void>;
    bookSlotGuest(slotId: string, name: string, email: string, phone: string, birthDetails: string): Promise<void>;
    cancelBooking(slotId: string): Promise<void>;
    createBlogPost(id: string, title: string, slug: string, content: string, metaTitle: string, metaDescription: string, publishedAt: bigint | null): Promise<void>;
    createCourse(id: string, title: string, description: string, price: bigint): Promise<void>;
    createSlot(id: string, date: bigint, duration: bigint): Promise<void>;
    createWorkshop(id: string, title: string, description: string, date: bigint, price: bigint): Promise<void>;
    deleteBlogPost(id: string): Promise<void>;
    deleteCourse(id: string): Promise<void>;
    getAllBookings(): Promise<Array<Booking>>;
    getAllUsers(): Promise<Array<UserProfile>>;
    getAllWorkshops(): Promise<Array<Workshop>>;
    getAvailableSlots(): Promise<Array<ConsultationSlot>>;
    getBlogPostBySlug(slug: string): Promise<BlogPost | null>;
    getBlogPosts(): Promise<Array<BlogPost>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCourseById(courseId: string): Promise<Course | null>;
    getCourses(): Promise<Array<Course>>;
    getMyBookings(): Promise<Array<Booking>>;
    getUpcomingWorkshops(): Promise<Array<Workshop>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    grantAccess(userId: Principal, courseId: string): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    lockLesson(courseId: string, moduleId: string, lessonId: string): Promise<void>;
    registerForWorkshop(workshopId: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    unlockLesson(courseId: string, moduleId: string, lessonId: string): Promise<void>;
    updateBlogPost(id: string, title: string, slug: string, content: string, metaTitle: string, metaDescription: string, publishedAt: bigint | null): Promise<void>;
    updateCourse(id: string, title: string, description: string, price: bigint, published: boolean): Promise<void>;
    updateWorkshopReplay(workshopId: string, replayVideoBlobId: string | null): Promise<void>;
}
