export const DASHBOARDS = {
  student: {
    tagline: 'Your class, your subjects and your latest alerts.',
    stats: [
      { label: 'Subjects', key: 'subjects', icon: 'book' },
      { label: 'Students in my class', key: 'class_size', icon: 'users' },
      { label: 'Unread alerts', key: 'unread', icon: 'bell' },
      { label: 'Attendance', key: 'att_pct', icon: 'check' },
    ],
    main: { title: 'Subjects of my department', icon: 'book', empty: 'Subjects appear once your department has them.' },
  },
  faculty: {
    tagline: 'Your subjects and your department at a glance.',
    stats: [
      { label: 'Subjects I teach', key: 'my_subjects', icon: 'book' },
      { label: 'Students in department', key: 'students', icon: 'users' },
      { label: 'Unread alerts', key: 'unread', icon: 'bell' },
      { label: 'To evaluate', key: null, icon: 'inbox' },
    ],
    main: { title: 'My subjects', icon: 'book', empty: 'No subject has been assigned to you yet.' },
  },
  incharge: {
    tagline: 'Keep your class on track.',
    stats: [
      { label: 'Students in class', key: 'students', icon: 'users' },
      { label: 'Subjects', key: 'subjects', icon: 'book' },
      { label: 'Unread alerts', key: 'unread', icon: 'bell' },
      { label: 'Attendance today', key: 'att_pct', icon: 'check' },
    ],
    main: { title: 'Students in my class', icon: 'users', empty: 'No students are linked to your class yet.' },
  },
  hod: {
    tagline: 'Your department and its classes.',
    stats: [
      { label: 'Faculty', key: 'faculty', icon: 'users' },
      { label: 'Classes', key: 'classes', icon: 'building' },
      { label: 'Subjects', key: 'subjects', icon: 'book' },
      { label: 'Students', key: 'students', icon: 'graduation' },
    ],
    main: { title: 'Classes in my department', icon: 'building', empty: 'No classes in your department yet.' },
  },
  management: {
    tagline: 'The whole institution at a glance.',
    stats: [
      { label: 'Departments', key: 'departments', icon: 'building' },
      { label: 'Classes', key: 'classes', icon: 'layers' },
      { label: 'Staff', key: 'staff', icon: 'briefcase' },
      { label: 'Students', key: 'students', icon: 'users' },
    ],
    main: { title: 'Recent activity', icon: 'chart', empty: 'Changes will be listed here.' },
  },
}
