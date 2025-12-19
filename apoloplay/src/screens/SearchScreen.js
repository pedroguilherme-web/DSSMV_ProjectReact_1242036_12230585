// src/screens/SearchScreen.js
import React, { Component } from "react";
import { View, Text, TextInput, FlatList, TouchableOpacity, Image, StyleSheet } from "react-native";
import { useLocalSearchParams, router } from "expo-router";

import AppContext from "../context/AppContext";
import { SearchActions } from "../actions/SearchActions";

// Wrapper funcional (hook só aqui)
export default function SearchScreenRoute() {
    const { q } = useLocalSearchParams();
    return <SearchScreen initialQuery={q ? String(q) : ""} />;
}

class SearchScreen extends Component {
    static contextType = AppContext;

    constructor(props) {
        super(props);
        this.state = { query: props.initialQuery || "" };
        this._lastAutoQuery = "";
    }

    componentDidMount() {
        this.autoSearchIfNeeded();
    }

    componentDidUpdate(prevProps) {
        if (prevProps.initialQuery !== this.props.initialQuery) {
            const next = this.props.initialQuery || "";
            this.setState({ query: next }, () => this.autoSearchIfNeeded());
        }
    }

    autoSearchIfNeeded = () => {
        const dispatch = this.context?.dispatch;
        const q = (this.props.initialQuery || "").trim();
        if (!q || typeof dispatch !== "function") return;

        if (this._lastAutoQuery === q) return;
        this._lastAutoQuery = q;

        SearchActions.searchByTitle(q, dispatch);
    };

    submitSearch = () => {
        const dispatch = this.context?.dispatch;
        const q = (this.state.query || "").trim();
        if (!q || typeof dispatch !== "function") return;

        router.setParams({ q });
        this._lastAutoQuery = q;

        SearchActions.searchByTitle(q, dispatch);
    };

    onOpenDetails = (item) => {
        const id = item?.id || "";
        const trackUri = item?.uri || ""; // MUITO importante
        if (!id) return;

        router.push({
            pathname: "/details",
            params: { id, trackUri },
        });
    };

    renderItem = ({ item }) => {
        const title = item?.name || "";
        const artist = item?.artists?.[0]?.name || "";

        const imageUrl =
            item?.album?.images?.[2]?.url ||
            item?.album?.images?.[1]?.url ||
            item?.album?.images?.[0]?.url ||
            "";

        return (
            <TouchableOpacity onPress={() => this.onOpenDetails(item)} style={styles.row} activeOpacity={0.85}>
                {imageUrl ? (
                    <Image source={{ uri: imageUrl }} style={styles.cover} resizeMode="cover" />
                ) : (
                    <View style={[styles.cover, { backgroundColor: "#333" }]} />
                )}

                <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.title} numberOfLines={1}>
                        {title}
                    </Text>
                    <Text style={styles.artist} numberOfLines={1}>
                        {artist}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    render() {
        const state = this.context?.state || {};
        const search = state.search || { loading: false, error: null, results: [] };

        return (
            <View style={styles.root}>
                <TextInput
                    value={this.state.query}
                    onChangeText={(t) => this.setState({ query: t })}
                    placeholder="Procurar músicas"
                    placeholderTextColor="#666"
                    style={styles.input}
                    returnKeyType="search"
                    onSubmitEditing={this.submitSearch}
                />

                {search.loading ? <Text style={{ color: "white", marginTop: 12 }}>Loading...</Text> : null}
                {search.error ? <Text style={{ color: "#ff6b6b", marginTop: 12 }}>{search.error}</Text> : null}

                <FlatList
                    style={{ marginTop: 14 }}
                    data={search.results || []}
                    keyExtractor={(it) => String(it?.id)}
                    renderItem={this.renderItem}
                    keyboardShouldPersistTaps="handled"
                    initialNumToRender={12}
                    maxToRenderPerBatch={12}
                    windowSize={7}
                    removeClippedSubviews
                />
            </View>
        );
    }
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: "#0f0f12", padding: 16, paddingTop: 40 },
    input: {
        height: 54,
        borderRadius: 16,
        backgroundColor: "white",
        paddingHorizontal: 14,
        color: "black",
    },
    row: {
        flexDirection: "row",
        padding: 12,
        borderRadius: 12,
        backgroundColor: "#1b1b1f",
        marginBottom: 10,
        alignItems: "center",
    },
    cover: { width: 54, height: 54, borderRadius: 10, backgroundColor: "#333" },
    title: { color: "white", fontSize: 16, fontWeight: "700" },
    artist: { color: "#bdbdbd", marginTop: 2 },
});
