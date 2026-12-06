import { Routes, Route } from 'react-router-dom'
import PublicLayout from './components/layout/PublicLayout.jsx'
import AppLayout from './components/layout/AppLayout.jsx'
import ProtectedRoute from './app/guards/ProtectedRoute.jsx'
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import ForgotPassword from './pages/ForgotPassword.jsx'
import ResetPassword from './pages/ResetPassword.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Profile from './pages/Profile.jsx'
import Departments from './pages/Departments.jsx'
import Classes from './pages/Classes.jsx'
import Subjects from './pages/Subjects.jsx'
import People from './pages/People.jsx'
import Activity from './pages/Activity.jsx'
import Teaching from './pages/Teaching.jsx'
import Timetable from './pages/Timetable.jsx'
import Materials from './pages/Materials.jsx'
import Attendance from './pages/Attendance.jsx'
import Assignments from './pages/Assignments.jsx'
import Announcements from './pages/Announcements.jsx'
import Leave from './pages/Leave.jsx'
import ComingSoon from './pages/ComingSoon.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="departments" element={<Departments />} />
          <Route path="classes" element={<Classes />} />
          <Route path="subjects" element={<Subjects />} />
          <Route path="people" element={<People />} />
          <Route path="activity" element={<Activity />} />
          <Route path="teaching" element={<Teaching />} />
          <Route path="timetable" element={<Timetable />} />
          <Route path="materials" element={<Materials />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="assignments" element={<Assignments />} />
          <Route path="submissions" element={<Assignments />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="leave" element={<Leave />} />
          <Route path="requests" element={<Leave />} />
          <Route path="approvals" element={<Leave />} />
          <Route path="*" element={<ComingSoon />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
