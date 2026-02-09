import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import MainPage from './components/MainPage'
import ResolutionDetail from './components/ResolutionDetail'
import './App.css'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/resolution/:itemId" element={<ResolutionDetail />} />
      </Routes>
    </Router>
  )
}

export default App
