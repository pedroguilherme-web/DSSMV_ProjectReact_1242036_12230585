import { SEARCH_STARTED, SEARCH_SUCCESS, SEARCH_FAILURE, SELECT_TRACK } from "./Types";

import SpotifyService from "../services/SpotifyService";

export class SearchActions {

    static searchStarted(query) {
        return { type: SEARCH_STARTED, payload: { query } };
    }


    static searchSuccess(items) {
        return { type: SEARCH_SUCCESS, payload: { items } };
    }

    static searchFailure(message) {
        return { type: SEARCH_FAILURE, payload: { message } };
    }

    static selectTrack(track) {
        return { type: SELECT_TRACK, payload: { track } };
    }

    // ✅ Igual ao Android SearchRepositoryImpl: search -> (se não houver appToken, pede) -> search
    static async searchByTitle(title, dispatch) {
        const q = (title || "").trim();
        if (!q) return;

        if (typeof dispatch !== "function") {
            throw new Error(`dispatch inválido (esperava função). Recebi: ${typeof dispatch}`);
        }

        dispatch(SearchActions.searchStarted(q));

        try {
            const json = await SpotifyService.searchTracksByTitle(q); // usa token de APP internamente
            const items = json?.tracks?.items && Array.isArray(json.tracks.items) ? json.tracks.items : [];
            dispatch(SearchActions.searchSuccess(items));
        } catch (e) {
            dispatch(SearchActions.searchFailure(e?.message || "Erro a pesquisar"));
        }
    }
}
