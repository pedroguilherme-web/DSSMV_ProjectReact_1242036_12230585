import React, { Component } from "react";
import { Provider } from "./AppContext";
import InitialState from "../state/InitialState";
import reducer from "../reducer/reducer";

export default class AppProvider extends Component {
    constructor(props) {
        super(props);
        this.state = InitialState;
    }

    dispatch = (action) => this.setState((state) => reducer(state, action));

    render() {
        return (
            <Provider value={{ state: this.state, dispatch: this.dispatch }}>
                {this.props.children}
            </Provider>
        );
    }
}
