import { MAX_NAME_LENGTH, MAX_USERNAME_LENGTH, MIN_NAME_LENGTH, MIN_USERNAME_LENGTH } from '@constants/length';
import { isUsernameExist } from '@api/userApi';
import { useEffect, useState } from "react";
import { t } from 'i18next';

type UserInfo = {
    username: string;
    name: string;
    originalName: string;
    originalUsername: string;
}

export function useEditUserInfo({ username, name, originalName, originalUsername }: UserInfo) {
    const [NameError, setNameError] = useState("");
    const [UsernameError, setUsernameError] = useState("");

    useEffect(() => {
        if (name === originalName) {
            setNameError("");
            return;
        }

        if (name.length < MIN_NAME_LENGTH) {
            setNameError(t("Settings.Account.Errors.NameTooShort", { min: MIN_NAME_LENGTH }));
            return;
        }

        if (name.length > MAX_NAME_LENGTH) {
            setNameError(t("Settings.Account.Errors.NameTooLong", { max: MAX_NAME_LENGTH }));
            return;
        }

        setNameError("");
    }, [name, originalName]);

    useEffect(() => {
        if (username === originalUsername) {
            setUsernameError("");
            return;
        }

        if (username.length < MIN_USERNAME_LENGTH) {
            setUsernameError(t("Settings.Account.Errors.UsernameTooShort", { min: MIN_USERNAME_LENGTH }));
            return;
        }

        if (username.length > MAX_USERNAME_LENGTH) {
            setUsernameError(t("Settings.Account.Errors.UsernameTooLong", { max: MAX_USERNAME_LENGTH }));
            return;
        }

        if (getNormalizedUserName(username) !== username) {
            setUsernameError(t("Settings.Account.Errors.InvalidUsername"));
            return;
        }

        setUsernameError("");

        const isExist = async () => {
            const response = await isUsernameExist(username);
            if (!response)
                setUsernameError(t("Settings.Account.Errors.UsernameAlreadyTaken", { username }));
            else
                setUsernameError("");
        }

        isExist();
    }, [username, originalUsername]);

    const getNormalizedUserName = (text: string) => {
        if (!text?.trim())
            return "";

        return text
            .trim()
            .replace(/[^a-zA-Z0-9_]/g, "")
            .slice(0, MAX_USERNAME_LENGTH);
    };

    return { NameError, UsernameError };
} 