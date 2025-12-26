import React, { useRef } from 'react';
import { useShazam } from '../../context/ShazamContext';
import './ShazamButton.css';

const ShazamButton = () => {
  const { state, startRecording, stopRecording, identifySong } = useShazam();
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const handleStart = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        identifySong(audioBlob);
        

        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      startRecording();

      setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
          stopRecording();
        }
      }, 5000);

    } catch (err) {
      console.error("Erro ao aceder ao microfone:", err);
      alert("Precisamos de acesso ao microfone para ouvir a música!");
    }
  };

  return (
    <div className="shazam-container">
      <button 
        className={`shazam-btn ${state.isRecording ? 'recording' : ''}`}
        onClick={state.isRecording ? null : handleStart}
        disabled={state.isLoading || state.isRecording}
      >
        {state.isRecording ? 'Ouvindo...' : state.isLoading ? 'Analisando...' : 'Toque para Shazam'}
      </button>

      {state.error && <p className="error">Erro: {state.error}</p>}
      
      {state.songData && (
        <div className="result">
          {/* Ajuste estes campos conforme a resposta real da sua API */}
          <h3>Música Encontrada!</h3>
          <pre>{JSON.stringify(state.songData, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};

export default ShazamButton;
