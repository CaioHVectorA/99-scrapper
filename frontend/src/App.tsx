import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ProposalsList from './components/ProposalsList'
import ProjectsList from './components/ProjectsList'
import './App.css'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<ProposalsList />} />
          <Route path="projects" element={<ProjectsList />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
