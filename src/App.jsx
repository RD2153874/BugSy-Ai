import './App.css'
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';

import Home from './components/Home.component';
import HistoryPage from './pages/History.page';
import LoginPage from './pages/Login.page';
import Layout from './App_Layout/Layout.component';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';


function App() {
  
  return (
    <>
      <ThemeProvider>
        <AuthProvider>
          <Router>
            <Routes>
              <Route path='/login' element={<LoginPage />} />
              <Route path='/' element={<Layout />}>
                <Route index element={<Home />}/>
                <Route path='chats-history' element={<HistoryPage />}/>
              </Route>
            </Routes>
          </Router>  
        </AuthProvider>
      </ThemeProvider>
    </>
  )
}

export default App;





