import React, { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { router } from "expo-router";

export default function Callback() {
    useEffect(() => {
        // Assim que a app abre pelo deep link, voltas ao ecrã certo
        router.replace("/playlists");
    }, []);

    return (
        <View style={{ flex: 1, backgroundColor: "#0f0f12", alignItems: "center", justifyContent: "center" }}>
            <ActivityIndicator />
        </View>
    );
}
