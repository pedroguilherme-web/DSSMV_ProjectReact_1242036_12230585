const InitialState = {
    session: { userToken: "", userId: "" },

    trending: { loading: false, error: null, items: [] },

    search: { loading: false, error: null, query: "", results: [], selected: null },

    details: { loading: false, error: null, track: null, connected: false, isPlaying: false },

    playlists: { loading: false, error: null, items: [] },

    playlistDetails: { loading: false, error: null, playlistId: null, tracks: [] },

    addToPlaylist: { loading: false, error: null, items: [], added: false, created: false },
};

export default InitialState;
