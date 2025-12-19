import React, { Component } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import AppContext from "../context/AppContext";
import PlaylistsActions from "../actions/PlaylistsActions";

export default class PlaylistDetailsScreen extends Component {
    static contextType = AppContext;

    componentDidMount() {
        this.load();
    }

    componentDidUpdate(prevProps) {
        if (prevProps.playlistId !== this.props.playlistId) this.load();
    }

    load = () => {
        const ctx = this.context || {};
        const dispatch = ctx.dispatch;
        const getState = () => (this.context?.state || {});
        if (typeof dispatch === "function" && this.props.playlistId) {
            PlaylistsActions.loadDetails(dispatch, getState, this.props.playlistId);
        }
    };

    openTrack = (t) => {
        const id = t?.id || "";
        const uri = t?.uri || "";
        if (!id) return;

        // passa fromPlaylist + uri para permitir “remover desta playlist” no Details (como no Android) :contentReference[oaicite:6]{index=6}
        router.push({
            pathname: "/details",
            params: { id, fromPlaylist: this.props.playlistId, trackUri: uri },
        });
    };

    renderItem = ({ item }) => (
        <TouchableOpacity style={styles.row} activeOpacity={0.85} onPress={() => this.openTrack(item)}>
            <Text style={styles.rowTxt} numberOfLines={1}>{item?.name || "Track"}</Text>
            <Text style={styles.sub} numberOfLines={1}>{(item?.artists?.[0]?.name) || ""}</Text>
        </TouchableOpacity>
    );

    render() {
        const state = this.context?.state || {};
        const d = state.playlistDetails || { loading: false, error: null, tracks: [] };

        return (
            <View style={styles.root}>
                <Text style={styles.title}>Playlist</Text>

                {d.loading ? <ActivityIndicator style={{ marginTop: 12 }} /> : null}
                {d.error ? <Text style={styles.error}>{d.error}</Text> : null}

                <FlatList
                    data={d.tracks}
                    keyExtractor={(it) => it?.id || it?.uri}
                    renderItem={this.renderItem}
                    contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
                />
            </View>
        );
    }
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: "#0f0f12" },
    title: { color: "white", fontSize: 28, fontWeight: "900", paddingTop: 40, paddingHorizontal: 16 },
    error: { color: "#ff6b6b", paddingHorizontal: 16, marginTop: 8 },

    row: {
        backgroundColor: "#14141a",
        borderColor: "#3a3a42",
        borderWidth: 2,
        borderRadius: 10,
        padding: 14,
        marginBottom: 12,
    },
    rowTxt: { color: "#eaeaea", fontSize: 18, fontWeight: "800" },
    sub: { color: "#bdbdbd", marginTop: 6, fontWeight: "600" },
});
