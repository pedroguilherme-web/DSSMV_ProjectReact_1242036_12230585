// src/services/SpotifyAuthService.js
const CLIENT_ID = "7b7105fe7abf4c13911b13a910f79cff";
const CLIENT_SECRET = "bf5f5e0affaa4a36985591b0a1e767ed";

export default class SpotifyAuthService {
    static _appToken = "";
    static _appTokenExp = 0;

    static async getAppToken() {
        const now = Date.now();

        // 1. Se já temos token válido em cache, usa-o
        if (SpotifyAuthService._appToken && now < SpotifyAuthService._appTokenExp) {
            return SpotifyAuthService._appToken;
        }

        // 2. Cria a string "CLIENT_ID:CLIENT_SECRET" e codifica em Base64 manualmente
        const creds = `${CLIENT_ID}:${CLIENT_SECRET}`;
        const b64 = this.encodeBase64(creds);

        try {
            console.log("[SpotifyAuthService] A pedir App Token (silencioso)...");

            const res = await fetch("https://accounts.spotify.com/api/token", {
                method: "POST",
                headers: {
                    Authorization: `Basic ${b64}`,
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: "grant_type=client_credentials",
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(`Falha App Token: ${res.status} - ${text}`);
            }

            const json = await res.json();

            // Guarda o token e define a validade (menos 60s por segurança)
            const expiresIn = Number(json?.expires_in || 3600);
            SpotifyAuthService._appToken = json?.access_token || "";
            SpotifyAuthService._appTokenExp = Date.now() + (expiresIn - 60) * 1000;

            console.log("[SpotifyAuthService] App Token obtido com sucesso!");
            return SpotifyAuthService._appToken;

        } catch (error) {
            console.log("[SpotifyAuthService] Erro crítico:", error);
            throw error;
        }
    }

    // --- A SOLUÇÃO MÁGICA ---
    // Esta função faz o mesmo que o android.util.Base64 sem precisar de bibliotecas extra
    static encodeBase64(input) {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
        let str = input;
        let output = '';

        for (let block = 0, charCode, i = 0, map = chars;
             str.charAt(i | 0) || (map = '=', i % 1);
             output += map.charAt(63 & block >> 8 - i % 1 * 8)) {

            charCode = str.charCodeAt(i += 3/4);

            if (charCode > 0xFF) {
                throw new Error("'btoa' failed: The string to be encoded contains characters outside of the Latin1 range.");
            }

            block = block << 8 | charCode;
        }

        return output;
    }
}