// src/state/InitialState.js
const InitialState = {
    session: {
        userToken: "",
        loading: false,
        error: null
    },

    trending: { loading: false, error: null, items: [] },
    search: { loading: false, error: null, query: "", results: [], selected: null },
    details: { loading: false, error: null, track: null, connected: false, isPlaying: false },

    playlists: { loading: false, error: null, items: [] },
    playlistDetails: { loading: false, error: null, playlistId: null, tracks: [] },

    // --- NOVO: ESTADO DO POPUP GLOBAL ---
    addToPlaylist: {
        visible: false,    // Controla se o popup aparece no ecrã
        trackUri: null,    // A música que queremos adicionar
        items: [],         // As playlists onde podemos adicionar
        loading: false,
        error: null
    },
};

export default InitialState;