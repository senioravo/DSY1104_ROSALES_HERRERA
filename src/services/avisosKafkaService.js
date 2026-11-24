import API_CONFIG from '../config/api.config';
import { msalApiFetch } from './msalApiFetch';

const API_URL = API_CONFIG.VENTAS_SERVICE;

async function leerLista(url) {
    const response = await msalApiFetch(url);
    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }
    return response.json();
}

export const avisosKafkaService = {
    notificaciones: (ventaId) => {
        const query = ventaId ? `?ventaId=${encodeURIComponent(ventaId)}` : '';
        return leerLista(`${API_URL}/notificaciones${query}`);
    },

    auditoria: (ventaId) => {
        const query = ventaId ? `?ventaId=${encodeURIComponent(ventaId)}` : '';
        return leerLista(`${API_URL}/ventas/auditoria${query}`);
    },
};
