// app/callback.js
import React, { useEffect } from "react";
import { View, ActivityIndicator, Text } from "react-native";
import { router } from "expo-router";

export default function Callback() {
    useEffect(() => {

        // Se a navegação permitir 'back', voltamos ao ecrã que pediu o login (ex: Details).
        // Caso contrário (ex: deep link direto), vai para a raiz.
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace("/");
        }
    }, []);

    return (
        <View style={{ flex: 1, backgroundColor: "#0f0f12", alignItems: "center", justifyContent: "center" }}>
            <ActivityIndicator size="large" color="#d6c5ff" />
        </View>
    );
}