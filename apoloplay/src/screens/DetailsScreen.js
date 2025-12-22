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
// import { router } from "expo-router";

import AppContext from "../context/AppContext";
import { DetailsActions } from "../actions/DetailsActions";
import PlaylistsActions from "../actions/PlaylistsActions";
import SessionActions from "../actions/SessionActions";
import PlaylistPickerModal from "../components/PlaylistPickerModal";

const TAG = "[DetailsScreen]";

export default class DetailsScreen extends Component {
    static contextType = AppContext;

    constructor(props) {
        super(props);
        this.state = {
            showMenu: false,
            showPlaylistPicker: false,
            removedFromPlaylist: false
        };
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
            this.setState({ removedFromPlaylist: false });
            this.load();
        }
    }

    componentWillUnmount() {
        console.log(TAG, "UNMOUNT", { trackId: this.props.trackId });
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

    resolveTrackUri = () => {
        const state = this.getState();
        return (
            this.props.trackUri ||
            state?.details?.track?.uri ||
            (this.props.trackId ? `spotify:track:${this.props.trackId}` : "")
        );
    };

    // --- AÇÃO: Abrir o Popup com verificação SILENCIOSA ---
    onAddToPlaylistPress = async () => {
        const { dispatch, state } = this.context;
        const trackUri = this.resolveTrackUri();

        console.log(TAG, "onAddToPlaylistPress URI:", trackUri);

        if (!trackUri) {
            Alert.alert("Aviso", "Ainda a carregar detalhes da música...");
            return;
        }

        // 1. Verificar se já temos token em memória (RAM)
        let userToken = state?.session?.userToken;

        if (!userToken) {
            console.log(TAG, "Sem token no State. A tentar restaurar sessão silenciosamente...");

            // 2. CORREÇÃO: Tentar restaurar do AsyncStorage (Silencioso)
            // Isto evita abrir o browser se o utilizador já fez login antes
            if (SessionActions.restoreSession) {
                userToken = await SessionActions.restoreSession(dispatch);
            }

            // 3. Se MESMO depois do restore não houver token, aí sim pede Login (Browser)
            if (!userToken) {
                console.log(TAG, "Sem token guardado. A iniciar login browser...");
                this.setState({ showMenu: false }); // Fecha menu pequeno
                userToken = await SessionActions.loginSpotify(dispatch);
            }
        }

        // Se conseguiu obter token (seja por RAM, Restore ou Login novo)
        if (userToken) {
            this.setState({ showMenu: false, showPlaylistPicker: true });
        }
    };

    onRemoveFromThisPlaylist = () => {
        const playlistId = (this.props.fromPlaylist || "").trim();
        const trackUri = this.resolveTrackUri();

        console.log(TAG, "onRemoveFromThisPlaylist()", { playlistId, trackUri });

        if (!playlistId || !trackUri) return;

        this.setState({ showMenu: false });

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

                        console.log(TAG, "✅ removeTrack() terminou");
                        this.setState({ removedFromPlaylist: true });
                        Alert.alert("Sucesso", "Música removida da playlist.");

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
                {/* Botão de Definições */}
                <TouchableOpacity
                    style={styles.settingsBtn}
                    onPress={() => this.setState({ showMenu: true })}
                    activeOpacity={0.85}
                >
                    <Text style={styles.settingsIcon}>⚙️</Text>
                </TouchableOpacity>

                <View style={styles.container}>
                    {details.loading ? (
                        <View style={{ marginTop: 20 }}>
                            <ActivityIndicator size="large" color="#d6c5ff" />
                        </View>
                    ) : null}

                    {details.error ? <Text style={styles.error}>⚠️ {details.error}</Text> : null}

                    {!!coverUrl ? (
                        <Image source={{ uri: coverUrl }} style={styles.cover} resizeMode="cover" />
                    ) : (
                        <View style={[styles.cover, { backgroundColor: "#222" }]} />
                    )}

                    <Text style={styles.title} numberOfLines={2}>{title}</Text>
                    <Text style={styles.artist} numberOfLines={1}>{artist}</Text>

                    <Text style={styles.meta}>Álbum: {albumName}</Text>
                    <Text style={styles.meta}>Lançamento: {releaseDate}</Text>

                    <Text style={styles.status}>{statusText}</Text>

                    <TouchableOpacity style={styles.playBtn} onPress={this.onTogglePlay} activeOpacity={0.85}>
                        <Text style={styles.playBtnText}>{playText}</Text>
                    </TouchableOpacity>
                </View>

                {/* MODAL 1: Menu Pequeno */}
                <Modal
                    visible={this.state.showMenu}
                    transparent
                    animationType="fade"
                    onRequestClose={() => this.setState({ showMenu: false })}
                >
                    <View style={{ flex: 1 }}>
                        <Pressable style={StyleSheet.absoluteFill} onPress={() => this.setState({ showMenu: false })} />

                        <View style={styles.menuCard}>
                            <Pressable style={styles.menuItem} onPress={this.onAddToPlaylistPress}>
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

                {/* MODAL 2: Popup de Escolher Playlist */}
                <PlaylistPickerModal
                    visible={this.state.showPlaylistPicker}
                    trackUri={this.resolveTrackUri()}
                    onClose={() => this.setState({ showPlaylistPicker: false })}
                />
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

    // Estilos do Menu Pequeno
    menuCard: {
        position: "absolute",
        right: 14,
        top: 96,
        width: 260,
        backgroundColor: "#2b2b30",
        borderRadius: 14,
        paddingVertical: 6,
        paddingHorizontal: 12,
        elevation: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    menuItem: { paddingVertical: 14 },
    menuItemText: { color: "white", fontSize: 16, fontWeight: "700" },
});