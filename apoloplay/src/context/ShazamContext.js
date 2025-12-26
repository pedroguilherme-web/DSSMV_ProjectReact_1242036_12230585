import React, { createContext, useReducer, useContext, useState } from 'react';
import { Audio } from 'expo-av';
import { shazamReducer, initialState } from '../reducer/shazamReducer';
import { SHAZAM_ACTIONS } from '../actions/shazamActions';
import { detectAudio } from '../services/shazamService';

const ShazamContext = createContext(null);

export const ShazamProvider = ({ children }) => {
  const [state, dispatch] = useReducer(shazamReducer, initialState);
  const [recording, setRecording] = useState(null);

  const startShazam = async () => {
    try {

      const permission = await Audio.requestPermissionsAsync();
      if (permission.status !== 'granted') {
        dispatch({ type: SHAZAM_ACTIONS.DETECT_ERROR, payload: 'Permissão de microfone negada' });
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      dispatch({ type: SHAZAM_ACTIONS.START_RECORDING });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);

      setTimeout(async () => {
        await stopShazam(recording);
      }, 5000);

    } catch (err) {
      console.error('Erro ao iniciar gravação:', err);
      dispatch({ type: SHAZAM_ACTIONS.DETECT_ERROR, payload: 'Erro ao iniciar gravação' });
    }
  };

  const stopShazam = async (currentRecording) => {
    try {
      dispatch({ type: SHAZAM_ACTIONS.STOP_RECORDING });
      dispatch({ type: SHAZAM_ACTIONS.DETECT_START });

      await currentRecording.stopAndUnloadAsync();
      const uri = currentRecording.getURI();

      if (uri) {
        const data = await detectAudio(uri);
        dispatch({ type: SHAZAM_ACTIONS.DETECT_SUCCESS, payload: data });
      } else {
        throw new Error('Nenhum áudio gravado');
      }
      
      setRecording(null);
    } catch (err) {
      console.error('Erro ao analisar:', err);
      dispatch({ type: SHAZAM_ACTIONS.DETECT_ERROR, payload: err.message });
    }
  };

  return (
    <ShazamContext.Provider value={{ state, startShazam }}>
      {children}
    </ShazamContext.Provider>
  );
};

export const useShazam = () => useContext(ShazamContext);
