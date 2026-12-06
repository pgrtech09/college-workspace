export const ROLE_LABELS = {
  student: 'Student',
  faculty: 'Faculty',
  incharge: 'Class In-charge',
  hod: 'Head of Department',
  management: 'College Management',
  pending: 'Waiting for role',
}

export function roleLabel(id) {
  return ROLE_LABELS[id] || id
}

const HOME = { title: 'Overview', items: [{ to: '/app', label: 'Dashboard', icon: 'home', end: true }] }

const ACCOUNT = {
  title: 'Account',
  items: [{ to: '/app/profile', label: 'Profile', icon: 'user' }],
}

const SECTIONS = {
  pending: [HOME, ACCOUNT],
  student: [
    HOME,
    {
      title: 'Academics',
      items: [
        { to: '/app/teaching', label: 'My Teachers', icon: 'users' },
        { to: '/app/timetable', label: 'Timetable', icon: 'calendar' },
        { to: '/app/materials', label: 'Study Materials', icon: 'book' },
        { to: '/app/attendance', label: 'Attendance', icon: 'check' },
        { to: '/app/assignments', label: 'Assignments', icon: 'tasks' },
        { to: '/app/exams', label: 'Exams and Results', icon: 'chart' },
      ],
    },
    {
      title: 'Campus',
      items: [
        { to: '/app/announcements', label: 'Announcements', icon: 'bell' },
        { to: '/app/leave', label: 'Leave Requests', icon: 'inbox' },
      ],
    },
    ACCOUNT,
  ],
  faculty: [
    HOME,
    {
      title: 'Teaching',
      items: [
        { to: '/app/subjects', label: 'Subjects', icon: 'book' },
        { to: '/app/teaching', label: 'My Classes', icon: 'building' },
        { to: '/app/timetable', label: 'Timetable', icon: 'calendar' },
        { to: '/app/materials', label: 'Study Materials', icon: 'book' },
        { to: '/app/attendance', label: 'Attendance', icon: 'check' },
        { to: '/app/assignments', label: 'Assignments', icon: 'tasks' },
        { to: '/app/submissions', label: 'Submissions', icon: 'inbox' },
      ],
    },
    {
      title: 'Campus',
      items: [
        { to: '/app/announcements', label: 'Announcements', icon: 'bell' },
        { to: '/app/leave', label: 'Leave Requests', icon: 'inbox' },
        { to: '/app/reports', label: 'Reports', icon: 'chart' },
      ],
    },
    ACCOUNT,
  ],
  incharge: [
    HOME,
    {
      title: 'My class',
      items: [
        { to: '/app/people', label: 'Students', icon: 'users' },
        { to: '/app/classes', label: 'Classes and Sections', icon: 'building' },
        { to: '/app/subjects', label: 'Subjects', icon: 'book' },
        { to: '/app/teaching', label: 'Teaching', icon: 'users' },
        { to: '/app/timetable', label: 'Timetable', icon: 'calendar' },
        { to: '/app/materials', label: 'Study Materials', icon: 'book' },
        { to: '/app/attendance', label: 'Attendance', icon: 'check' },
        { to: '/app/assignments', label: 'Assignments', icon: 'tasks' },
      ],
    },
    {
      title: 'Campus',
      items: [
        { to: '/app/announcements', label: 'Announcements', icon: 'bell' },
        { to: '/app/requests', label: 'Requests', icon: 'inbox' },
        { to: '/app/reports', label: 'Reports to HOD', icon: 'chart' },
      ],
    },
    ACCOUNT,
  ],
  hod: [
    HOME,
    {
      title: 'Department',
      items: [
        { to: '/app/classes', label: 'Classes and Sections', icon: 'building' },
        { to: '/app/subjects', label: 'Subjects', icon: 'book' },
        { to: '/app/teaching', label: 'Teaching', icon: 'users' },
        { to: '/app/timetable', label: 'Timetable', icon: 'calendar' },
        { to: '/app/materials', label: 'Study Materials', icon: 'book' },
        { to: '/app/assignments', label: 'Assignments', icon: 'tasks' },
        { to: '/app/people', label: 'People', icon: 'users' },
        { to: '/app/attendance', label: 'Attendance', icon: 'check' },
        { to: '/app/approvals', label: 'Approvals', icon: 'shield' },
      ],
    },
    {
      title: 'Campus',
      items: [
        { to: '/app/announcements', label: 'Announcements', icon: 'bell' },
        { to: '/app/reports', label: 'Academic Reports', icon: 'chart' },
      ],
    },
    ACCOUNT,
  ],
  management: [
    HOME,
    {
      title: 'Institution',
      items: [
        { to: '/app/departments', label: 'Departments', icon: 'building' },
        { to: '/app/classes', label: 'Classes and Sections', icon: 'layers' },
        { to: '/app/subjects', label: 'Subjects', icon: 'book' },
        { to: '/app/teaching', label: 'Teaching', icon: 'users' },
        { to: '/app/timetable', label: 'Timetable', icon: 'calendar' },
        { to: '/app/materials', label: 'Study Materials', icon: 'book' },
        { to: '/app/attendance', label: 'Attendance', icon: 'check' },
        { to: '/app/assignments', label: 'Assignments', icon: 'tasks' },
        { to: '/app/people', label: 'People and Roles', icon: 'users' },
        { to: '/app/activity', label: 'Activity Log', icon: 'chart' },
        { to: '/app/approvals', label: 'Approvals', icon: 'shield' },
      ],
    },
    {
      title: 'Campus',
      items: [
        { to: '/app/announcements', label: 'Circulars and Updates', icon: 'bell' },
        { to: '/app/reports', label: 'Department Reports', icon: 'chart' },
      ],
    },
    ACCOUNT,
  ],
}

export function getSections(role) {
  return SECTIONS[role] || SECTIONS.pending
}

const BOTTOM = {
  pending: [
    { to: '/app', label: 'Home', icon: 'home', end: true },
    { to: '/app/profile', label: 'Profile', icon: 'user' },
  ],
  student: [
    { to: '/app', label: 'Home', icon: 'home', end: true },
    { to: '/app/assignments', label: 'Work', icon: 'tasks' },
    { to: '/app/attendance', label: 'Attendance', icon: 'check' },
    { to: '/app/timetable', label: 'Timetable', icon: 'calendar' },
  ],
  faculty: [
    { to: '/app', label: 'Home', icon: 'home', end: true },
    { to: '/app/attendance', label: 'Attendance', icon: 'check' },
    { to: '/app/assignments', label: 'Work', icon: 'tasks' },
    { to: '/app/timetable', label: 'Timetable', icon: 'calendar' },
  ],
  incharge: [
    { to: '/app', label: 'Home', icon: 'home', end: true },
    { to: '/app/people', label: 'Students', icon: 'users' },
    { to: '/app/attendance', label: 'Attendance', icon: 'check' },
    { to: '/app/assignments', label: 'Work', icon: 'tasks' },
  ],
  hod: [
    { to: '/app', label: 'Home', icon: 'home', end: true },
    { to: '/app/teaching', label: 'Teaching', icon: 'users' },
    { to: '/app/timetable', label: 'Timetable', icon: 'calendar' },
    { to: '/app/attendance', label: 'Attendance', icon: 'check' },
  ],
  management: [
    { to: '/app', label: 'Home', icon: 'home', end: true },
    { to: '/app/departments', label: 'Depts', icon: 'building' },
    { to: '/app/people', label: 'People', icon: 'users' },
    { to: '/app/attendance', label: 'Attendance', icon: 'check' },
  ],
}

export function getBottomItems(role) {
  return BOTTOM[role] || BOTTOM.pending
}
