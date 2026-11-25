import React, { useEffect, useRef, useState } from 'react';
import { CheckCircleFill } from 'react-bootstrap-icons';
import { kafkaActivityService } from '../../services/kafkaActivityService';
import './KafkaStreamStatus.css';

const POLL_MS = 4000;
const MAX_INTENTOS = 30; // ~2 minutos, después se deja de insistir

/**
 * Muestra, sin que el usuario haga nada, cuándo Kafka ya confirmó el stock
 * y la auditoría de esta venta. Es consulta (polling), no empuja el dato:
 * el backend ya lo consumió y guardó, esto solo pregunta si ya está.
 */
export default function KafkaStreamStatus({ ventaId }) {
    const [notificacion, setNotificacion] = useState(null);
    const [auditoria, setAuditoria] = useState(null);
    const notificacionRef = useRef(null);
    const auditoriaRef = useRef(null);
    const intentosRef = useRef(0);

    useEffect(() => {
        if (!ventaId) return undefined;

        let cancelado = false;

        const consultar = async () => {
            intentosRef.current += 1;
            try {
                const [notis, auds] = await Promise.all([
                    notificacionRef.current ? Promise.resolve([]) : kafkaActivityService.getNotificaciones(ventaId),
                    auditoriaRef.current ? Promise.resolve([]) : kafkaActivityService.getAuditoria(ventaId)
                ]);

                if (cancelado) return;

                if (notis.length > 0 && !notificacionRef.current) {
                    notificacionRef.current = notis[0];
                    setNotificacion(notis[0]);
                }
                if (auds.length > 0 && !auditoriaRef.current) {
                    auditoriaRef.current = auds[0];
                    setAuditoria(auds[0]);
                }
            } catch (error) {
                // No bloquea la página de resultado: es un dato adicional, no crítico
                console.warn('No se pudo consultar la actividad de Kafka:', error);
            }
        };

        consultar();
        const interval = setInterval(() => {
            const yaListo = notificacionRef.current && auditoriaRef.current;
            if (cancelado || intentosRef.current >= MAX_INTENTOS || yaListo) {
                clearInterval(interval);
                return;
            }
            consultar();
        }, POLL_MS);

        return () => {
            cancelado = true;
            clearInterval(interval);
        };
    }, [ventaId]);

    if (!ventaId) return null;

    return (
        <div className="kafka-stream-status">
            <h2 className="kafka-stream-title">Procesamiento en tiempo real</h2>
            <ul className="kafka-stream-list">
                <li className={notificacion ? 'kafka-item done' : 'kafka-item pending'}>
                    {notificacion ? <CheckCircleFill /> : <span className="kafka-dot" />}
                    <span>
                        {notificacion
                            ? `Stock confirmado (tópico ${notificacion.topic}, partición ${notificacion.particion})`
                            : 'Esperando confirmación de stock…'}
                    </span>
                </li>
                <li className={auditoria ? 'kafka-item done' : 'kafka-item pending'}>
                    {auditoria ? <CheckCircleFill /> : <span className="kafka-dot" />}
                    <span>
                        {auditoria
                            ? `Venta auditada (tópico ${auditoria.topic}, partición ${auditoria.particion})`
                            : 'Esperando auditoría…'}
                    </span>
                </li>
            </ul>
        </div>
    );
}
