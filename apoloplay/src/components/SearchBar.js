import React, { Component } from "react";
import { View, TextInput, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default class SearchBar extends Component {
    render() {
        const { value, onChangeText, onSubmitEditing } = this.props;

        return (
            <View style={styles.bar}>
                <Ionicons name="search" size={20} color="#000" />
                <TextInput
                    style={styles.input}
                    placeholder="Procurar músicas"
                    placeholderTextColor="#666"
                    value={value}
                    onChangeText={onChangeText}
                    onSubmitEditing={onSubmitEditing}
                    returnKeyType="search"
                    autoCorrect={false}
                    autoCapitalize="none"
                />
            </View>
        );
    }
}

const styles = StyleSheet.create({
    bar: {
        height: 56,
        borderRadius: 28,
        backgroundColor: "white",
        paddingHorizontal: 14,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    input: {
        flex: 1,
        color: "#000",
        fontSize: 16,
        paddingVertical: 0,
    },
});
