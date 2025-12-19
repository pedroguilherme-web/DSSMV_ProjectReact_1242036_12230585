import React, { Component } from "react";
import { useLocalSearchParams } from "expo-router";
import AddToPlaylistScreen from "../src/screens/AddToPlaylistScreen";

export default function AddToPlaylistRoute() {
    const { trackUri } = useLocalSearchParams();
    return <AddToPlaylistRouteClass trackUri={trackUri ? String(trackUri) : ""} />;
}

class AddToPlaylistRouteClass extends Component {
    render() {
        return <AddToPlaylistScreen trackUri={this.props.trackUri} />;
    }
}
