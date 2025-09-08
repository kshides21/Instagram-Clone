import './App.css';
import styled  from 'styled-components';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './components/Home'; 
import Profile from './components/Profile'; 
import Login from './components/Login';
import SignUp from './components/SignUp';

function App() {
  return (
    <Router>
    <Container>
      <Routes>
        <Route path='/' element={<Home />}/>
        <Route path='/Profile' element={<Profile />}/>
        <Route path='/login' element={<Login />}/>
        <Route path='/signup' element={<SignUp />}/>
      </Routes>
    </Container>
    </Router>
    
  );
}

const Container = styled.div``;

export default App;
