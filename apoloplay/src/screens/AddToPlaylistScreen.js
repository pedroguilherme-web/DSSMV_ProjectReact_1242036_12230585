import React, { Component } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import AppContext from "../context/AppContext";
import PlaylistsActions from "../actions/PlaylistsActions";

export default class AddToPlaylistScreen extends Component {
    static contextType = AppContext;

    state = { newName: "" };

    componentDidMount() {
        const ctx = this.context || {};
        const dispatch = ctx.dispatch;
        const getState = () => (this.context?.state || {});
        if (typeof dispatch === "function") {
            PlaylistsActions.startAddFlow(dispatch, getState);
        }
    }

    componentWillUnmount() {
        const dispatch = this.context?.dispatch;
        if (typeof dispatch === "function") PlaylistsActions.resetAddFlow(dispatch);
    }

    addTo = async (playlistId) => {
        const ctx = this.context || {};
        const dispatch = ctx.dispatch;
        const getState = () => (this.context?.state || {});
        const trackUri = this.props.trackUri || "";

        if (typeof dispatch !== "function" || !playlistId || !trackUri) return;

        await PlaylistsActions.addTrack(dispatch, getState, playlistId, trackUri);
        router.back();
    };

    create = async () => {
        const name = (this.state.newName || "").trim();
        if (!name) return;

        const ctx = this.context || {};
        const dispatch = ctx.dispatch;
        const getState = () => (this.context?.state || {});

        if (typeof dispatch !== "function") return;

        await PlaylistsActions.create(dispatch, getState, name);
        this.setState({ newName: "" });

        // refresh list no add flow
        await PlaylistsActions.startAddFlow(dispatch, getState);
    };

    renderItem = ({ item }) => (
        <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={() => this.addTo(item.id)}>
            <Text style={styles.name} numberOfLines={1}>{item?.name || "Playlist"}</Text>
        </TouchableOpacity>
    );

    render() {
        const state = this.context?.state || {};
        const a = state.addToPlaylist || { loading: false, error: null, items: [] };

        return (
            <View style={styles.root}>
                <Text style={styles.title}>Adicionar à playlist</Text>

                {a.loading ? <ActivityIndicator style={{ marginTop: 12 }} /> : null}
                {a.error ? <Text style={styles.error}>{a.error}</Text> : null}

                <View style={styles.createRow}>
                    <TextInput
                        value={this.state.newName}
                        onChangeText={(t) => this.setState({ newName: t })}
                        placeholder="Nome nova playlist"
                        placeholderTextColor="#a0a0a0"
                        style={styles.input}
                    />
                    <TouchableOpacity style={styles.btn} activeOpacity={0.85} onPress={this.create}>
                        <Text style={styles.btnTxt}>Criar</Text>
                    </TouchableOpacity>
                </View>

                <FlatList
                    data={a.items}
                    keyExtractor={(it) => it?.id}
                    renderItem={this.renderItem}
                    contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
                />
            </View>
        );
    }
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: "#0f0f12" },
    title: { color: "white", fontSize: 24, fontWeight: "900", paddingTop: 40, paddingHorizontal: 16 },
    error: { color: "#ff6b6b", paddingHorizontal: 16, marginTop: 8 },

    createRow: { flexDirection: "row", paddingHorizontal: 16, gap: 10, marginTop: 14 },
    input: {
        flex: 1,
        backgroundColor: "#14141a",
        borderWidth: 2,
        borderColor: "#3a3a42",
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 10,
        color: "white",
        fontWeight: "700",
    },
    btn: { backgroundColor: "#d6c5ff", borderRadius: 12, paddingHorizontal: 14, justifyContent: "center" },
    btnTxt: { color: "#1a1a1a", fontWeight: "900" },

    card: {
        backgroundColor: "#14141a",
        borderColor: "#3a3a42",
        borderWidth: 2,
        borderRadius: 10,
        padding: 16,
        marginBottom: 12,
    },
    name: { color: "#cfcfcf", fontSize: 18, fontWeight: "800" },
});
