export const ROLES = [
  { id: 'student', label: 'Student' },
  { id: 'faculty', label: 'Faculty' },
  { id: 'incharge', label: 'Class In-charge' },
  { id: 'hod', label: 'Head of Department' },
  { id: 'management', label: 'College Management' },
]

export function roleLabel(id) {
  const found = ROLES.find((r) => r.id === id)
  return found ? found.label : id
}

const HOME = { title: 'Overview', items: [{ to: '/app', label: 'Dashboard', icon: 'home', end: true }] }

const ACCOUNT = {
  title: 'Account',
  items: [{ to: '/app/leave', label: 'Leave Requests', icon: 'inbox' },
        { to: '/app/class', label: 'My Class', icon: 'users' }],
}

const SECTIONS = {
  student: [
    HOME,
    {
      title: 'Academics',
      items: [
        { to: '/app/attendance', label: 'Attendance', icon: 'check' },
        { to: '/app/timetable', label: 'Timetable', icon: 'calendar' },
        { to: '/app/assignments', label: 'Assignments', icon: 'tasks' },
        { to: '/app/materials', label: 'Study Materials', icon: 'book' },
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
        { to: '/app/my-classes', label: 'My Classes', icon: 'building' },
        { to: '/app/attendance', label: 'Attendance', icon: 'check' },
        { to: '/app/assignments', label: 'Assignments', icon: 'tasks' },
        { to: '/app/submissions', label: 'Submissions', icon: 'inbox' },
        { to: '/app/materials', label: 'Study Materials', icon: 'book' },
      ],
    },
    {
      title: 'Campus',
      items: [
        { to: '/app/announcements', label: 'Announcements', icon: 'bell' },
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
        { to: '/app/classes', label: 'Classes and Subjects', icon: 'building' },
        { to: '/app/students', label: 'Students', icon: 'users' },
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
        { to: '/app/classes', label: 'Classes and Subjects', icon: 'building' },
        { to: '/app/people', label: 'Faculty and Students', icon: 'users' },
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
        { to: '/app/people', label: 'People', icon: 'users' },
        { to: '/app/calendar', label: 'Academic Calendar', icon: 'calendar' },
        { to: '/app/approvals', label: 'Approvals', icon: 'shield' },
      ],
    },
    {
      title: 'Campus',
      items: [
        { to: '/app/announcements', label: 'Circulars and Updates', icon: 'bell' },
        { to: '/app/reports', label: 'Department Reports', icon: 'chart' },
        { to: '/app/settings', label: 'Institution Settings', icon: 'settings' },
      ],
    },
    ACCOUNT,
  ],
}

export function getSections(role) {
  return SECTIONS[role] || SECTIONS.student
}

// Four shortcuts for the mobile bottom bar (the "More" button opens the full menu)
const BOTTOM = {
  student: [
    { to: '/app', label: 'Home', icon: 'home', end: true },
    { to: '/app/assignments', label: 'Work', icon: 'tasks' }, 
    { to: '/app/class', label: 'Class', icon: 'users' },
    { to: '/app/announcements', label: 'Updates', icon: 'bell' },
  ],
  faculty: [
    { to: '/app', label: 'Home', icon: 'home', end: true },
    { to: '/app/assignments', label: 'Work', icon: 'tasks' },
    { to: '/app/submissions', label: 'Review', icon: 'inbox' },
    { to: '/app/announcements', label: 'Updates', icon: 'bell' },
  ],
  incharge: [
    { to: '/app', label: 'Home', icon: 'home', end: true },
    { to: '/app/classes', label: 'Class', icon: 'building' },
    { to: '/app/students', label: 'Students', icon: 'users' },
    { to: '/app/announcements', label: 'Updates', icon: 'bell' },
  ],
  hod: [
    { to: '/app', label: 'Home', icon: 'home', end: true },
    { to: '/app/classes', label: 'Classes', icon: 'building' },
    { to: '/app/people', label: 'People', icon: 'users' },
    { to: '/app/announcements', label: 'Updates', icon: 'bell' },
  ],
  management: [
    { to: '/app', label: 'Home', icon: 'home', end: true },
    { to: '/app/departments', label: 'Depts', icon: 'building' },
    { to: '/app/people', label: 'People', icon: 'users' },
    { to: '/app/announcements', label: 'Circulars', icon: 'bell' },
  ],
}

export function getBottomItems(role) {
  return BOTTOM[role] || BOTTOM.student
}
