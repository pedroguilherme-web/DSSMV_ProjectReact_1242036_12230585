import React, { Component } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

export default class HomeTopTiles extends Component {
    render() {
        const { onPlaylists, onShazam } = this.props;

        return (
            <View style={styles.row}>
                <TouchableOpacity style={styles.tile} onPress={onPlaylists}>
                    <View style={styles.iconPlaceholder} />
                    <Text style={styles.label}>Ver playlists</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.tile} onPress={onShazam}>
                    <View style={styles.iconPlaceholder} />
                    <Text style={styles.label}>Identificar música</Text>
                </TouchableOpacity>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    row: {
        flexDirection: "row",
        gap: 14,
        justifyContent: "space-between",
    },
    tile: {
        flex: 1,
        backgroundColor: "#163b87",
        borderRadius: 18,
        paddingVertical: 22,
        alignItems: "center",
    },
    iconPlaceholder: {
        width: 54,
        height: 54,
        borderRadius: 14,
        backgroundColor: "rgba(255,255,255,0.25)",
        marginBottom: 10,
    },
    label: {
        color: "white",
        fontSize: 16,
        fontWeight: "700",
    },
});
