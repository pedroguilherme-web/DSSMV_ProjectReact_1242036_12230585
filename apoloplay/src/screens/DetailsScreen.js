// src/screens/DetailsScreen.js
import React, { Component } from "react";
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ActivityIndicator,
    Modal,
    Pressable,
    Alert,
} from "react-native";
import { router } from "expo-router";

import AppContext from "../context/AppContext";
import { DetailsActions } from "../actions/DetailsActions";
import PlaylistsActions from "../actions/PlaylistsActions";

const TAG = "[DetailsScreen]";

export default class DetailsScreen extends Component {
    static contextType = AppContext;

    constructor(props) {
        super(props);
        this.state = { showMenu: false, removedFromPlaylist: false };
    }

    componentDidMount() {
        console.log(TAG, "MOUNT", {
            trackId: this.props.trackId,
            fromPlaylist: this.props.fromPlaylist,
            trackUri: this.props.trackUri,
        });
        this.load();
    }

    componentDidUpdate(prevProps) {
        if (prevProps.trackId !== this.props.trackId) {
            console.log(TAG, "UPDATE trackId mudou", prevProps.trackId, "->", this.props.trackId);
            this.setState({ removedFromPlaylist: false }); // reset para nova música
            this.load();
        }
    }

    componentWillUnmount() {
        console.log(TAG, "UNMOUNT", {
            trackId: this.props.trackId,
            fromPlaylist: this.props.fromPlaylist,
            trackUri: this.props.trackUri,
        });
    }

    getState = () => this.context?.state || {};

    load = () => {
        const dispatch = this.context?.dispatch;
        const state = this.getState();

        const trackId = (this.props.trackId || "").trim();
        if (!trackId || typeof dispatch !== "function") return;

        const userToken = state?.session?.userToken || "";
        dispatch(DetailsActions.setConnected(!!userToken));

        console.log(TAG, "load() fetchTrackDetails", { trackId });
        DetailsActions.fetchTrackDetails(trackId, dispatch);
    };

    onTogglePlay = () => {
        const dispatch = this.context?.dispatch;
        const state = this.getState();

        if (typeof dispatch !== "function") return;

        const userToken = state?.session?.userToken || "";
        const isPlaying = state?.details?.isPlaying || false;

        if (!userToken) {
            Alert.alert(
                "Spotify",
                "Não ligado ao Spotify. (Pesquisar pode funcionar sem login, mas tocar precisa sessão do utilizador.)"
            );
            return;
        }

        console.log(TAG, "onTogglePlay()", { to: !isPlaying });
        dispatch(DetailsActions.setPlaying(!isPlaying));
    };

    openMenu = () => {
        console.log(TAG, "openMenu()");
        this.setState({ showMenu: true });
    };

    closeMenu = () => {
        console.log(TAG, "closeMenu()");
        this.setState({ showMenu: false });
    };

    resolveTrackUri = () => {
        const state = this.getState();
        return (
            this.props.trackUri ||
            state?.details?.track?.uri ||
            (this.props.trackId ? `spotify:track:${this.props.trackId}` : "")
        );
    };

    onAddToPlaylist = () => {
        const trackUri = this.resolveTrackUri();
        console.log(TAG, "onAddToPlaylist()", { trackUri });

        this.closeMenu();
        if (!trackUri) return;

        router.push({ pathname: "/add-to-playlist", params: { trackUri } });
    };

    onRemoveFromThisPlaylist = () => {
        const playlistId = (this.props.fromPlaylist || "").trim();
        const trackUri = this.resolveTrackUri();

        console.log(TAG, "onRemoveFromThisPlaylist()", { playlistId, trackUri });

        if (!playlistId || !trackUri) return;

        // ✅ fecha o menu logo (para o overlay não ficar por cima)
        this.closeMenu();

        Alert.alert("Remover", "Remover esta música da playlist?", [
            { text: "Cancelar", style: "cancel" },
            {
                text: "Remover",
                style: "destructive",
                onPress: async () => {
                    const dispatch = this.context?.dispatch;
                    if (typeof dispatch !== "function") return;

                    try {
                        console.log(TAG, "➡️ removeTrack() a chamar action...", { playlistId, trackUri });

                        await PlaylistsActions.removeTrack(dispatch, this.getState, playlistId, trackUri);

                        console.log(TAG, "✅ removeTrack() terminou — FICO NO DETAILS (sem router.back)");

                        // opcional: marca como removida para esconder a opção
                        this.setState({ removedFromPlaylist: true });

                        Alert.alert("OK", "Música removida da playlist.");
                    } catch (e) {
                        console.log(TAG, "❌ removeTrack() erro:", e?.message);
                        Alert.alert("Erro", e?.message || "Falha ao remover");
                    }
                },
            },
        ]);
    };

    render() {
        const state = this.getState();
        const details = state.details || {};
        const track = details.track;

        const title = track?.name || "";
        const artist = track?.artists?.[0]?.name || "";
        const albumName = track?.album?.name || "Desconhecido";
        const releaseDate = track?.album?.release_date || "N/D";

        const coverUrl =
            track?.album?.images?.[0]?.url ||
            track?.album?.images?.[1]?.url ||
            track?.album?.images?.[2]?.url ||
            "";

        const statusText = details.connected ? "✅ Conectado ao Spotify" : "ℹ️ Não ligado ao Spotify";
        const playText = details.isPlaying ? "⏸️ Pausar" : "▶️ Tocar";

        const hasFromPlaylist = !!(this.props.fromPlaylist && String(this.props.fromPlaylist).trim());
        const canRemove = hasFromPlaylist && !this.state.removedFromPlaylist;

        return (
            <View style={styles.root}>
                <TouchableOpacity style={styles.settingsBtn} onPress={this.openMenu} activeOpacity={0.85}>
                    <Text style={styles.settingsIcon}>⚙️</Text>
                </TouchableOpacity>

                <View style={styles.container}>
                    {details.loading ? (
                        <View style={{ marginTop: 20 }}>
                            <ActivityIndicator />
                        </View>
                    ) : null}

                    {details.error ? <Text style={styles.error}>⚠️ {details.error}</Text> : null}

                    {!!coverUrl ? (
                        <Image source={{ uri: coverUrl }} style={styles.cover} resizeMode="cover" />
                    ) : (
                        <View style={[styles.cover, { backgroundColor: "#222" }]} />
                    )}

                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.artist}>{artist}</Text>

                    <Text style={styles.meta}>Álbum: {albumName}</Text>
                    <Text style={styles.meta}>Lançamento: {releaseDate}</Text>

                    <Text style={styles.status}>{statusText}</Text>


                    <TouchableOpacity style={styles.playBtn} onPress={this.onTogglePlay} activeOpacity={0.85}>
                        <Text style={styles.playBtnText}>{playText}</Text>
                    </TouchableOpacity>
                </View>

                <Modal visible={this.state.showMenu} transparent animationType="fade" onRequestClose={this.closeMenu}>
                    {/* ✅ melhor overlay: fecha ao clicar fora, mas não deixa clique passar */}
                    <View style={{ flex: 1 }}>
                        <Pressable style={StyleSheet.absoluteFill} onPress={this.closeMenu} />

                        <View style={styles.menuCard}>
                            <Pressable style={styles.menuItem} onPress={this.onAddToPlaylist}>
                                <Text style={styles.menuItemText}>Adicionar à playlist</Text>
                            </Pressable>

                            {canRemove ? (
                                <Pressable style={styles.menuItem} onPress={this.onRemoveFromThisPlaylist}>
                                    <Text style={[styles.menuItemText, { color: "#ff6b6b" }]}>Remover desta playlist</Text>
                                </Pressable>
                            ) : null}
                        </View>
                    </View>
                </Modal>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: "#0f0f12" },
    container: { flex: 1, padding: 16, paddingTop: 40, alignItems: "center" },

    settingsBtn: {
        position: "absolute",
        top: 44,
        right: 14,
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: "white",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 10,
    },
    settingsIcon: { fontSize: 18 },

    cover: { width: 260, height: 260, borderRadius: 14, marginTop: 20 },

    title: { marginTop: 18, color: "white", fontSize: 34, fontWeight: "800", textAlign: "center" },
    artist: { marginTop: 8, color: "#cfcfcf", fontSize: 22, fontWeight: "600", textAlign: "center" },

    meta: { marginTop: 10, color: "#a9a9a9", fontSize: 16, textAlign: "center" },
    status: { marginTop: 26, color: "#cfcfcf", fontSize: 16 },

    playBtn: {
        marginTop: 14,
        alignSelf: "stretch",
        backgroundColor: "#d6c5ff",
        paddingVertical: 14,
        borderRadius: 18,
        alignItems: "center",
    },
    playBtnText: { color: "#1a1a1a", fontWeight: "800", fontSize: 18 },

    error: { marginTop: 10, color: "#ff6b6b", fontWeight: "700" },

    menuCard: {
        position: "absolute",
        right: 14,
        top: 96,
        width: 260,
        backgroundColor: "#2b2b30",
        borderRadius: 14,
        paddingVertical: 6,
        paddingHorizontal: 12,
    },
    menuItem: { paddingVertical: 14 },
    menuItemText: { color: "white", fontSize: 16, fontWeight: "700" },
});
