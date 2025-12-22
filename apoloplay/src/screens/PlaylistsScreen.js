import React, { Component } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Modal,
    Pressable,
    ActivityIndicator,
} from "react-native";
import { router } from "expo-router";

import AppContext from "../context/AppContext";
import PlaylistsActions from "../actions/PlaylistsActions";
import SessionActions from "../actions/SessionActions";

const TAG = "[PlaylistsScreen]";

export default class PlaylistsScreen extends Component {
    static contextType = AppContext;

    state = { menu: { visible: false, playlist: null } };

    // ✅ guards
    _lastTokenSeen = null;
    _didTriggerLogin = false;
    _didLoadPlaylistsForToken = "";
    _navLock = false;

    componentDidMount() {
        console.log(TAG, "componentDidMount()");
        this.checkSessionAndLoad("mount");

        // grava token atual como "visto"
        this._lastTokenSeen = this.context?.state?.session?.userToken || "";
    }

    componentDidUpdate() {
        const tokenNow = this.context?.state?.session?.userToken || "";

        // ✅ só reagir quando token muda
        if (tokenNow !== this._lastTokenSeen) {
            this._lastTokenSeen = tokenNow;
            console.log(TAG, "token mudou -> checkSessionAndLoad");
            this.checkSessionAndLoad("token-changed");
        }
    }

    checkSessionAndLoad = (origin = "unknown") => {
        const { state, dispatch } = this.context;
        const session = state.session || { userToken: null, loading: false };
        const playlists = state.playlists || { items: [], loading: false };

        if (session.userToken) {
            this._didTriggerLogin = false;

            const token = session.userToken;
            const shouldLoad =
                playlists.items.length === 0 &&
                !playlists.loading &&
                !playlists.error &&
                this._didLoadPlaylistsForToken !== token;

            if (shouldLoad) {
                this._didLoadPlaylistsForToken = token;
                console.log(TAG, `(${origin}) Token detetado. A carregar playlists...`);
                PlaylistsActions.load(dispatch, this.context.state, token);
            }
            return;
        }

        if (!session.userToken && !session.loading) {
            if (this._didTriggerLogin) return;
            this._didTriggerLogin = true;

            console.log(TAG, `(${origin}) Sem token. A iniciar login...`);
            SessionActions.loginSpotify(dispatch);
        }
    };

    forceLogin = async () => {
        const { dispatch } = this.context;
        console.log(TAG, "forceLogin() manual");
        this._didTriggerLogin = false;
        this._didLoadPlaylistsForToken = "";
        await SessionActions.loginSpotify(dispatch);
    };

    handleDeletePlaylist = async () => {
        const { playlist } = this.state.menu;
        if (!playlist?.id) return;

        console.log(TAG, "A eliminar playlist:", playlist.name);

        const { dispatch, state } = this.context;
        const getState = () => state;

        this.closeMenu();
        await PlaylistsActions.removePlaylist(dispatch, getState, playlist.id);

        // permitir reload se necessário
        this._didLoadPlaylistsForToken = "";
    };

    openPlaylist = (pl) => {
        if (!pl?.id) return;

        if (this._navLock) return;
        this._navLock = true;

        console.log(TAG, "openPlaylist()", pl.id);

        router.push({
            pathname: "/playlist-details",
            params: { id: String(pl.id) },
        });

        setTimeout(() => (this._navLock = false), 700);
    };

    openMenu = (pl) => this.setState({ menu: { visible: true, playlist: pl } });
    closeMenu = () => this.setState({ menu: { visible: false, playlist: null } });

    renderItem = ({ item }) => (
        <TouchableOpacity
            activeOpacity={0.85}
            style={styles.card}
            onPress={() => this.openPlaylist(item)}
            onLongPress={() => this.openMenu(item)}
            delayLongPress={350}
        >
            <Text style={styles.name} numberOfLines={1}>{item?.name || "Playlist"}</Text>
        </TouchableOpacity>
    );

    render() {
        const state = this.context?.state || {};
        const pl = state.playlists || { loading: false, error: null, items: [] };
        const session = state.session || { loading: false, error: null, userToken: "" };

        const isBusy = session.loading || pl.loading;

        return (
            <View style={styles.root}>
                <Text style={styles.title}>Playlists</Text>

                {isBusy && <ActivityIndicator size="large" color="#d6c5ff" style={{ marginTop: 24 }} />}

                {!isBusy && session.error && <Text style={styles.error}>Erro Login: {session.error}</Text>}
                {!isBusy && pl.error && <Text style={styles.error}>Erro Playlists: {pl.error}</Text>}

                {!isBusy && (
                    <FlatList
                        data={pl.items || []}
                        keyExtractor={(it) => String(it?.id)}
                        renderItem={this.renderItem}
                        contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
                        ListEmptyComponent={
                            session.userToken && !pl.error ? (
                                <Text style={styles.emptyTxt}>Nenhuma playlist encontrada.</Text>
                            ) : null
                        }
                    />
                )}

                {session.error && !isBusy && (
                    <TouchableOpacity style={styles.debugBtn} onPress={this.forceLogin} activeOpacity={0.85}>
                        <Text style={styles.debugBtnTxt}>Tentar Login Novamente</Text>
                    </TouchableOpacity>
                )}

                <TouchableOpacity style={styles.fab} activeOpacity={0.85} onPress={() => router.push("/search")}>
                    <Text style={styles.fabTxt}>＋</Text>
                </TouchableOpacity>

                <Modal visible={this.state.menu.visible} transparent animationType="fade" onRequestClose={this.closeMenu}>
                    <View style={styles.backdrop}>
                        <Pressable style={StyleSheet.absoluteFill} onPress={this.closeMenu} />
                        <View style={styles.menuCard}>
                            <Pressable style={styles.menuItem} onPress={this.handleDeletePlaylist}>
                                <Text style={[styles.menuText, { color: "#ff4444" }]}>Eliminar playlist</Text>
                            </Pressable>
                            <Pressable style={styles.menuItem} onPress={this.closeMenu}>
                                <Text style={[styles.menuText, { color: "#cfcfcf" }]}>Cancelar</Text>
                            </Pressable>
                        </View>
                    </View>
                </Modal>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: "#0f0f12" },
    title: { color: "white", fontSize: 34, fontWeight: "900", paddingTop: 40, paddingHorizontal: 16 },

    card: { backgroundColor: "#14141a", borderColor: "#3a3a42", borderWidth: 2, borderRadius: 10, padding: 18, marginBottom: 12 },
    name: { color: "#cfcfcf", fontSize: 22, fontWeight: "700" },

    error: { color: "#ff6b6b", padding: 16, fontSize: 16, fontWeight: "700", textAlign: "center" },
    emptyTxt: { color: "#777", textAlign: "center", marginTop: 20, fontSize: 16 },

    debugBtn: { marginTop: 12, marginHorizontal: 16, padding: 12, borderRadius: 10, borderWidth: 2, borderColor: "#2e4a80", backgroundColor: "#162545" },
    debugBtnTxt: { color: "#d6c5ff", fontSize: 16, fontWeight: "800", textAlign: "center" },

    fab: { position: "absolute", right: 18, bottom: 26, width: 70, height: 70, borderRadius: 35, backgroundColor: "#162545", alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: "#2e4a80" },
    fabTxt: { color: "#d6c5ff", fontSize: 34, fontWeight: "900" },

    backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center", padding: 20 },
    menuCard: { width: 250, backgroundColor: "#2b2b30", borderRadius: 14, padding: 10, elevation: 5 },
    menuItem: { paddingVertical: 14, paddingHorizontal: 10 },
    menuText: { fontSize: 18, fontWeight: "600", textAlign: "center" },
});