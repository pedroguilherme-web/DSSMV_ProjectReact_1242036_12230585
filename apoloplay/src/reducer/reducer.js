import {
    SEARCH_STARTED, SEARCH_SUCCESS, SEARCH_FAILURE, SELECT_TRACK,
    DETAILS_STARTED, DETAILS_SUCCESS, DETAILS_FAILURE, PLAYER_SET_CONNECTED, PLAYER_SET_PLAYING,
    TRENDING_STARTED, TRENDING_SUCCESS, TRENDING_FAILURE,

    PLAYLISTS_LOAD_STARTED, PLAYLISTS_LOAD_SUCCESS, PLAYLISTS_LOAD_FAILURE,
    PLAYLIST_CREATE_STARTED, PLAYLIST_CREATE_SUCCESS, PLAYLIST_CREATE_FAILURE,
    PLAYLIST_DELETE_STARTED, PLAYLIST_DELETE_SUCCESS, PLAYLIST_DELETE_FAILURE,

    PLAYLIST_DETAILS_STARTED, PLAYLIST_DETAILS_SUCCESS, PLAYLIST_DETAILS_FAILURE,

    PLAYLIST_ADD_TRACK_STARTED, PLAYLIST_ADD_TRACK_SUCCESS, PLAYLIST_ADD_TRACK_FAILURE,
    PLAYLIST_REMOVE_TRACK_STARTED, PLAYLIST_REMOVE_TRACK_SUCCESS, PLAYLIST_REMOVE_TRACK_FAILURE,

    ADDTOPLAYLIST_STARTED, ADDTOPLAYLIST_LIST_SUCCESS, ADDTOPLAYLIST_FAILURE,
    ADDTOPLAYLIST_ADDED, ADDTOPLAYLIST_CREATED, ADDTOPLAYLIST_RESET,
} from "../actions/Types";

export default function reducer(state, action) {
    switch (action.type) {
        // SEARCH
        case SEARCH_STARTED:
            return {
                ...state,
                search: {
                    ...state.search,
                    loading: true,
                    error: null,
                    query: action.payload?.query ?? state.search?.query ?? "",
                },
            };
        case SEARCH_SUCCESS:
            return {
                ...state,
                search: { ...state.search, loading: false, error: null, results: action.payload?.items ?? [] },
            };
        case SEARCH_FAILURE:
            return {
                ...state,
                search: { ...state.search, loading: false, error: action.payload?.message ?? "Erro a pesquisar" },
            };
        case SELECT_TRACK:
            return { ...state, search: { ...state.search, selected: action.payload?.track ?? null } };

        // DETAILS
        case DETAILS_STARTED:
            return { ...state, details: { ...state.details, loading: true, error: null } };
        case DETAILS_SUCCESS:
            return { ...state, details: { ...state.details, loading: false, error: null, track: action.payload?.track ?? null } };
        case DETAILS_FAILURE:
            return { ...state, details: { ...state.details, loading: false, error: action.payload?.message ?? "Erro a obter detalhes" } };
        case PLAYER_SET_CONNECTED:
            return { ...state, details: { ...state.details, connected: !!action.payload?.connected } };
        case PLAYER_SET_PLAYING:
            return { ...state, details: { ...state.details, isPlaying: !!action.payload?.isPlaying } };

        // TRENDING
        case TRENDING_STARTED:
            return { ...state, trending: { ...state.trending, loading: true, error: null } };
        case TRENDING_SUCCESS:
            return { ...state, trending: { ...state.trending, loading: false, error: null, items: action.payload?.items ?? [] } };
        case TRENDING_FAILURE:
            return { ...state, trending: { ...state.trending, loading: false, error: action.payload?.message ?? "Erro a carregar Trending" } };

        // PLAYLISTS LIST
        case PLAYLISTS_LOAD_STARTED:
            return { ...state, playlists: { ...state.playlists, loading: true, error: null } };
        case PLAYLISTS_LOAD_SUCCESS:
            return { ...state, playlists: { ...state.playlists, loading: false, error: null, items: action.payload?.items ?? [] } };
        case PLAYLISTS_LOAD_FAILURE:
            return { ...state, playlists: { ...state.playlists, loading: false, error: action.payload?.message ?? "Erro a carregar playlists" } };

        case PLAYLIST_CREATE_STARTED:
        case PLAYLIST_DELETE_STARTED:
            return { ...state, playlists: { ...state.playlists, loading: true, error: null } };

        case PLAYLIST_CREATE_SUCCESS:
        case PLAYLIST_DELETE_SUCCESS:
            return { ...state, playlists: { ...state.playlists, loading: false, error: null, items: action.payload?.items ?? [] } };

        case PLAYLIST_CREATE_FAILURE:
        case PLAYLIST_DELETE_FAILURE:
            return { ...state, playlists: { ...state.playlists, loading: false, error: action.payload?.message ?? "Erro" } };

        // PLAYLIST DETAILS
        case PLAYLIST_DETAILS_STARTED:
            return {
                ...state,
                playlistDetails: { ...state.playlistDetails, loading: true, error: null, playlistId: action.payload?.playlistId ?? null, tracks: [] },
            };
        case PLAYLIST_DETAILS_SUCCESS:
            return {
                ...state,
                playlistDetails: { ...state.playlistDetails, loading: false, error: null, playlistId: action.payload?.playlistId ?? null, tracks: action.payload?.tracks ?? [] },
            };
        case PLAYLIST_DETAILS_FAILURE:
            return { ...state, playlistDetails: { ...state.playlistDetails, loading: false, error: action.payload?.message ?? "Erro a abrir playlist" } };

        // ADD TO PLAYLIST FLOW
        case ADDTOPLAYLIST_STARTED:
            return { ...state, addToPlaylist: { ...state.addToPlaylist, loading: true, error: null, added: false, created: false } };
        case ADDTOPLAYLIST_LIST_SUCCESS:
            return { ...state, addToPlaylist: { ...state.addToPlaylist, loading: false, error: null, items: action.payload?.items ?? [] } };
        case ADDTOPLAYLIST_FAILURE:
            return { ...state, addToPlaylist: { ...state.addToPlaylist, loading: false, error: action.payload?.message ?? "Erro" } };
        case ADDTOPLAYLIST_ADDED:
            return { ...state, addToPlaylist: { ...state.addToPlaylist, added: true } };
        case ADDTOPLAYLIST_CREATED:
            return { ...state, addToPlaylist: { ...state.addToPlaylist, created: true } };
        case ADDTOPLAYLIST_RESET:
            return { ...state, addToPlaylist: { loading: false, error: null, items: [], added: false, created: false } };

        // TRACK ADD/REMOVE
        case PLAYLIST_ADD_TRACK_STARTED:
        case PLAYLIST_REMOVE_TRACK_STARTED:
            return { ...state, addToPlaylist: { ...state.addToPlaylist, loading: true, error: null } };
        case PLAYLIST_ADD_TRACK_SUCCESS:
        case PLAYLIST_REMOVE_TRACK_SUCCESS:
            return { ...state, addToPlaylist: { ...state.addToPlaylist, loading: false, error: null } };
        case PLAYLIST_ADD_TRACK_FAILURE:
        case PLAYLIST_REMOVE_TRACK_FAILURE:
            return { ...state, addToPlaylist: { ...state.addToPlaylist, loading: false, error: action.payload?.message ?? "Erro" } };

        default:
            return state;
    }
}
