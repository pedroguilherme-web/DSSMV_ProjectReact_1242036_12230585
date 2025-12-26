// Substitua pela sua chave real da RapidAPI
const RAPIDAPI_KEY = 'f410431e4bmsh66a0f9ca78348ffp10ad5bjsn39fc5a4c0cc1';
const RAPIDAPI_HOST = 'shazam-api7.p.rapidapi.com';

export const detectAudio = async (uri) => {
  const formData = new FormData();

  formData.append('file', {
    uri: uri,
    name: 'recording.m4a',
    type: 'audio/m4a',
  });

  const options = {
    method: 'POST',
    headers: {
      'X-RapidAPI-Key': RAPIDAPI_KEY,
      'X-RapidAPI-Host': RAPIDAPI_HOST,
      'Content-Type': 'multipart/form-data',
    },
    body: formData,
  };

  try {
    const response = await fetch(`https://${RAPIDAPI_HOST}/v1/detect`, options);
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Erro na API: ${errorText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Erro no serviço Shazam:', error);
    throw error;
  }
};
