import { createContext, useContext, useState } from 'react'

const ROLES = ['student', 'faculty', 'incharge', 'hod', 'management']

const RolePreviewContext = createContext({ role: 'student', setRole: () => {} })

function initialRole() {
  try {
    const saved = localStorage.getItem('pgr_preview_role')
    if (ROLES.includes(saved)) return saved
  } catch {
    // ignore
  }
  return 'student'
}

// Phase 1 only: lets you look at each role's menu. Real roles arrive in Phase 3.
export function RolePreviewProvider({ children }) {
  const [role, setRoleState] = useState(initialRole)

  function setRole(next) {
    if (!ROLES.includes(next)) return
    setRoleState(next)
    try {
      localStorage.setItem('pgr_preview_role', next)
    } catch {
      // ignore
    }
  }

  return <RolePreviewContext.Provider value={{ role, setRole }}>{children}</RolePreviewContext.Provider>
}

export function useRolePreview() {
  return useContext(RolePreviewContext)
}
