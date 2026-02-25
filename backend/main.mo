import Int "mo:core/Int";
import List "mo:core/List";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";



actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // User Profile
  public type UserProfile = {
    principalId : Text;
    name : Text;
    email : Text;
    role : AccessControl.UserRole;
    enrolledCourses : [Text];
    createdAt : Int;
    purchasedWorkshops : [Text];
  };

  // Lesson Module and Course Types
  public type Lesson = {
    id : Text;
    title : Text;
    videoBlobId : Text;
    pdfBlobId : ?Text;
    isFree : Bool;
  };

  public type Module = {
    id : Text;
    title : Text;
    lessons : [Lesson];
  };

  public type Course = {
    id : Text;
    title : Text;
    description : Text;
    price : Nat;
    modules : [Module];
    published : Bool;
  };

  // Consultation Slot and Booking Types
  public type ConsultationSlot = {
    id : Text;
    date : Int;
    duration : Int;
    isBlocked : Bool;
    bookedBy : ?Text;
    bookedByName : ?Text; // New field for guest bookings
    bookedByEmail : ?Text;
    bookedByPhone : ?Text;
    bookedByBirthDetails : ?Text;
  };

  public type Booking = {
    id : Text;
    userId : Text;
    slotId : Text;
    createdAt : Int;
  };

  // Workshop and BlogPost Types
  public type Workshop = {
    id : Text;
    title : Text;
    description : Text;
    date : Int;
    price : Nat;
    registeredUsers : [Text];
    replayVideoBlobId : ?Text;
  };

  public type BlogPost = {
    id : Text;
    title : Text;
    slug : Text;
    content : Text;
    metaTitle : Text;
    metaDescription : Text;
    publishedAt : ?Int;
  };

  // Maps for Storage
  let courses = Map.empty<Text, Course>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let consultationSlots = Map.empty<Text, ConsultationSlot>();
  let bookings = Map.empty<Text, Booking>();
  let workshops = Map.empty<Text, Workshop>();
  let blogPosts = Map.empty<Text, BlogPost>();

  // ── User Profile Functions ──────────────────────────────────────────────────

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can get their profile");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // ── Course Management (Admin-only writes) ───────────────────────────────────

  public shared ({ caller }) func createCourse(id : Text, title : Text, description : Text, price : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create courses");
    };
    let course : Course = {
      id;
      title;
      description;
      price;
      modules = [] : [Module];
      published = false;
    };
    courses.add(id, course);
  };

  public shared ({ caller }) func updateCourse(id : Text, title : Text, description : Text, price : Nat, published : Bool) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update courses");
    };
    let existing = switch (courses.get(id)) {
      case (null) { Runtime.trap("Course not found") };
      case (?c) { c };
    };
    let updated : Course = { existing with title; description; price; published };
    courses.add(id, updated);
  };

  public shared ({ caller }) func deleteCourse(id : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete courses");
    };
    courses.remove(id);
  };

  public shared ({ caller }) func addModule(courseId : Text, moduleId : Text, title : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add modules");
    };
    let course = switch (courses.get(courseId)) {
      case (null) { Runtime.trap("Course not found") };
      case (?course) { course };
    };
    let newModule : Module = {
      id = moduleId;
      title;
      lessons = [] : [Lesson];
    };
    let updatedModules = course.modules.concat([newModule]);
    let updatedCourse = { course with modules = updatedModules };
    courses.add(courseId, updatedCourse);
  };

  public shared ({ caller }) func addLesson(courseId : Text, moduleId : Text, lessonId : Text, title : Text, videoBlobId : Text, pdfBlobId : ?Text, isFree : Bool) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add lessons");
    };
    let course = switch (courses.get(courseId)) {
      case (null) { Runtime.trap("Course not found") };
      case (?course) { course };
    };
    let newLesson : Lesson = { id = lessonId; title; videoBlobId; pdfBlobId; isFree };
    let updatedModules = course.modules.map(
      func(m) {
        if (m.id == moduleId) {
          { m with lessons = m.lessons.concat([newLesson]) };
        } else {
          m;
        };
      },
    );
    let updatedCourse = { course with modules = updatedModules };
    courses.add(courseId, updatedCourse);
  };

  public shared ({ caller }) func lockLesson(courseId : Text, moduleId : Text, lessonId : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can lock lessons");
    };
    let course = switch (courses.get(courseId)) {
      case (null) { Runtime.trap("Course not found") };
      case (?course) { course };
    };
    let updatedModules = course.modules.map(
      func(m) {
        if (m.id == moduleId) {
          let updatedLessons = m.lessons.map(
            func(l) {
              if (l.id == lessonId) { { l with isFree = false } } else { l };
            },
          );
          { m with lessons = updatedLessons };
        } else {
          m;
        };
      },
    );
    courses.add(courseId, { course with modules = updatedModules });
  };

  public shared ({ caller }) func unlockLesson(courseId : Text, moduleId : Text, lessonId : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can unlock lessons");
    };
    let course = switch (courses.get(courseId)) {
      case (null) { Runtime.trap("Course not found") };
      case (?course) { course };
    };
    let updatedModules = course.modules.map(
      func(m) {
        if (m.id == moduleId) {
          let updatedLessons = m.lessons.map(
            func(l) {
              if (l.id == lessonId) { { l with isFree = true } } else { l };
            },
          );
          { m with lessons = updatedLessons };
        } else {
          m;
        };
      },
    );
    courses.add(courseId, { course with modules = updatedModules });
  };

  public shared ({ caller }) func grantAccess(userId : Principal, courseId : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can grant access");
    };
    let profile = switch (userProfiles.get(userId)) {
      case (null) { Runtime.trap("User not found") };
      case (?p) { p };
    };
    let alreadyEnrolled = profile.enrolledCourses.find(func(c) { c == courseId });
    if (alreadyEnrolled == null) {
      let updated = { profile with enrolledCourses = profile.enrolledCourses.concat([courseId]) };
      userProfiles.add(userId, updated);
    };
  };

  // ── Consultation Booking System ─────────────────────────────────────────────

  public shared ({ caller }) func createSlot(id : Text, date : Int, duration : Int) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create slots");
    };
    let slot : ConsultationSlot = {
      id;
      date;
      duration;
      isBlocked = false;
      bookedBy = null;
      bookedByName = null;
      bookedByEmail = null;
      bookedByPhone = null;
      bookedByBirthDetails = null;
    };
    consultationSlots.add(id, slot);
  };

  public shared ({ caller }) func blockSlot(slotId : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can block slots");
    };
    let slot = switch (consultationSlots.get(slotId)) {
      case (null) { Runtime.trap("Slot not found") };
      case (?s) { s };
    };
    consultationSlots.add(slotId, { slot with isBlocked = true });
  };

  public shared ({ caller }) func cancelBooking(slotId : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can cancel bookings");
    };
    let slot = switch (consultationSlots.get(slotId)) {
      case (null) { Runtime.trap("Slot not found") };
      case (?s) { s };
    };
    consultationSlots.add(
      slotId,
      {
        slot with
        isBlocked = false;
        bookedBy = null;
        bookedByName = null;
        bookedByEmail = null;
        bookedByPhone = null;
        bookedByBirthDetails = null;
      },
    );
  };

  // Authenticated users book slots using their own caller principal as userId
  public shared ({ caller }) func bookSlot(slotId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can book slots");
    };
    let slot = switch (consultationSlots.get(slotId)) {
      case (null) { Runtime.trap("Slot not found") };
      case (?slot) { slot };
    };
    if (slot.isBlocked or slot.bookedBy != null) {
      Runtime.trap("Slot is not available");
    };
    let callerText = caller.toText();
    let bookingId = "booking-" # slotId # "-" # callerText;
    let booking : Booking = {
      id = bookingId;
      userId = callerText;
      slotId;
      createdAt = Time.now();
    };
    bookings.add(bookingId, booking);
    let updatedSlot = { slot with bookedBy = ?callerText; isBlocked = true };
    consultationSlots.add(slotId, updatedSlot);
  };

  // Guest booking without authentication
  public shared ({ caller }) func bookSlotGuest(
    slotId : Text,
    name : Text,
    email : Text,
    phone : Text,
    birthDetails : Text,
  ) : async () {
    let slot = switch (consultationSlots.get(slotId)) {
      case (null) { Runtime.trap("Slot not found") };
      case (?slot) { slot };
    };
    if (slot.isBlocked or slot.bookedBy != null) {
      Runtime.trap("Slot is not available");
    };
    let bookingId = "guest-" # slotId # "-" # Time.now().toText();
    let booking : Booking = {
      id = bookingId;
      userId = "guest";
      slotId;
      createdAt = Time.now();
    };
    bookings.add(bookingId, booking);
    let updatedSlot = {
      slot with
      bookedBy = ?"guest";
      bookedByName = ?name;
      bookedByEmail = ?email;
      bookedByPhone = ?phone;
      bookedByBirthDetails = ?birthDetails;
      isBlocked = true;
    };
    consultationSlots.add(slotId, updatedSlot);
  };

  // ── Workshop Management ─────────────────────────────────────────────────────

  public shared ({ caller }) func createWorkshop(id : Text, title : Text, description : Text, date : Int, price : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create workshops");
    };
    let workshop : Workshop = {
      id;
      title;
      description;
      date;
      price;
      registeredUsers = [] : [Text];
      replayVideoBlobId = null;
    };
    workshops.add(id, workshop);
  };

  public shared ({ caller }) func updateWorkshopReplay(workshopId : Text, replayVideoBlobId : ?Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update workshop replay");
    };
    let workshop = switch (workshops.get(workshopId)) {
      case (null) { Runtime.trap("Workshop not found") };
      case (?w) { w };
    };
    workshops.add(workshopId, { workshop with replayVideoBlobId });
  };

  // Authenticated users register for workshops using their own caller principal
  public shared ({ caller }) func registerForWorkshop(workshopId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can register for workshops");
    };
    let workshop = switch (workshops.get(workshopId)) {
      case (null) { Runtime.trap("Workshop not found") };
      case (?workshop) { workshop };
    };
    let callerText = caller.toText();
    let alreadyRegistered = workshop.registeredUsers.find(func(u) { u == callerText });
    if (alreadyRegistered != null) {
      Runtime.trap("Already registered for this workshop");
    };
    let updatedUsers = workshop.registeredUsers.concat([callerText]);
    let updatedWorkshop = { workshop with registeredUsers = updatedUsers };
    workshops.add(workshopId, updatedWorkshop);

    // Also update user profile purchasedWorkshops
    switch (userProfiles.get(caller)) {
      case (?profile) {
        let alreadyInProfile = profile.purchasedWorkshops.find(func(w) { w == workshopId });
        if (alreadyInProfile == null) {
          let updatedProfile = { profile with purchasedWorkshops = profile.purchasedWorkshops.concat([workshopId]) };
          userProfiles.add(caller, updatedProfile);
        };
      };
      case (null) {};
    };
  };

  // ── Blog Management (Admin-only writes) ────────────────────────────────────

  public shared ({ caller }) func createBlogPost(id : Text, title : Text, slug : Text, content : Text, metaTitle : Text, metaDescription : Text, publishedAt : ?Int) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create blog posts");
    };
    let post : BlogPost = {
      id;
      title;
      slug;
      content;
      metaTitle;
      metaDescription;
      publishedAt;
    };
    blogPosts.add(id, post);
  };

  public shared ({ caller }) func updateBlogPost(id : Text, title : Text, slug : Text, content : Text, metaTitle : Text, metaDescription : Text, publishedAt : ?Int) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update blog posts");
    };
    switch (blogPosts.get(id)) {
      case (null) { Runtime.trap("Blog post not found") };
      case (?_) {};
    };
    let post : BlogPost = {
      id;
      title;
      slug;
      content;
      metaTitle;
      metaDescription;
      publishedAt;
    };
    blogPosts.add(id, post);
  };

  public shared ({ caller }) func deleteBlogPost(id : Text) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete blog posts");
    };
    blogPosts.remove(id);
  };

  // ── Public Query Functions ──────────────────────────────────────────────────

  public query func getCourses() : async [Course] {
    courses.values().toArray();
  };

  public query func getCourseById(courseId : Text) : async ?Course {
    courses.get(courseId);
  };

  public query func getAvailableSlots() : async [ConsultationSlot] {
    consultationSlots.values().toArray();
  };

  public query func getUpcomingWorkshops() : async [Workshop] {
    let now = Time.now();
    workshops.values().toArray().filter<Workshop>(func(w) { w.date > now });
  };

  public query func getBlogPosts() : async [BlogPost] {
    blogPosts.values().toArray();
  };

  public query func getBlogPostBySlug(slug : Text) : async ?BlogPost {
    blogPosts.values().toArray().find<BlogPost>(func(p) { p.slug == slug });
  };

  // ── Admin Query Functions ───────────────────────────────────────────────────

  public query ({ caller }) func getAllUsers() : async [UserProfile] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can list all users");
    };
    userProfiles.values().toArray();
  };

  public query ({ caller }) func getAllBookings() : async [Booking] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can list all bookings");
    };
    bookings.values().toArray();
  };

  public query ({ caller }) func getAllWorkshops() : async [Workshop] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can list all workshops");
    };
    workshops.values().toArray();
  };

  // ── User-specific Query Functions ──────────────────────────────────────────

  public query ({ caller }) func getMyBookings() : async [Booking] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view their bookings");
    };
    let callerText = caller.toText();
    bookings.values().toArray().filter<Booking>(func(b) { b.userId == callerText });
  };
};
