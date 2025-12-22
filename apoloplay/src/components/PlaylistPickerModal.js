import React, { Component } from "react";
import {
    Modal,
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    Pressable,
    Alert
} from "react-native";
import AppContext from "../context/AppContext";
import PlaylistsActions from "../actions/PlaylistsActions";

export default class PlaylistPickerModal extends Component {
    static contextType = AppContext;

    state = {
        showCreateInput: false,
        newPlaylistName: ""
    };

    componentDidUpdate(prevProps) {
        // Se o modal acabou de abrir, carrega as playlists
        if (!prevProps.visible && this.props.visible) {
            this.loadPlaylists();
            this.setState({ showCreateInput: false, newPlaylistName: "" });
        }
    }

    loadPlaylists = () => {
        const { dispatch, state } = this.context;
        // Usa o fluxo de "Add" para não misturar com a lista principal de playlists
        PlaylistsActions.startAddFlow(dispatch, () => state);
    };

    handleCreate = async () => {
        const name = this.state.newPlaylistName.trim();
        if (!name) return;

        const { dispatch, state } = this.context;

        // 1. Criar
        await PlaylistsActions.create(dispatch, () => state, name);

        // 2. Voltar à lista e recarregar
        this.setState({ showCreateInput: false, newPlaylistName: "" });
        this.loadPlaylists();
    };

    handleAddToPlaylist = async (playlistId) => {
        const { trackUri, onClose } = this.props;
        const { dispatch, state } = this.context;

        if (!trackUri) {
            Alert.alert("Erro", "Música inválida (sem URI).");
            return;
        }

        // Adicionar música
        await PlaylistsActions.addTrack(dispatch, () => state, playlistId, trackUri);

        // Fechar modal e avisar
        if (onClose) onClose();
        Alert.alert("Sucesso", "Música adicionada à playlist!");
    };

    renderCreateMode() {
        return (
            <View style={styles.contentContainer}>
                <Text style={styles.title}>Criar nova playlist</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Nome da playlist"
                    placeholderTextColor="#888"
                    value={this.state.newPlaylistName}
                    onChangeText={(t) => this.setState({ newPlaylistName: t })}
                    autoFocus
                />
                <View style={styles.buttonsRow}>
                    <TouchableOpacity
                        onPress={() => this.setState({ showCreateInput: false })}
                        style={styles.textBtn}
                    >
                        <Text style={styles.btnTextCancel}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={this.handleCreate}
                        style={styles.textBtn}
                    >
                        <Text style={styles.btnTextCreate}>Criar</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    renderListMode() {
        const { state } = this.context;
        // Lê do estado 'addToPlaylist' (definido no reducer/initialState)
        const { items, loading } = state.addToPlaylist || { items: [], loading: false };

        return (
            <View style={styles.contentContainer}>
                <Text style={styles.title}>ADICIONAR À PLAYLIST</Text>

                {loading && <ActivityIndicator size="small" color="#d6c5ff" style={{ margin: 10 }} />}

                <TouchableOpacity
                    style={styles.createBtn}
                    onPress={() => this.setState({ showCreateInput: true })}
                >
                    <Text style={styles.createBtnText}>+ Criar nova playlist</Text>
                </TouchableOpacity>

                <FlatList
                    data={items}
                    keyExtractor={(item) => item.id}
                    style={{ maxHeight: 300 }}
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={styles.itemRow}
                            onPress={() => this.handleAddToPlaylist(item.id)}
                        >
                            <View>
                                <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                                <Text style={styles.itemSub}>{item.tracks?.total || 0} músicas</Text>
                            </View>
                            <Text style={styles.plusIcon}>+</Text>
                        </TouchableOpacity>
                    )}
                />

                <TouchableOpacity style={styles.cancelMainBtn} onPress={this.props.onClose}>
                    <Text style={styles.cancelMainText}>CANCELAR</Text>
                </TouchableOpacity>
            </View>
        );
    }

    render() {
        const { visible, onClose } = this.props;

        return (
            <Modal
                visible={visible}
                transparent
                animationType="fade"
                onRequestClose={onClose}
            >
                <Pressable style={styles.backdrop} onPress={onClose}>
                    <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()}>
                        {this.state.showCreateInput
                            ? this.renderCreateMode()
                            : this.renderListMode()}
                    </Pressable>
                </Pressable>
            </Modal>
        );
    }
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.7)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20
    },
    modalCard: {
        backgroundColor: "#2b2b30",
        borderRadius: 12,
        width: "100%",
        maxWidth: 340,
        padding: 20,
        elevation: 10
    },
    contentContainer: {
        width: "100%"
    },
    title: {
        color: "white",
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 16,
        textAlign: "center"
    },
    // Create Mode
    input: {
        backgroundColor: "#1a1a1a",
        color: "white",
        borderRadius: 8,
        padding: 10,
        marginBottom: 20,
        fontSize: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#d6c5ff"
    },
    buttonsRow: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 20
    },
    textBtn: {
        padding: 5
    },
    btnTextCancel: { color: "#ccc", fontWeight: "bold" },
    btnTextCreate: { color: "#d6c5ff", fontWeight: "bold" },

    // List Mode
    createBtn: {
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#444",
        marginBottom: 5
    },
    createBtnText: { color: "#d6c5ff", fontWeight: "bold", fontSize: 16 },
    itemRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#3a3a3a"
    },
    itemName: { color: "white", fontSize: 16, fontWeight: "500" },
    itemSub: { color: "#888", fontSize: 12 },
    plusIcon: { color: "#d6c5ff", fontSize: 22, fontWeight: "bold" },

    cancelMainBtn: {
        marginTop: 15,
        alignItems: "center",
        padding: 10,
        backgroundColor: "#3a3a3a",
        borderRadius: 8
    },
    cancelMainText: { color: "#ff6b6b", fontWeight: "bold" }
});