import React, { Component } from "react";
import { useLocalSearchParams } from "expo-router";
import SearchScreen from "../src/screens/SearchScreen";

export default function SearchRoute() {
    const { q } = useLocalSearchParams();
    return <SearchRouteClass q={q ? String(q) : ""} />;
}

class SearchRouteClass extends Component {
    render() {
        return <SearchScreen q={this.props.q} />;
    }
}
