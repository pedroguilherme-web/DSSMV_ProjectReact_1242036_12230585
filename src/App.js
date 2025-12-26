import React from 'react';
import Home from './pages/Home';
import { ShazamProvider } from './context/ShazamContext';

function App() {
  return (
    <ShazamProvider>
      <div className="App">
        <Home />
      </div>
    </ShazamProvider>
  );
}

export default App;
