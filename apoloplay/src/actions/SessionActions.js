// src/actions/SessionActions.js
import * as SecureStore from 'expo-secure-store';
import SpotifyUserAuthService from "../services/SpotifyUserAuthService";
import {
    SESSION_LOGIN_STARTED,
    SESSION_LOGIN_SUCCESS,
    SESSION_LOGIN_FAILURE,
    SESSION_LOGOUT
} from "./Types";

const TAG = "[SessionActions]";
const STORAGE_KEY = "user_spotify_token";

// 1. Tenta recuperar o token guardado (SILENCIOSO)
const restoreSession = async (dispatch) => {
    if (typeof dispatch !== 'function') return null;

    dispatch({ type: SESSION_LOGIN_STARTED });
    try {
        // Tenta ler do SecureStore
        const savedToken = await SecureStore.getItemAsync(STORAGE_KEY);

        if (savedToken) {
            console.log(TAG, "Token recuperado do SecureStore! (Login Silencioso)");
            dispatch({
                type: SESSION_LOGIN_SUCCESS,
                payload: { userToken: savedToken }
            });
            return savedToken;
        } else {
            console.log(TAG, "Nenhum token guardado.");
            dispatch({
                type: SESSION_LOGIN_FAILURE,
                payload: { message: "Sessão não iniciada" }
            });
            return null;
        }
    } catch (e) {
        console.log(TAG, "Erro ao ler SecureStore", e);
        dispatch({ type: SESSION_LOGIN_FAILURE, payload: { message: "Erro memória" } });
        return null;
    }
};

// 2. Faz login com Browser e GUARDA o token
const loginSpotify = async (dispatch) => {
    if (typeof dispatch !== 'function') return null;

    dispatch({ type: SESSION_LOGIN_STARTED });
    console.log(TAG, "loginSpotify() dispatch STARTED");

    try {
        const token = await SpotifyUserAuthService.login();
        if (token) {
            console.log(TAG, "loginSpotify() got token = [OK]");

            // GUARDA O TOKEN PARA A PRÓXIMA VEZ
            await SecureStore.setItemAsync(STORAGE_KEY, token);

            dispatch({
                type: SESSION_LOGIN_SUCCESS,
                payload: { userToken: token }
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

const logout = async (dispatch) => {
    await SecureStore.deleteItemAsync(STORAGE_KEY);
    dispatch({ type: SESSION_LOGOUT });
};

export default {
    loginSpotify,
    restoreSession,
    logout
};