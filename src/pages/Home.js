import React from 'react';
import ShazamButton from '../../components/ShazamButton/ShazamButton';
import './Home.css';

function Home() {
  return (
    <div className="home-container">
      <h1>Reconhecimento de Música</h1>
      <p>Toque no botão abaixo para identificar a música que está a tocar.</p>
      
      <ShazamButton />
    </div>
  );
}

export default Home;
