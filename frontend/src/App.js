import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { AppBar, Toolbar, Button, Box } from '@mui/material';
import LogInteractionPage from './pages/LogInteractionPage';
import HistoryPage from './pages/HistoryPage';
import DashboardPage from './pages/DashboardPage';

function NavBar() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <AppBar position="static" color="inherit" elevation={1}>
      <Toolbar>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button component={Link} to="/" variant={isActive('/') ? 'contained' : 'text'}>
            Log Interaction
          </Button>
          <Button component={Link} to="/history" variant={isActive('/history') ? 'contained' : 'text'}>
            History
          </Button>
          <Button component={Link} to="/dashboard" variant={isActive('/dashboard') ? 'contained' : 'text'}>
            Dashboard
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

function App() {
  return (
    <BrowserRouter>
      <NavBar />
      <Routes>
        <Route path="/" element={<LogInteractionPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;