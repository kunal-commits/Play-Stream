import { API_ORIGIN } from '../api/api.js';

export default function media(url) {
  if (!url) return '';
  return /^https?:\/\//.test(url) ? url : `${API_ORIGIN}${url}`;
}