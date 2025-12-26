import React, { createContext, useReducer, useContext } from 'react';
import { detectAudio } from '../api/shazamApi';

const initialState = {
  isRecording: false,
  isLoading: false,
  songData: null,
  error: null,
};

const ACTIONS = {
  START_RECORDING: 'START_RECORDING',
  STOP_RECORDING: 'STOP_RECORDING',
  DETECT_START: 'DETECT_START',
  DETECT_SUCCESS: 'DETECT_SUCCESS',
  DETECT_ERROR: 'DETECT_ERROR',
};

const shazamReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.START_RECORDING:
      return { ...state, isRecording: true, error: null, songData: null };
    case ACTIONS.STOP_RECORDING:
      return { ...state, isRecording: false };
    case ACTIONS.DETECT_START:
      return { ...state, isLoading: true };
    case ACTIONS.DETECT_SUCCESS:
      return { ...state, isLoading: false, songData: action.payload };
    case ACTIONS.DETECT_ERROR:
      return { ...state, isLoading: false, error: action.payload };
    default:
      return state;
  }
};


const ShazamContext = createContext();


export const ShazamProvider = ({ children }) => {
  const [state, dispatch] = useReducer(shazamReducer, initialState);


  const identifySong = async (audioBlob) => {
    dispatch({ type: ACTIONS.DETECT_START });
    try {
      const data = await detectAudio(audioBlob);
      dispatch({ type: ACTIONS.DETECT_SUCCESS, payload: data });
    } catch (error) {
      dispatch({ type: ACTIONS.DETECT_ERROR, payload: error.message });
    }
  };

  const startRecording = () => dispatch({ type: ACTIONS.START_RECORDING });
  const stopRecording = () => dispatch({ type: ACTIONS.STOP_RECORDING });

  return (
    <ShazamContext.Provider value={{ state, identifySong, startRecording, stopRecording }}>
      {children}
    </ShazamContext.Provider>
  );
};


// Hook personalizado para usar o contexto
export const useShazam = () => useContext(ShazamContext);
