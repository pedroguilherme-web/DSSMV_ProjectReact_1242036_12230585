// services/SpotifyService.js
import ApiClient from "./ApiClient";
import SpotifyAuthService from "./SpotifyAuthService";

export default class SpotifyService {
    static BASE = "https://api.spotify.com/v1"; // CORREÇÃO: O URL base oficial da API do Spotify é este

    // ---------- helpers ----------
    static async _get(url, token) {
        return await ApiClient.makeRequestToWS(url, {
            method: "GET",
            headers: { Authorization: `Bearer ${token}` },
        });
    }

    static async _post(url, token, bodyObj) {
        return await ApiClient.makeRequestToWS(url, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: bodyObj ? JSON.stringify(bodyObj) : undefined,
        });
    }

    static async _delete(url, token, bodyObj) {
        return await ApiClient.makeRequestToWS(url, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: bodyObj ? JSON.stringify(bodyObj) : undefined,
        });
    }

    // =========================================================
    // APP TOKEN (Client Credentials) -> search, details, trending público
    // =========================================================
    static async searchTracksByTitle(title) {
        const q = encodeURIComponent(title);
        const url = `${this.BASE}/search?q=${q}&type=track&limit=30`;
        const appToken = await SpotifyAuthService.getAppToken();
        return await this._get(url, appToken);
    }

    static async getTrackDetails(trackId) {
        const url = `${this.BASE}/tracks/${trackId}`;
        const appToken = await SpotifyAuthService.getAppToken();
        return await this._get(url, appToken);
    }

    // ✅ Mantém o nome antigo para compatibilidade
    static async getPlaylistTracks(playlistId, limit = 30, offset = 0) {
        return await this.getPlaylistTracksPublic(playlistId, limit, offset);
    }

    // Trending (playlist pública)
    static async getPlaylistTracksPublic(playlistId, limit = 30, offset = 0) {
        const url = `${this.BASE}/playlists/${playlistId}/tracks?limit=${limit}&offset=${offset}`;
        const appToken = await SpotifyAuthService.getAppToken();
        return await this._get(url, appToken);
    }

    // =========================================================
    // USER TOKEN (login do utilizador) -> playlists do user, add/remove, etc.
    // =========================================================
    static async getMe(userToken) {
        const url = `${this.BASE}/me`;
        return await this._get(url, userToken);
    }

    static async getMyPlaylists(userToken, limit = 50, offset = 0) {
        const url = `${this.BASE}/me/playlists?limit=${limit}&offset=${offset}`;
        return await this._get(url, userToken);
    }

    static async createPlaylist(userToken, userId, name, isPublic = false) {
        const url = `${this.BASE}/users/${userId}/playlists`;
        return await this._post(url, userToken, { name, public: !!isPublic });
    }

    static async deletePlaylist(userToken, playlistId) {
        // No Spotify, eliminar = Unfollow
        const url = `${this.BASE}/playlists/${playlistId}/followers`;
        return await this._delete(url, userToken);
    }

    static async getPlaylistTracksUser(userToken, playlistId, limit = 100, offset = 0) {
        const url = `${this.BASE}/playlists/${playlistId}/tracks?limit=${limit}&offset=${offset}`;
        return await this._get(url, userToken);
    }

    static async addTracks(userToken, playlistId, urisCsv) {
        // urisCsv deve vir separado por vírgulas ou passado via body.
        // O método POST aceita query param 'uris' OU body JSON.
        // Aqui mantemos a tua lógica de query param:
        const url = `${this.BASE}/playlists/${playlistId}/tracks?uris=${encodeURIComponent(urisCsv)}`;
        return await this._post(url, userToken, null);
    }

    static async removeTracks(userToken, playlistId, uris) {
        const url = `${this.BASE}/playlists/${playlistId}/tracks`;
        // O endpoint DELETE exige um body com { "tracks": [{ "uri": "..." }] }
        return await this._delete(url, userToken, {
            tracks: (uris || []).map((uri) => ({ uri })),
        });
    }
}