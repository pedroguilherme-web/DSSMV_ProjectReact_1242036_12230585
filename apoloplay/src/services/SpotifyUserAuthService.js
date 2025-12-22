import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";

WebBrowser.maybeCompleteAuthSession();

const TAG = "[SpotifyUserAuthService]";

const CLIENT_ID = "7b7105fe7abf4c13911b13a910f79cff";

const SCOPES = [
    "playlist-read-private",
    "playlist-read-collaborative",
    "playlist-modify-public",
    "playlist-modify-private",
    "user-read-email",
    "user-read-private",
];

const discovery = {
    authorizationEndpoint: "https://accounts.spotify.com/authorize",
    tokenEndpoint: "https://accounts.spotify.com/api/token",
};

export default class SpotifyUserAuthService {
    static getRedirectUri() {
        const redirectUri = AuthSession.makeRedirectUri({
            scheme: "com.example.apoloplay",
            path: "callback",
        });
        console.log(TAG, "redirectUri =", redirectUri);
        return redirectUri;
    }


    static async login() {
        console.log(TAG, "login() start");

        const redirectUri = SpotifyUserAuthService.getRedirectUri();

        const request = new AuthSession.AuthRequest({
            clientId: CLIENT_ID,
            redirectUri,
            scopes: SCOPES,
            responseType: AuthSession.ResponseType.Code,
            usePKCE: true,
        });

        console.log(TAG, "AuthRequest created. scopes =", SCOPES.join(" "));

        // ✅ Isto abre o browser (Custom Tab) e volta via deep link
        const result = await request.promptAsync(discovery, {
            useProxy: false, // dev-build -> false
        });

        console.log(TAG, "promptAsync result =", JSON.stringify(result));

        // 👇 aqui está o teu caso
        if (result.type !== "success") {
            // cancel/dismiss/error
            const msg =
                result.type === "dismiss"
                    ? "Login fechado (dismiss). Normalmente é redirect URI não registado no Spotify Dashboard."
                    : `Login não foi success (type=${result.type})`;

            throw new Error(msg);
        }

        const code = result.params?.code;
        if (!code) {
            const err = result.params?.error_description || result.params?.error || "Não veio o code do Spotify.";
            throw new Error(err);
        }

        console.log(TAG, "Got code. Exchanging for token...");

        const tokenRes = await AuthSession.exchangeCodeAsync(
            {
                clientId: CLIENT_ID,
                code,
                redirectUri,
                extraParams: {
                    code_verifier: request.codeVerifier,
                },
            },
            discovery
        );

        console.log(TAG, "tokenRes =", JSON.stringify(tokenRes));

        const accessToken = tokenRes?.accessToken || "";
        if (!accessToken) throw new Error("Token não recebido do Spotify.");

        console.log(TAG, "login() SUCCESS token len =", accessToken.length);
        return accessToken;
    }
}
