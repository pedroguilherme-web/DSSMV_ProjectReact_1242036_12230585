import { Buffer } from "buffer";

const CLIENT_ID = "7b7105fe7abf4c13911b13a910f79cff";
const CLIENT_SECRET = "bf5f5e0affaa4a36985591b0a1e767ed";

export default class SpotifyAuthService {
    static _appToken = "";
    static _appTokenExp = 0; // epoch ms

    static async getAppToken() {
        const now = Date.now();
        if (SpotifyAuthService._appToken && now < SpotifyAuthService._appTokenExp) {
            return SpotifyAuthService._appToken;
        }

        const creds = `${CLIENT_ID}:${CLIENT_SECRET}`;
        const b64 = Buffer.from(creds, "utf8").toString("base64"); // equivalente ao NO_WRAP
        const res = await fetch("https://accounts.spotify.com/api/token", {
            method: "POST",
            headers: {
                Authorization: `Basic ${b64}`,
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: "grant_type=client_credentials",
        });

        const json = await res.json().catch(() => ({}));

        if (!res.ok) {
            const msg =
                json?.error_description ||
                json?.error ||
                `Falha token app: HTTP ${res.status}`;
            throw new Error(msg);
        }

        // guarda com “folga”
        const expiresIn = Number(json?.expires_in || 3600);
        SpotifyAuthService._appToken = json?.access_token || "";
        SpotifyAuthService._appTokenExp = Date.now() + (expiresIn - 60) * 1000;

        return SpotifyAuthService._appToken;
    }
}
