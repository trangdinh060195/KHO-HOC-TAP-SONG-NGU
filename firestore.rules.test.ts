/**
 * Security Rules Verification Spec for MATH & VIETNAMESE ADVENTURE
 * Validates the Dirty Dozen adversarial payloads against firestore.rules invariants.
 */

export interface SecurityTestCase {
  id: string;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  rationale: string;
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 'DD-01',
    name: 'Unauthenticated Read of User Profile',
    path: '/users/student_1',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    rationale: 'Master default-deny blocks all unauthenticated traffic.',
  },
  {
    id: 'DD-02',
    name: 'Cross-User Progress Read',
    path: '/users/student_other',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    rationale: 'isOwner(userId) strictly isolates student profiles.',
  },
  {
    id: 'DD-03',
    name: 'Identity Spoofing on TeacherLesson Create',
    path: '/teacherLessons/lesson_spoof',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'isValidTeacherLesson requires incoming().authorId == request.auth.uid.',
  },
  {
    id: 'DD-04',
    name: 'Shadow Field Injection (isAdmin: true)',
    path: '/users/student_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'data.keys().hasOnly(...) rejects unknown keys.',
  },
  {
    id: 'DD-05',
    name: 'Path ID Poisoning (Invalid Chars / >128 chars)',
    path: '/teacherLessons/bad$id..injection',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'isValidId enforces ^[a-zA-Z0-9_\\-]+$ and size <= 128.',
  },
  {
    id: 'DD-06',
    name: 'Forged Client Timestamp',
    path: '/teacherLessons/lesson_ts',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'createdAt and updatedAt must equal request.time.',
  },
  {
    id: 'DD-07',
    name: 'Unbounded Array Flood on completedMathLessons',
    path: '/users/student_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    rationale: 'completedMathLessons.size() <= 50 is enforced in isValidUserProfile.',
  },
  {
    id: 'DD-08',
    name: 'Value Type Poisoning on stars',
    path: '/users/student_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    rationale: 'isValidUserProfile runs first on update and enforces stars is number.',
  },
  {
    id: 'DD-09',
    name: 'Immutable Field Mutation (authorId / createdAt)',
    path: '/teacherLessons/lesson_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    rationale: 'affectedKeys().hasOnly(...) and equality checks block immutable fields.',
  },
  {
    id: 'DD-10',
    name: 'Terminal State Bypass on Completed Assignment',
    path: '/teacherAssignments/assign_done',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    rationale: 'existing().status != "completed" prevents reopening completed tasks.',
  },
  {
    id: 'DD-11',
    name: 'Orphaned ReadingLog Write Without Parent User',
    path: '/users/ghost_user/readingLogs/log_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'Master Gate checks exists(/databases/$(database)/documents/users/$(userId)).',
  },
  {
    id: 'DD-12',
    name: 'Unverified Email Admin Spoof',
    path: '/teacherAssignments/assign_1',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    rationale: 'isAdmin() requires request.auth.token.email_verified == true.',
  },
];
