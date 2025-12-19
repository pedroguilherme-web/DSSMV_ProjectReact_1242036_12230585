import React, { Component } from "react";
import { useLocalSearchParams } from "expo-router";
import DetailsScreen from "../src/screens/DetailsScreen";

export default function DetailsRoute() {
    const { id, fromPlaylist, trackUri } = useLocalSearchParams();
    return (
        <DetailsRouteClass
            trackId={id ? String(id) : ""}
            fromPlaylist={fromPlaylist ? String(fromPlaylist) : ""}
            trackUri={trackUri ? String(trackUri) : ""}
        />
    );
}

class DetailsRouteClass extends Component {
    render() {
        return (
            <DetailsScreen
                trackId={this.props.trackId}
                fromPlaylist={this.props.fromPlaylist}
                trackUri={this.props.trackUri}
            />
        );
    }
}
