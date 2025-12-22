import React, { Component } from "react";
import { View, Text, StyleSheet, Keyboard, ActivityIndicator } from "react-native";
import { router } from "expo-router";

import AppContext from "../context/AppContext";

import HomeTopTiles from "../components/HomeTopTiles";
import SearchBar from "../components/SearchBar";
import TrendingAutoCarousel from "../components/trending/TrendingAutoCarousel";
import TrendingActions from "../actions/TrendingActions";
import SessionActions from "../actions/SessionActions";

export default class HomeScreen extends Component {
    static contextType = AppContext;

    constructor(props) {
        super(props);
        this.state = {
            query: ""
        };
    }

    async componentDidMount() {
        // 1. Tenta recuperar sessão antiga (se existir) SILENCIOSAMENTE.
        // Se não existir, NÃO abre browser, continua anonimamente.
        await this.tryRestoreSessionSilent();

        // 2. Carrega o Trending.
        // ISTO É O SEGREDO: O TrendingActions usa o "App Token" que é obtido
        // automaticamente em background (sem web page), tal como no Android.
        this.loadTrending();
    }

    tryRestoreSessionSilent = async () => {
        const { dispatch } = this.context;
        // Tenta ler do disco. Se falhar, não faz mal, seguimos com App Token.
        if (SessionActions.restoreSession) {
            await SessionActions.restoreSession(dispatch);
        }
    };

    loadTrending = () => {
        const { dispatch, state } = this.context;
        const trending = state?.trending;

        if (typeof dispatch !== "function") return;

        // Se já temos dados ou já está a carregar, não fazemos nada
        if (trending?.loading) return;
        if (trending?.items && trending.items.length > 0) return;

        // Dispara a ação. O reducer vai meter loading=true -> SPINNER aparece
        // O Service vai buscar o token interno sozinho -> SPINNER desaparece -> Dados aparecem
        TrendingActions.fetchTrending(dispatch);
    };

    onSubmitSearch = () => {
        const q = (this.state.query || "").trim();
        if (!q) return;

        Keyboard.dismiss();
        router.push({ pathname: "/search", params: { q } });
    };

    onOpenPlaylists = () => {
        const { state, dispatch } = this.context;

        // AQUI sim, se o utilizador quiser ver as SUAS playlists e não tiver sessão,
        // pedimos login. Até lá, a app funcionou sem chatear.
        if (!state?.session?.userToken) {
            SessionActions.loginSpotify(dispatch).then((token) => {
                if(token) router.push("/playlists");
            });
        } else {
            router.push("/playlists");
        }
    };

    onOpenShazam = () => {
        // router.push("/shazam");
    };

    // Utils
    normalizeTrack = (item) => (item?.track ? item.track : item);

    extractTrackId = (uri) => {
        const u = String(uri || "").trim();
        if (!u) return "";
        const parts = u.split(":");
        if (parts.length >= 3 && parts[1] === "track" && parts[2]) return parts[2];
        const m = u.match(/open\.spotify\.com\/track\/([A-Za-z0-9]+)/);
        if (m?.[1]) return m[1];
        return "";
    };

    onOpenTrendingItem = (item) => {
        const t = this.normalizeTrack(item);
        const trackUri = t?.uri || item?.spotifyTrackUri || item?.uri || "";
        let id = t?.id || item?.id || "";
        if (!id && trackUri) id = this.extractTrackId(trackUri);

        if (!id) return;
        router.push({
            pathname: "/details",
            params: { id: String(id), trackUri: trackUri ? String(trackUri) : "" },
        });
    };

    render() {
        const ctx = this.context || {};
        const trending = ctx.state?.trending || { loading: false, error: null, items: [] };

        // Se o trending estiver a carregar, mostramos o SPINNER no ecrã todo ou na secção
        // Como o trending é a principal coisa do ecrã, podemos mostrar no carrossel.

        return (
            <View style={styles.root}>
                <View style={styles.container}>
                    <HomeTopTiles onPlaylists={this.onOpenPlaylists} onShazam={this.onOpenShazam} />

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Trending</Text>

                        {/* AQUI ESTÁ O COMPORTAMENTO "ANDROID":
                            Se loading é true (logo ao abrir app), mostra Spinner.
                            Quando o App Token chega silenciosamente, muda para o Carrossel. */}
                        {trending.loading ? (
                            <View style={{ height: 200, justifyContent: 'center', alignItems: 'center' }}>
                                <ActivityIndicator size="large" color="#d6c5ff" />
                            </View>
                        ) : trending.error ? (
                            <Text style={styles.error}>{trending.error}</Text>
                        ) : (
                            <TrendingAutoCarousel
                                items={trending.items}
                                autoPlay
                                onPressItem={this.onOpenTrendingItem}
                                getTitle={(item) => {
                                    const t = item?.track ? item.track : item;
                                    return t?.name || item?.title || "";
                                }}
                                getImageUrl={(item) => {
                                    const t = item?.track ? item.track : item;
                                    return (
                                        t?.album?.images?.[0]?.url ||
                                        t?.album?.images?.[1]?.url ||
                                        t?.album?.images?.[2]?.url ||
                                        item?.imageUrl ||
                                        item?.coverUrl ||
                                        null
                                    );
                                }}
                            />
                        )}

                        <View style={{ marginTop: 18, paddingHorizontal: 16 }}>
                            <SearchBar
                                value={this.state.query}
                                onChangeText={(t) => this.setState({ query: t })}
                                onSubmitEditing={this.onSubmitSearch}
                            />
                        </View>
                    </View>
                </View>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: "#0f0f12" },
    container: { flex: 1, paddingTop: 40 },
    section: { marginTop: 14 },
    sectionTitle: { color: "white", fontSize: 22, fontWeight: "800", paddingHorizontal: 16 },
    error: { color: "#ff6b6b", marginTop: 10, fontWeight: "700", paddingHorizontal: 16 },
});