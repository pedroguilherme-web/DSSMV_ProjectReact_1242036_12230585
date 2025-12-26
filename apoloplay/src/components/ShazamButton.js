import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet, ActivityIndicator } from 'react-native';
import { useShazam } from '../context/ShazamContext';

const ShazamButton = () => {
  const { state, startShazam } = useShazam();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.button,
          state.isRecording && styles.recording,
          state.isAnalyzing && styles.analyzing
        ]}
        onPress={startShazam}
        disabled={state.isRecording || state.isAnalyzing}
      >
        {state.isAnalyzing ? (
          <ActivityIndicator color="#fff" size="large" />
        ) : (
          <Text style={styles.text}>
            {state.isRecording ? 'Ouvindo...' : 'Shazam'}
          </Text>
        )}
      </TouchableOpacity>

      {state.error && <Text style={styles.error}>{state.error}</Text>}

      {state.songData && (
        <View style={styles.result}>
          <Text style={styles.resultTitle}>Música Encontrada!</Text>
          <Text>{state.songData.track?.title || 'Título desconhecido'}</Text>
          <Text>{state.songData.track?.subtitle || 'Artista desconhecido'}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  button: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#0088ff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  recording: {
    backgroundColor: '#ff4444',
    transform: [{ scale: 1.1 }],
  },
  analyzing: {
    backgroundColor: '#0055aa',
  },
  text: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  error: {
    color: 'red',
    marginTop: 10,
  },
  result: {
    marginTop: 20,
    padding: 15,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  resultTitle: {
    fontWeight: 'bold',
    marginBottom: 5,
    fontSize: 16,
  },
});

export default ShazamButton;
