import React, { Component } from "react";
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, Pressable, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import AppContext from "../context/AppContext";
import PlaylistsActions from "../actions/PlaylistsActions";

export default class PlaylistsScreen extends Component {
    static contextType = AppContext;

    state = { menu: { visible: false, playlist: null } };

    componentDidMount() {
        this.load();
    }

    load = () => {
        const ctx = this.context || {};
        const dispatch = ctx.dispatch;
        const getState = () => (this.context?.state || {});
        if (typeof dispatch === "function") {
            PlaylistsActions.load(dispatch, getState);
        }
    };

    openPlaylist = (pl) => {
        router.push({ pathname: "/playlists/" + pl.id });
    };

    openMenu = (pl) => this.setState({ menu: { visible: true, playlist: pl } });
    closeMenu = () => this.setState({ menu: { visible: false, playlist: null } });

    onDelete = async () => {
        const pl = this.state.menu.playlist;
        this.closeMenu();

        const ctx = this.context || {};
        const dispatch = ctx.dispatch;
        const getState = () => (this.context?.state || {});
        if (typeof dispatch !== "function" || !pl?.id) return;

        await PlaylistsActions.removePlaylist(dispatch, getState, pl.id);
    };

    renderItem = ({ item }) => (
        <TouchableOpacity
            activeOpacity={0.85}
            style={styles.card}
            onPress={() => this.openPlaylist(item)}
            onLongPress={() => this.openMenu(item)}
        >
            <Text style={styles.name} numberOfLines={1}>{item?.name || "Playlist"}</Text>
        </TouchableOpacity>
    );

    render() {
        const state = this.context?.state || {};
        const pl = state.playlists || { loading: false, error: null, items: [] };

        return (
            <View style={styles.root}>
                <Text style={styles.title}>Playlists</Text>

                {pl.loading ? <ActivityIndicator style={{ marginTop: 14 }} /> : null}
                {pl.error ? <Text style={styles.error}>{pl.error}</Text> : null}

                <FlatList
                    data={pl.items}
                    keyExtractor={(it) => it?.id}
                    renderItem={this.renderItem}
                    contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
                />

                {/* + (vai para Search, como no Android) */}
                <TouchableOpacity style={styles.fab} activeOpacity={0.85} onPress={() => router.push("/search")}>
                    <Text style={styles.fabTxt}>＋</Text>
                </TouchableOpacity>

                {/* menu eliminar */}
                <Modal visible={this.state.menu.visible} transparent animationType="fade" onRequestClose={this.closeMenu}>
                    <Pressable style={styles.backdrop} onPress={this.closeMenu}>
                        <View style={styles.menuCard}>
                            <Pressable style={styles.menuItem} onPress={this.onDelete}>
                                <Text style={styles.menuText}>Eliminar playlist</Text>
                            </Pressable>
                        </View>
                    </Pressable>
                </Modal>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: "#0f0f12" },
    title: { color: "white", fontSize: 34, fontWeight: "900", paddingTop: 40, paddingHorizontal: 16 },

    card: {
        backgroundColor: "#14141a",
        borderColor: "#3a3a42",
        borderWidth: 2,
        borderRadius: 10,
        padding: 18,
        marginBottom: 12,
    },
    name: { color: "#cfcfcf", fontSize: 22, fontWeight: "700" },
    error: { color: "#ff6b6b", paddingHorizontal: 16, marginTop: 8 },

    fab: {
        position: "absolute",
        right: 18,
        bottom: 26,
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: "#162545",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 2,
        borderColor: "#2e4a80",
    },
    fabTxt: { color: "#d6c5ff", fontSize: 34, fontWeight: "900" },

    backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.25)" },
    menuCard: {
        position: "absolute",
        left: 16,
        top: 140,
        width: 240,
        backgroundColor: "#2b2b30",
        borderRadius: 14,
        paddingVertical: 6,
        paddingHorizontal: 12,
    },
    menuItem: { paddingVertical: 14 },
    menuText: { color: "white", fontSize: 20, fontWeight: "700" },
});
