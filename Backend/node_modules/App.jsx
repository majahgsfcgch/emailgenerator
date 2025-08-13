import { useState } from 'react'
import Email from './Componets/Email.jsx'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Admin from './Componets/Admin.jsx'
import StudentPortal  from './Componets/StudentPoratal.jsx'

function App() {
  const [count, setCount] = useState(0)
  
  return (
    <>
      <BrowserRouter>
        <div>
          <Routes>
            <Route index path="/" element={<Email/>}/>
            <Route path="/schoolHome" element={<Email/>}/>
            <Route path="/Admin" element={<Admin/>}/>
            <Route path="/StudentPortal" element={<StudentPortal/>}/>
          </Routes>
        </div>
      </BrowserRouter>
    </>
  )
}

export default App