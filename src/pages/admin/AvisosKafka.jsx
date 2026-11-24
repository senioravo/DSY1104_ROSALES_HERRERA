import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Container, Table } from 'react-bootstrap';
import { avisosKafkaService } from '../../services/avisosKafkaService';

function TablaAvisos({ filas }) {
    if (!filas.length) {
        return <p className="text-muted">Todavía no hay avisos guardados.</p>;
    }

    return (
        <Table responsive striped size="sm">
            <thead>
                <tr>
                    <th>Venta</th>
                    <th>Tipo</th>
                    <th>Resumen</th>
                    <th>Topic</th>
                    <th>Partición</th>
                    <th>Offset</th>
                    <th>Recibido</th>
                </tr>
            </thead>
            <tbody>
                {filas.map((fila) => (
                    <tr key={fila.id}>
                        <td>{fila.ventaId}</td>
                        <td>{fila.tipo}</td>
                        <td>{fila.resumen}</td>
                        <td>{fila.topic}</td>
                        <td>{fila.particion}</td>
                        <td>{fila.offset}</td>
                        <td>{fila.recibidoEn?.replace('T', ' ')}</td>
                    </tr>
                ))}
            </tbody>
        </Table>
    );
}

export default function AvisosKafka() {
    const [notificaciones, setNotificaciones] = useState([]);
    const [auditoria, setAuditoria] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        let activo = true;

        const cargar = async () => {
            try {
                const [avisos, registros] = await Promise.all([
                    avisosKafkaService.notificaciones(),
                    avisosKafkaService.auditoria(),
                ]);
                if (!activo) {
                    return;
                }
                setNotificaciones(avisos);
                setAuditoria(registros);
                setError(null);
            } catch (causa) {
                if (activo) {
                    setError(causa.message || 'No se pudieron leer los avisos');
                }
            }
        };

        cargar();
        const timer = setInterval(cargar, 5000);
        return () => {
            activo = false;
            clearInterval(timer);
        };
    }, []);

    return (
        <Container className="py-4">
            <h1 className="mb-2">Avisos de Kafka</h1>
            <p className="text-muted">
                Estas filas las escriben los consumidores al leer un aviso. La página solo las muestra
                y se actualiza sola.
            </p>
            {error && <Alert variant="danger">{error}</Alert>}

            <h2 className="h5 mt-4">Grupo notificacion</h2>
            <TablaAvisos filas={notificaciones} />

            <h2 className="h5 mt-4">Grupo auditoria</h2>
            <TablaAvisos filas={auditoria} />

            <Button as={Link} to="/admin" variant="outline-secondary" className="mt-3">
                Volver al panel
            </Button>
        </Container>
    );
}
