import { SHAZAM_ACTIONS } from '../actions/shazamActions';

export const initialState = {
  isRecording: false,
  isAnalyzing: false,
  songData: null,
  error: null,
};

export const shazamReducer = (state, action) => {
  switch (action.type) {
    case SHAZAM_ACTIONS.START_RECORDING:
      return { ...state, isRecording: true, error: null, songData: null };
    case SHAZAM_ACTIONS.STOP_RECORDING:
      return { ...state, isRecording: false };
    case SHAZAM_ACTIONS.DETECT_START:
      return { ...state, isAnalyzing: true };
    case SHAZAM_ACTIONS.DETECT_SUCCESS:
      return { ...state, isAnalyzing: false, songData: action.payload };
    case SHAZAM_ACTIONS.DETECT_ERROR:
      return { ...state, isAnalyzing: false, error: action.payload };
    case SHAZAM_ACTIONS.RESET:
      return initialState;
    default:
      return state;
  }
};
