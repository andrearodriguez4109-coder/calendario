import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './Login'; 
import AppCalendario from './AppCalendario'; 
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Si la URL es solo '/', muestra el componente Login */}
          <Route path="/" element={<Login />} />
          
          {/* Si la URL es '/calendario', muestra tu App original */}
          <Route path="/calendario" element={<AppCalendario />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;