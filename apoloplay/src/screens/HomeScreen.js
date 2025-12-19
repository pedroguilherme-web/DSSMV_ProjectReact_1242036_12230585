// src/screens/HomeScreen.js
import React, { Component } from "react";
import { View, Text, StyleSheet, Keyboard, ActivityIndicator } from "react-native";
import { router } from "expo-router";

import AppContext from "../context/AppContext";

import HomeTopTiles from "../components/HomeTopTiles";
import SearchBar from "../components/SearchBar";
import TrendingAutoCarousel from "../components/trending/TrendingAutoCarousel";
import TrendingActions from "../actions/TrendingActions";

export default class HomeScreen extends Component {
    static contextType = AppContext;

    constructor(props) {
        super(props);
        this.state = { query: "" };
    }

    componentDidMount() {
        this.loadTrendingIfNeeded();
    }

    loadTrendingIfNeeded = () => {
        const ctx = this.context || {};
        const dispatch = ctx.dispatch;
        const trending = ctx.state?.trending;

        if (typeof dispatch !== "function") return;
        if (trending?.loading) return;
        if (trending?.items && trending.items.length > 0) return;

        TrendingActions.fetchTrending(dispatch);
    };

    onSubmitSearch = () => {
        const q = (this.state.query || "").trim();
        if (!q) return;

        Keyboard.dismiss();
        router.push({ pathname: "/search", params: { q } });
    };

    onOpenPlaylists = () => router.push("/playlists");
    onOpenShazam = () => {
        // se tiveres screen shazam/recognize, mete aqui:
        // router.push("/shazam");
    };

    // normaliza: tanto pode vir {track:{...}} como track puro
    normalizeTrack = (item) => (item?.track ? item.track : item);

    // ✅ extrai o ID de spotify:track:XXXX ou https://open.spotify.com/track/XXXX
    extractTrackId = (uri) => {
        const u = String(uri || "").trim();
        if (!u) return "";

        // spotify:track:XXXX
        const parts = u.split(":");
        if (parts.length >= 3 && parts[1] === "track" && parts[2]) return parts[2];

        // https://open.spotify.com/track/XXXX?...
        const m = u.match(/open\.spotify\.com\/track\/([A-Za-z0-9]+)/);
        if (m?.[1]) return m[1];

        return "";
    };

    onOpenTrendingItem = (item) => {
        const t = this.normalizeTrack(item);

        const trackUri = t?.uri || item?.spotifyTrackUri || item?.uri || "";

        // ✅ se vier Track do Spotify API: tem id
        // ✅ se vier Music (teu modelo): pode não ter id, então extraímos do uri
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

        return (
            <View style={styles.root}>
                <View style={styles.container}>
                    <HomeTopTiles onPlaylists={this.onOpenPlaylists} onShazam={this.onOpenShazam} />

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Trending</Text>

                        {trending.loading ? (
                            <ActivityIndicator style={{ marginTop: 14 }} />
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
