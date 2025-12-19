// src/actions/PlaylistsActions.js
import SpotifyService from "../services/SpotifyService";
import {
    PLAYLISTS_LOAD_STARTED, PLAYLISTS_LOAD_SUCCESS, PLAYLISTS_LOAD_FAILURE,
    PLAYLIST_DELETE_STARTED, PLAYLIST_DELETE_SUCCESS, PLAYLIST_DELETE_FAILURE,
    PLAYLIST_CREATE_STARTED, PLAYLIST_CREATE_SUCCESS, PLAYLIST_CREATE_FAILURE,
    PLAYLIST_DETAILS_STARTED, PLAYLIST_DETAILS_SUCCESS, PLAYLIST_DETAILS_FAILURE,
    PLAYLIST_ADD_TRACK_STARTED, PLAYLIST_ADD_TRACK_SUCCESS, PLAYLIST_ADD_TRACK_FAILURE,
    PLAYLIST_REMOVE_TRACK_STARTED, PLAYLIST_REMOVE_TRACK_SUCCESS, PLAYLIST_REMOVE_TRACK_FAILURE,
    ADDTOPLAYLIST_STARTED, ADDTOPLAYLIST_LIST_SUCCESS, ADDTOPLAYLIST_FAILURE,
    ADDTOPLAYLIST_ADDED, ADDTOPLAYLIST_CREATED, ADDTOPLAYLIST_RESET,
} from "./Types";

export default class PlaylistsActions {
    static async load(dispatch, getState) {
        dispatch({ type: PLAYLISTS_LOAD_STARTED });
        try {
            const token = getState()?.session?.userToken || "";
            if (!token) throw new Error("no token");
            const res = await SpotifyService.getMyPlaylists(token, 50, 0);
            dispatch({ type: PLAYLISTS_LOAD_SUCCESS, payload: { items: res?.items || [] } });
        } catch {
            dispatch({ type: PLAYLISTS_LOAD_FAILURE, payload: { message: "Erro a carregar playlists" } });
        }
    }

    static async create(dispatch, getState, name) {
        dispatch({ type: PLAYLIST_CREATE_STARTED });
        try {
            const state = getState();
            const token = state?.session?.userToken || "";
            let userId = state?.session?.userId || "";
            if (!token) throw new Error("no token");
            if (!name || !name.trim()) throw new Error("empty name");

            if (!userId) {
                const me = await SpotifyService.getMe(token);
                userId = me?.id || "";
            }

            await SpotifyService.createPlaylist(token, userId, name.trim(), false);

            const res = await SpotifyService.getMyPlaylists(token, 50, 0);
            dispatch({ type: PLAYLIST_CREATE_SUCCESS, payload: { items: res?.items || [] } });
            dispatch({ type: ADDTOPLAYLIST_CREATED });
        } catch {
            dispatch({ type: PLAYLIST_CREATE_FAILURE, payload: { message: "Erro a criar playlist" } });
        }
    }

    static async removePlaylist(dispatch, getState, playlistId) {
        dispatch({ type: PLAYLIST_DELETE_STARTED });
        try {
            const token = getState()?.session?.userToken || "";
            if (!token) throw new Error("no token");
            await SpotifyService.deletePlaylist(token, playlistId);
            const res = await SpotifyService.getMyPlaylists(token, 50, 0);
            dispatch({ type: PLAYLIST_DELETE_SUCCESS, payload: { items: res?.items || [] } });
        } catch {
            dispatch({ type: PLAYLIST_DELETE_FAILURE, payload: { message: "Erro a eliminar playlist" } });
        }
    }

    static async loadDetails(dispatch, getState, playlistId) {
        dispatch({ type: PLAYLIST_DETAILS_STARTED, payload: { playlistId } });
        try {
            const token = getState()?.session?.userToken || "";
            if (!token) throw new Error("no token");

            const plTracks = await SpotifyService.getPlaylistTracksUser(token, playlistId, 100, 0);
            const tracks = (plTracks?.items || []).map((it) => it?.track).filter(Boolean);

            dispatch({ type: PLAYLIST_DETAILS_SUCCESS, payload: { playlistId, tracks } });
        } catch {
            dispatch({ type: PLAYLIST_DETAILS_FAILURE, payload: { message: "Erro a abrir playlist" } });
        }
    }

    static async startAddFlow(dispatch, getState) {
        dispatch({ type: ADDTOPLAYLIST_STARTED });
        try {
            const token = getState()?.session?.userToken || "";
            if (!token) throw new Error("no token");
            const res = await SpotifyService.getMyPlaylists(token, 50, 0);
            dispatch({ type: ADDTOPLAYLIST_LIST_SUCCESS, payload: { items: res?.items || [] } });
        } catch {
            dispatch({ type: ADDTOPLAYLIST_FAILURE, payload: { message: "Erro a carregar playlists" } });
        }
    }

    static resetAddFlow(dispatch) {
        dispatch({ type: ADDTOPLAYLIST_RESET });
    }

    static async addTrack(dispatch, getState, playlistId, trackUri) {
        dispatch({ type: PLAYLIST_ADD_TRACK_STARTED });
        try {
            const token = getState()?.session?.userToken || "";
            if (!token) throw new Error("no token");
            if (!trackUri) throw new Error("no uri");

            await SpotifyService.addTracks(token, playlistId, trackUri);

            dispatch({ type: PLAYLIST_ADD_TRACK_SUCCESS });
            dispatch({ type: ADDTOPLAYLIST_ADDED });
        } catch {
            dispatch({ type: PLAYLIST_ADD_TRACK_FAILURE, payload: { message: "Erro a adicionar música" } });
        }
    }

    static async removeTrack(dispatch, getState, playlistId, trackUri) {
        dispatch({ type: PLAYLIST_REMOVE_TRACK_STARTED });
        try {
            const token = getState()?.session?.userToken || "";
            if (!token) throw new Error("no token");
            if (!trackUri) throw new Error("no uri");

            await SpotifyService.removeTracks(token, playlistId, [trackUri]);

            dispatch({ type: PLAYLIST_REMOVE_TRACK_SUCCESS });
        } catch {
            dispatch({ type: PLAYLIST_REMOVE_TRACK_FAILURE, payload: { message: "Erro a remover música" } });
        }
    }
}
