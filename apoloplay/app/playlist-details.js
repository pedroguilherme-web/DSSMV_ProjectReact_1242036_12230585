// app/playlist-details.js
import React from "react";
import { View, ActivityIndicator, Text } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import PlaylistDetailsScreen from "../src/screens/PlaylistDetailsScreen";

let LAST_PLAYLIST_ID = "";

function pickFirst(v) {
    if (!v) return "";
    if (Array.isArray(v)) return String(v[0] || "");
    return String(v);
}

export default function PlaylistDetailsRoute() {
    const params = useLocalSearchParams();
    const incoming = pickFirst(params.id || params.playlistId);

    if (incoming) LAST_PLAYLIST_ID = incoming;
    const playlistId = incoming || LAST_PLAYLIST_ID;

    console.log("[route:/playlist-details] params=", params);
    console.log("[route:/playlist-details] incoming=", incoming, "LAST=", LAST_PLAYLIST_ID, "final=", playlistId);

    React.useEffect(() => {
        console.log("[route:/playlist-details] MOUNT final playlistId =", playlistId);
        return () => console.log("[route:/playlist-details] UNMOUNT final playlistId =", playlistId);
    }, [playlistId]);

    return (
        <>
            <Stack.Screen options={{ title: "Detalhes da Playlist" }} />
            {playlistId ? (
                <PlaylistDetailsScreen playlistId={playlistId} />
            ) : (
                <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#0f0f12" }}>
                    <ActivityIndicator size="large" />
                    <Text style={{ color: "#777", marginTop: 10 }}>Sem ID (debug)…</Text>
                </View>
            )}
        </>
    );
}
