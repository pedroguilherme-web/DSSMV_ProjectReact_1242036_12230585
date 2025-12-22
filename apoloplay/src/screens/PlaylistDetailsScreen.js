// src/screens/PlaylistDetailsScreen.js
import React, { Component } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    Modal,
    Pressable,
    Image,
    Alert,
} from "react-native";
import { router } from "expo-router";

import AppContext from "../context/AppContext";
import PlaylistsActions from "../actions/PlaylistsActions";

const TAG = "[PlaylistDetailsScreen]";

export default class PlaylistDetailsScreen extends Component {
    static contextType = AppContext;

    state = {
        menu: { visible: false, track: null },
    };

    componentDidMount() {
        console.log(TAG, "MOUNT componentDidMount. playlistId =", this.props.playlistId);
        if (this.props.playlistId) {
            this.loadTracks();
        } else {
            console.log(TAG, "⚠️ playlistId vazio no mount");
        }
    }

    componentDidUpdate(prevProps) {
        // Se o playlistId mudar (ex: abriste outra playlist sem desmontar o ecrã)
        if (prevProps.playlistId !== this.props.playlistId) {
            console.log(
                TAG,
                "UPDATE playlistId mudou:",
                prevProps.playlistId,
                "->",
                this.props.playlistId
            );
            if (this.props.playlistId) {
                this.loadTracks();
            }
        }
    }

    componentWillUnmount() {
        console.log(TAG, "UNMOUNT componentWillUnmount. playlistId =", this.props.playlistId);
    }

    loadTracks = async () => {
        const { dispatch, state } = this.context;
        const { playlistId } = this.props;

        if (!playlistId) {
            console.log(TAG, "loadTracks() abort: playlistId vazio");
            return;
        }

        console.log(TAG, "loadTracks() a carregar tracks... playlistId =", playlistId);

        try {
            await PlaylistsActions.loadDetails(dispatch, () => state, playlistId);
            console.log(TAG, "loadTracks() ✅ loadDetails terminou");
        } catch (e) {
            console.log(TAG, "loadTracks() ❌ erro:", e?.message);
        }
    };

    // -------- Navegação para detalhes da música --------
    openTrackDetails = (track) => {
        if (!track?.id) return;

        console.log(TAG, "openTrackDetails()", { id: track.id, uri: track.uri });

        router.push({
            pathname: "/details",
            params: {
                id: track.id,
                fromPlaylist: this.props.playlistId,
                trackUri: track.uri,
            },
        });
    };

    // -------- Menu --------
    openMenu = (track) => {
        console.log(TAG, "openMenu() track =", track?.name, track?.uri);
        this.setState({ menu: { visible: true, track } });
    };

    closeMenu = () => {
        console.log(TAG, "closeMenu()");
        this.setState({ menu: { visible: false, track: null } });
    };

    // -------- Remover música --------
    handleRemoveTrack = async () => {
        console.log(TAG, "🔥 handleRemoveTrack() DISPAROU");

        const track = this.state.menu.track;
        const playlistId = this.props.playlistId;

        console.log(TAG, "handleRemoveTrack() payload =", {
            playlistId,
            trackUri: track?.uri,
            trackName: track?.name,
        });

        if (!track?.uri || !playlistId) {
            console.log(TAG, "handleRemoveTrack() ABORT: faltou playlistId ou track.uri");
            return;
        }

        const { dispatch, state } = this.context;

        // fecha menu para não ficar preso
        this.closeMenu();

        try {
            console.log(TAG, "➡️ A chamar PlaylistsActions.removeTrack(...)");
            await PlaylistsActions.removeTrack(dispatch, () => state, playlistId, track.uri);
            console.log(TAG, "✅ removeTrack terminou. (Se agora voltar atrás, é POP/unmount do route)");
        } catch (error) {
            console.error(TAG, "❌ Erro ao remover:", error);
            Alert.alert("Erro", "Falha ao remover: " + (error?.message || String(error)));
        }
    };

    renderItem = ({ item, index }) => {
        if (!item) return null;

        const imageUrl = item.album?.images?.[0]?.url;
        const artistName = item.artists?.[0]?.name || "Artista Desconhecido";

        return (
            <TouchableOpacity
                activeOpacity={0.7}
                style={styles.itemContainer}
                onPress={() => this.openTrackDetails(item)}
                onLongPress={() => this.openMenu(item)}
                delayLongPress={350}
            >
                <View style={styles.coverContainer}>
                    {imageUrl ? (
                        <Image source={{ uri: imageUrl }} style={styles.cover} />
                    ) : (
                        <View style={[styles.cover, { backgroundColor: "#333" }]} />
                    )}
                </View>

                <View style={styles.infoContainer}>
                    <Text style={styles.trackTitle} numberOfLines={1}>
                        {item.name}
                    </Text>
                    <Text style={styles.trackArtist} numberOfLines={1}>
                        {artistName}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    render() {
        const { state } = this.context;
        const detailsState = state.playlistDetails || {
            loading: false,
            error: null,
            playlistId: null,
            tracks: [],
        };

        const tracks = detailsState.tracks || [];

        // logs leves (evita spam)
        if (detailsState.playlistId && detailsState.playlistId !== this.props.playlistId) {
            console.log(TAG, "ℹ️ Context playlistId difere da prop", {
                prop: this.props.playlistId,
                ctx: detailsState.playlistId,
            });
        }

        return (
            <View style={styles.root}>
                {detailsState.loading && (
                    <ActivityIndicator size="large" color="#d6c5ff" style={{ margin: 20 }} />
                )}

                {detailsState.error ? <Text style={styles.error}>{detailsState.error}</Text> : null}

                <FlatList
                    data={tracks}
                    keyExtractor={(item, index) => (item?.id ? `${item.id}-${index}` : String(index))}
                    renderItem={this.renderItem}
                    contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
                    ListEmptyComponent={
                        !detailsState.loading ? (
                            <Text style={styles.emptyTxt}>Esta playlist está vazia.</Text>
                        ) : null
                    }
                />

                {/* MODAL: overlay absoluto + card acima */}
                <Modal
                    visible={this.state.menu.visible}
                    transparent
                    animationType="fade"
                    onRequestClose={this.closeMenu}
                >
                    <View style={styles.backdrop}>
                        {/* clicar fora fecha */}
                        <Pressable style={StyleSheet.absoluteFill} onPress={this.closeMenu} />

                        <View style={styles.menuCard}>
                            <Text style={styles.menuTitle}>Opções da Música</Text>
                            <Text style={styles.trackNamePreview} numberOfLines={1}>
                                {this.state.menu.track?.name}
                            </Text>

                            <TouchableOpacity
                                style={[styles.actionBtn, { backgroundColor: "#ff4444" }]}
                                activeOpacity={0.85}
                                onPress={this.handleRemoveTrack}
                            >
                                <Text style={styles.actionBtnText}>Remover da Playlist</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.actionBtn, { backgroundColor: "#444" }]}
                                activeOpacity={0.85}
                                onPress={this.closeMenu}
                            >
                                <Text style={styles.actionBtnText}>Cancelar</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: "#0f0f12" },
    error: { color: "#ff6b6b", textAlign: "center", marginTop: 20, fontSize: 16 },
    emptyTxt: { color: "#777", textAlign: "center", marginTop: 40, fontSize: 16 },

    itemContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 16,
        backgroundColor: "rgba(255,255,255,0.03)",
        borderRadius: 8,
        padding: 8,
    },

    coverContainer: { width: 50, height: 50, marginRight: 12 },
    cover: { width: "100%", height: "100%", borderRadius: 4 },

    infoContainer: { flex: 1 },
    trackTitle: { color: "white", fontSize: 16, fontWeight: "600" },
    trackArtist: { color: "#b3b3b3", fontSize: 14, marginTop: 2 },

    backdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.6)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },

    menuCard: {
        width: 280,
        backgroundColor: "#2b2b30",
        borderRadius: 14,
        padding: 20,
        elevation: 6,
    },

    menuTitle: {
        color: "#888",
        fontSize: 12,
        marginBottom: 8,
        textTransform: "uppercase",
        textAlign: "center",
    },

    trackNamePreview: {
        color: "white",
        fontSize: 16,
        fontWeight: "bold",
        textAlign: "center",
        marginBottom: 14,
    },

    actionBtn: {
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 10,
    },
    actionBtnText: { color: "white", fontWeight: "700" },
});
