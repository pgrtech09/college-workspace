// Phase 1: layout only. Values show "-" because there is no real data yet.
export const DASHBOARDS = {
  student: {
    tagline: 'Know what is due, what you scored and what is new.',
    stats: [
      { label: 'Attendance', icon: 'check' },
      { label: 'Pending assignments', icon: 'tasks' },
      { label: 'Upcoming exams', icon: 'chart' },
      { label: 'Unread updates', icon: 'bell' },
    ],
    main: { title: 'Your pending assignments', icon: 'tasks', empty: 'Assignments for your class will appear here.' },
    side: { title: "Today's timetable", icon: 'calendar', empty: 'Your classes for today will show here.' },
  },
  faculty: {
    tagline: 'Teach, assign and grade in one place.',
    stats: [
      { label: 'My classes', icon: 'building' },
      { label: 'Active assignments', icon: 'tasks' },
      { label: 'To evaluate', icon: 'inbox' },
      { label: "Today's lectures", icon: 'calendar' },
    ],
    main: { title: 'Submissions to evaluate', icon: 'inbox', empty: 'Student submissions will appear here.' },
    side: { title: 'Recent announcements', icon: 'bell', empty: 'Announcements will show here.' },
  },
  incharge: {
    tagline: 'Keep your class on track and report to the HOD.',
    stats: [
      { label: 'Students in class', icon: 'users' },
      { label: 'Attendance today', icon: 'check' },
      { label: 'Requests to verify', icon: 'inbox' },
      { label: 'Assignment completion', icon: 'chart' },
    ],
    main: { title: 'Requests waiting for you', icon: 'inbox', empty: 'Leave and permission requests will appear here.' },
    side: { title: 'Class updates', icon: 'bell', empty: 'Updates for your class will show here.' },
  },
  hod: {
    tagline: 'Run your department with a clear view of every class.',
    stats: [
      { label: 'Faculty', icon: 'users' },
      { label: 'Classes', icon: 'building' },
      { label: 'Pending approvals', icon: 'shield' },
      { label: 'Department attendance', icon: 'chart' },
    ],
    main: { title: 'Approvals waiting for you', icon: 'shield', empty: 'Requests needing your approval will appear here.' },
    side: { title: 'From college management', icon: 'bell', empty: 'Circulars will show here.' },
  },
  management: {
    tagline: 'The whole institution at a glance.',
    stats: [
      { label: 'Departments', icon: 'building' },
      { label: 'Staff', icon: 'briefcase' },
      { label: 'Students', icon: 'users' },
      { label: 'Pending approvals', icon: 'shield' },
    ],
    main: { title: 'Department reports', icon: 'chart', empty: 'Reports from departments will appear here.' },
    side: { title: 'Recent circulars', icon: 'bell', empty: 'Circulars you publish will show here.' },
  },
}
