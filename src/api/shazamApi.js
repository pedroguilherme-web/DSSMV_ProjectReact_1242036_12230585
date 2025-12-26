import axios from 'axios';

const RAPIDAPI_KEY = 'f410431e4bmsh66a0f9ca78348ffp10ad5bjsn39fc5a4c0cc1';
const RAPIDAPI_HOST = 'shazam-api7.p.rapidapi.com';

const api = axios.create({
  baseURL: `https://${RAPIDAPI_HOST}/v1`,
  headers: {
    'X-RapidAPI-Key': RAPIDAPI_KEY,
    'X-RapidAPI-Host': RAPIDAPI_HOST,
  },
});

export const searchSongs = async (term) => {
  try {
    const response = await api.get('/search/multi', {
      params: { query: term, search_type: 'SONGS_ARTISTS' },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export default api;

export default api;
