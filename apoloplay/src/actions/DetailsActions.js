import {
    DETAILS_STARTED,
    DETAILS_SUCCESS,
    DETAILS_FAILURE,
    PLAYER_SET_CONNECTED,
    PLAYER_SET_PLAYING,
} from "./Types";

// src/actions/TrendingActions.js
import SpotifyService from "../services/SpotifyService";

export class DetailsActions {
    static detailsStarted() {
        return { type: DETAILS_STARTED };
    }

    static detailsSuccess(track) {
        return { type: DETAILS_SUCCESS, payload: { track } };
    }

    static detailsFailure(message) {
        return { type: DETAILS_FAILURE, payload: { message } };
    }

    static setConnected(connected) {
        return { type: PLAYER_SET_CONNECTED, payload: { connected } };
    }

    static setPlaying(isPlaying) {
        return { type: PLAYER_SET_PLAYING, payload: { isPlaying } };
    }

    static async fetchTrackDetails(trackId, dispatch) {
        dispatch(DetailsActions.detailsStarted());
        try {
            const json = await SpotifyService.getTrackDetails(trackId);
            dispatch(DetailsActions.detailsSuccess(json));
        } catch (e) {
            dispatch(DetailsActions.detailsFailure(e?.message || "Erro a obter detalhes"));
        }
    }
}
