import { TRENDING_STARTED, TRENDING_SUCCESS, TRENDING_FAILURE } from "./Types";
import SpotifyService from "../services/SpotifyService";
import MusicMapper from "../mapper/MusicMapper";

// mesmo ID do Android (TOP_100_GLOBAL_ID)
const TOP_100_GLOBAL_ID = "5ABHKGoOzxkaa28ttQV9sE";

export default class TrendingActions {
    static started() {
        return { type: TRENDING_STARTED };
    }

    static success(items) {
        return { type: TRENDING_SUCCESS, payload: { items } };
    }

    static failure(message) {
        return { type: TRENDING_FAILURE, payload: { message } };
    }

    static async fetchTrending(dispatch) {
        if (typeof dispatch !== "function") return;

        dispatch(TrendingActions.started());
        try {
            const json = await SpotifyService.getPlaylistTracks(TOP_100_GLOBAL_ID, 30, 0);
            const items = MusicMapper.fromPlaylistTracks(json);
            dispatch(TrendingActions.success(items));
        } catch (e) {
            dispatch(TrendingActions.failure(e?.message || "Erro a carregar Trending"));
        }
    }
}
