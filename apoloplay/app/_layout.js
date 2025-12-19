import React, { Component } from "react";
import { View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { DarkTheme, ThemeProvider } from "@react-navigation/native";

import AppProvider from "../src/context/AppProvider";

const AppNavTheme = {
    ...DarkTheme,
    colors: {
        ...DarkTheme.colors,
        background: "#0f0f12",
        card: "#0f0f12",      // MUITO importante
        border: "#0f0f12",
    },
};

export default class RootLayout extends Component {
    render() {
        return (
            <AppProvider>
                <ThemeProvider value={AppNavTheme}>
                    <StatusBar style="light" backgroundColor="#0f0f12" translucent={false} />

                    {/* garante um “fundo” fixo por trás do Stack */}
                    <View style={{ flex: 1, backgroundColor: "#0f0f12" }}>
                        <Stack
                            screenOptions={{
                                headerShown: false,

                                // Native Stack
                                contentStyle: { backgroundColor: "#0f0f12" },

                                // Android: força barras do SO (evita flashes brancos do sistema)
                                statusBarColor: "#0f0f12",
                                navigationBarColor: "#0f0f12",

                                // para testar: se com isto o flash desaparece, é 100% transição/tema
                                animation: "none",
                                // depois troca para "fade" se quiseres
                            }}
                        />
                    </View>
                </ThemeProvider>
            </AppProvider>
        );
    }
}
