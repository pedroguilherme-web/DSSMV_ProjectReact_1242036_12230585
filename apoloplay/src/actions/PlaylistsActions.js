// src/actions/PlaylistsActions.js
import SpotifyService from "../services/SpotifyService";
import {
    PLAYLISTS_LOAD_STARTED,
    PLAYLISTS_LOAD_SUCCESS,
    PLAYLISTS_LOAD_FAILURE,

    PLAYLIST_DELETE_STARTED,
    PLAYLIST_DELETE_SUCCESS,
    PLAYLIST_DELETE_FAILURE,

    PLAYLIST_CREATE_STARTED,
    PLAYLIST_CREATE_SUCCESS,
    PLAYLIST_CREATE_FAILURE,

    PLAYLIST_DETAILS_STARTED,
    PLAYLIST_DETAILS_SUCCESS,
    PLAYLIST_DETAILS_FAILURE,

    PLAYLIST_ADD_TRACK_STARTED,
    PLAYLIST_ADD_TRACK_SUCCESS,
    PLAYLIST_ADD_TRACK_FAILURE,

    PLAYLIST_REMOVE_TRACK_STARTED,
    PLAYLIST_REMOVE_TRACK_SUCCESS,
    PLAYLIST_REMOVE_TRACK_FAILURE,

    ADDTOPLAYLIST_STARTED,
    ADDTOPLAYLIST_LIST_SUCCESS,
    ADDTOPLAYLIST_FAILURE,
    ADDTOPLAYLIST_ADDED,
    ADDTOPLAYLIST_CREATED,
    ADDTOPLAYLIST_RESET,
} from "./Types";

const requireUserToken = (state) => {
    const token = state?.session?.userToken || "";
    if (!token) throw new Error("Não estás ligado ao Spotify (userToken vazio).");
    return token;
};

const resolveToken = (getState, tokenOverride) => {
    if (tokenOverride && String(tokenOverride).trim()) return String(tokenOverride);
    return requireUserToken(getState());
};

export default class PlaylistsActions {
    static async load(dispatch, getState, tokenOverride) {
        dispatch({ type: PLAYLISTS_LOAD_STARTED });
        try {
            const token = resolveToken(getState, tokenOverride);
            const res = await SpotifyService.getMyPlaylists(token, 50, 0);
            dispatch({ type: PLAYLISTS_LOAD_SUCCESS, payload: { items: res?.items || [] } });
        } catch (e) {
            dispatch({
                type: PLAYLISTS_LOAD_FAILURE,
                payload: { message: e?.message || "Erro a carregar playlists" },
            });
        }
    }

    static async create(dispatch, getState, name, tokenOverride) {
        dispatch({ type: PLAYLIST_CREATE_STARTED });
        try {
            const token = resolveToken(getState, tokenOverride);

            const nm = (name || "").trim();
            if (!nm) throw new Error("Nome da playlist vazio.");

            const me = await SpotifyService.getMe(token);
            const userId = me?.id || "";
            if (!userId) throw new Error("Não foi possível obter o utilizador (/me).");

            await SpotifyService.createPlaylist(token, userId, nm, false);

            const res = await SpotifyService.getMyPlaylists(token, 50, 0);
            dispatch({ type: PLAYLIST_CREATE_SUCCESS, payload: { items: res?.items || [] } });
            dispatch({ type: ADDTOPLAYLIST_CREATED });
        } catch (e) {
            dispatch({
                type: PLAYLIST_CREATE_FAILURE,
                payload: { message: e?.message || "Erro a criar playlist" },
            });
        }
    }

    static async removePlaylist(dispatch, getState, playlistId, tokenOverride) {
        dispatch({ type: PLAYLIST_DELETE_STARTED });
        try {
            const token = resolveToken(getState, tokenOverride);
            if (!playlistId) throw new Error("playlistId vazio.");

            await SpotifyService.deletePlaylist(token, playlistId);

            const res = await SpotifyService.getMyPlaylists(token, 50, 0);
            dispatch({ type: PLAYLIST_DELETE_SUCCESS, payload: { items: res?.items || [] } });
        } catch (e) {
            dispatch({
                type: PLAYLIST_DELETE_FAILURE,
                payload: { message: e?.message || "Erro a eliminar playlist" },
            });
        }
    }

    static async loadDetails(dispatch, getState, playlistId, tokenOverride) {
        dispatch({ type: PLAYLIST_DETAILS_STARTED, payload: { playlistId } });
        try {
            const token = resolveToken(getState, tokenOverride);
            if (!playlistId) throw new Error("playlistId vazio.");

            const plTracks = await SpotifyService.getPlaylistTracksUser(token, playlistId, 100, 0);
            const tracks = (plTracks?.items || []).map((it) => it?.track).filter(Boolean);

            dispatch({ type: PLAYLIST_DETAILS_SUCCESS, payload: { playlistId, tracks } });
        } catch (e) {
            dispatch({
                type: PLAYLIST_DETAILS_FAILURE,
                payload: { message: e?.message || "Erro a abrir playlist" },
            });
        }
    }

    // ---------- Add to playlist flow ----------
    static async startAddFlow(dispatch, getState, tokenOverride) {
        dispatch({ type: ADDTOPLAYLIST_STARTED });
        try {
            const token = resolveToken(getState, tokenOverride);
            const res = await SpotifyService.getMyPlaylists(token, 50, 0);
            dispatch({ type: ADDTOPLAYLIST_LIST_SUCCESS, payload: { items: res?.items || [] } });
        } catch (e) {
            dispatch({
                type: ADDTOPLAYLIST_FAILURE,
                payload: { message: e?.message || "Erro a carregar playlists" },
            });
        }
    }

    static resetAddFlow(dispatch) {
        dispatch({ type: ADDTOPLAYLIST_RESET });
    }

    static async addTrack(dispatch, getState, playlistId, trackUri, tokenOverride) {
        dispatch({ type: PLAYLIST_ADD_TRACK_STARTED });
        try {
            const token = resolveToken(getState, tokenOverride);
            if (!playlistId) throw new Error("playlistId vazio.");
            if (!trackUri) throw new Error("trackUri vazio.");

            await SpotifyService.addTracks(token, playlistId, trackUri);

            dispatch({ type: PLAYLIST_ADD_TRACK_SUCCESS });
            dispatch({ type: ADDTOPLAYLIST_ADDED });
        } catch (e) {
            dispatch({
                type: PLAYLIST_ADD_TRACK_FAILURE,
                payload: { message: e?.message || "Erro a adicionar música" },
            });
        }
    }




    static async removeTrack(dispatch, getState, playlistId, trackUri, tokenOverride) {
        dispatch({ type: PLAYLIST_REMOVE_TRACK_STARTED, payload: { playlistId, trackUri } });

        try {
            const token = resolveToken(getState, tokenOverride);
            if (!playlistId) throw new Error("playlistId vazio.");
            if (!trackUri) throw new Error("trackUri vazio.");

            console.log("[PlaylistsActions] removeTrack() API call...", { playlistId, trackUri });

            await SpotifyService.removeTracks(token, playlistId, [trackUri]);

            console.log("[PlaylistsActions] removeTrack() API OK. Dispatch SUCCESS");

            dispatch({
                type: PLAYLIST_REMOVE_TRACK_SUCCESS,
                payload: { playlistId, trackUri },
            });

        } catch (e) {
            console.log("[PlaylistsActions] removeTrack() ERROR:", e?.message);

            dispatch({
                type: PLAYLIST_REMOVE_TRACK_FAILURE,
                payload: { message: e?.message || "Erro a remover música" },
            });
            throw e;
        }
    }









}
