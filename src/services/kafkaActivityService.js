// kafkaActivityService.js
// Lee los avisos que los consumer groups de Kafka (notificacion, auditoria)
// ya guardaron para una venta. No publica nada: el backend publica y consume,
// esto solo consulta lo que ya quedó procesado.

import API_CONFIG from '../config/api.config';
import { authService } from './authService';

const PRODUCTO_URL = API_CONFIG.PRODUCTO_SERVICE;
const VENTAS_URL = API_CONFIG.VENTAS_SERVICE;

async function fetchJson(url) {
    const response = await fetch(url, {
        headers: await authService.getAuthHeadersAsync()
    });

    if (!response.ok) {
        throw new Error(`Error ${response.status} al consultar ${url}`);
    }

    return response.json();
}

export const kafkaActivityService = {
    // Avisos del grupo "notificacion" (producto-service, tópico milsabores.stock)
    getNotificaciones: (ventaId) =>
        fetchJson(`${PRODUCTO_URL}/notificaciones?ventaId=${ventaId}`),

    // Avisos del grupo "auditoria" (ventas-service, tópicos milsabores.stock y milsabores.ventas)
    getAuditoria: (ventaId) =>
        fetchJson(`${VENTAS_URL}/ventas/auditoria?ventaId=${ventaId}`)
};
