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
    shazam: { loading: false, error: null, music: null },

    playlists: { loading: false, error: null, items: [] },
    playlistDetails: { loading: false, error: null, playlistId: null, tracks: [] },
    addToPlaylist: { loading: false, error: null, items: [], lastEvent: null },
};

export default InitialState;