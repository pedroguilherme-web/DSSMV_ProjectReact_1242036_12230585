// src/actions/DetailsActions.js
import {
    DETAILS_STARTED,
    DETAILS_SUCCESS,
    DETAILS_FAILURE,
    PLAYER_SET_CONNECTED,
    PLAYER_SET_PLAYING,
} from "./Types";
import SpotifyService from "../services/SpotifyService";

;

export class DetailsActions {
    static setConnected(connected) {
        return { type: PLAYER_SET_CONNECTED, payload: { connected } };
    }

    static setPlaying(isPlaying) {
        return { type: PLAYER_SET_PLAYING, payload: { isPlaying } };
    }

    static detailsStarted(trackId) {
        return { type: DETAILS_STARTED, payload: { trackId } };
    }
    static detailsSuccess(trackId, track) {
        return { type: DETAILS_SUCCESS, payload: { trackId, track } };
    }
    static detailsFailure(trackId, message) {
        return { type: DETAILS_FAILURE, payload: { trackId, message } };
    }

    static async fetchTrackDetails(trackId, dispatch) {
        dispatch(DetailsActions.detailsStarted(trackId));
        try {
            const json = await SpotifyService.getTrackDetails(trackId);
            dispatch(DetailsActions.detailsSuccess(trackId, json));
        } catch (e) {
            dispatch(
                DetailsActions.detailsFailure(trackId, e?.message || "Erro a obter detalhes")
            );
        }
    }
}
