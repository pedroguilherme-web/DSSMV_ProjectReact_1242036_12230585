import React, { Component } from "react";
import { useLocalSearchParams } from "expo-router";
import PlaylistDetailsScreen from "../src/screens/PlaylistDetailsScreen";

export default function PlaylistDetailsRoute() {
    const { id } = useLocalSearchParams();
    return <PlaylistDetailsRouteClass playlistId={id ? String(id) : ""} />;
}

class PlaylistDetailsRouteClass extends Component {
    render() {
        return <PlaylistDetailsScreen playlistId={this.props.playlistId} />;
    }
}
