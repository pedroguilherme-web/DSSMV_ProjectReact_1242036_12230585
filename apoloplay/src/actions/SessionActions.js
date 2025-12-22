// src/actions/SessionActions.js
import SpotifyUserAuthService from "../services/SpotifyUserAuthService";
import {
    SESSION_LOGIN_STARTED,
    SESSION_LOGIN_SUCCESS,
    SESSION_LOGIN_FAILURE
} from "./Types"; // <--- Importante: Usar as constantes do Types.js

const TAG = "[SessionActions]";

const loginSpotify = async (dispatch) => {
    // 1. Inicia o loading
    dispatch({ type: SESSION_LOGIN_STARTED });
    console.log(TAG, "loginSpotify() dispatch STARTED");

    try {
        const token = await SpotifyUserAuthService.login();

        if (token) {
            console.log(TAG, "loginSpotify() got token = [OK]");
            // 2. CORREÇÃO: Usar a constante correta e payload como objeto
            dispatch({
                type: SESSION_LOGIN_SUCCESS,
                payload: { userToken: token } // <--- O reducer espera action.payload.userToken
            });
            return token;
        } else {
            dispatch({
                type: SESSION_LOGIN_FAILURE,
                payload: { message: "Token não recebido." }
            });
            return null;
        }
    } catch (error) {
        console.log(TAG, "loginSpotify() ERROR =", error.message);
        dispatch({
            type: SESSION_LOGIN_FAILURE,
            payload: { message: error.message }
        });
        return null;
    }
};

export default {
    loginSpotify
};