// services/ApiClient.js
export default class ApiClient {
    static async makeRequestToWS(url, options = {}) {
        const r = await fetch(url, options);

        if (!r.ok) {
            const errText = await r.text();
            throw new Error(errText || `HTTP ${r.status}`);
        }

        const text = await r.text();
        if (!text) return true;         // 👈 importante (DELETE do Spotify pode vir vazio)

        try {
            return JSON.parse(text);
        } catch {
            return text;
        }
    }
}
