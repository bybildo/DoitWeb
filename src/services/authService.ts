import { SERVER_URL } from '@constants/url';
import axios from 'axios';

const api = axios.create({ baseURL: SERVER_URL, withCredentials: true, });

export async function checkAuthorization() {
    const response = await api.get('/me');
    return response.data;
}