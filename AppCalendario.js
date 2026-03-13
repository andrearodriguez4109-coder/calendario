import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './App.css';

function AppCalendario() {
    const navigate = useNavigate();
    const [citas, setCitas] = useState([]);
    const [fechaActual, setFechaActual] = useState(new Date());
    const [modalAbierto, setModalAbierto] = useState(false);
    const [fechaSeleccionada, setFechaSeleccionada] = useState('');

    const [nuevaCita, setNuevaCita] = useState({
        nombre: '',
        email: '',
        telefono: '',
        fecha: '',
        hora: '07:00',
        motivo: '',
        pagado: false
    });

    const generarHoras = () => {
        let horas = [];
        for (let i = 7; i < 24; i++) {
            horas.push(`${String(i).padStart(2, '0')}:00`);
            horas.push(`${String(i).padStart(2, '0')}:30`);
        }
        return horas;
    };
    const listaHoras = generarHoras();

    const formatearHoraAMPM = (hora24) => {
        if (!hora24 || typeof hora24 !== 'string') return "";
        const parts = hora24.split(':');
        if (parts.length < 2) return hora24;

        const h = parseInt(parts[0]);
        const m = parts[1];
        const ampm = h >= 12 ? 'PM' : 'AM';
        const hora12 = h % 12 || 12;
        return `${hora12}:${m} ${ampm}`;
    };

    useEffect(() => { cargarCitas(); }, []);

    const cargarCitas = async () => {
        try {
            const respuesta = await axios.get('/api/citas');
            setCitas(respuesta.data.citas || []);
        } catch (error) { console.error("Error al cargar:", error); }
    };

    const obtenerDiasDelMes = (year, month) => {
        return new Array(new Date(year, month + 1, 0).getDate()).fill(null).map((_, i) => i + 1);
    };

    const cambiarMes = (direccion) => {
        setFechaActual(new Date(fechaActual.setMonth(fechaActual.getMonth() + direccion)));
    };

    const abrirModalDia = (dia) => {
        const fechaFormateada = `${fechaActual.getFullYear()}-${String(fechaActual.getMonth() + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
        setFechaSeleccionada(fechaFormateada);
        setNuevaCita({ ...nuevaCita, fecha: fechaFormateada, hora: '07:00' });
        setModalAbierto(true);
    };

    const manejarCambio = (e) => {
        const { name, value, type, checked } = e.target;
        setNuevaCita({ ...nuevaCita, [name]: type === 'checkbox' ? checked : value });
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/citas', nuevaCita);
            setNuevaCita({ nombre: '', email: '', telefono: '', fecha: fechaSeleccionada, motivo: '', pagado: false, hora: '07:00' });
            await cargarCitas();
        } catch (error) { console.error("Error al agendar:", error); }
    };

    const borrarCita = async (id) => {
        if (window.confirm('¿Borrar esta cita?')) {
            try {
                await axios.delete(`/api/citas/${id}`);
                await cargarCitas();
            } catch (error) { console.error("Error al borrar:", error); }
        }
    };

    const reasignarCita = async (id) => {
        const nuevaFecha = prompt("Introduce la nueva fecha (YYYY-MM-DD):", fechaSeleccionada);
        const nuevaHora = prompt("Introduce la nueva hora (HH:mm, ej: 14:00):", "07:00");

        if (nuevaFecha && nuevaHora) {
            try {
                const citaActual = citas.find(c => c.id === id);
                await axios.put(`/api/citas/${id}`, { ...citaActual, fecha: nuevaFecha, hora: nuevaHora });
                await cargarCitas();
            } catch (error) { console.error("Error al reasignar:", error); }
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    const dias = obtenerDiasDelMes(fechaActual.getFullYear(), fechaActual.getMonth());
    const nombreMes = fechaActual.toLocaleString('es-ES', { month: 'long', year: 'numeric' });
    const citasDelDiaSeleccionado = citas.filter(c => c.fecha === fechaSeleccionada);

    return (
        <div className="App">
            <header>
                <h1 className="title-neon">Psych<span className='title-white'>-Booking</span></h1>
                <button onClick={handleLogout} className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 font-bold">Cerrar Sesión</button>
            </header>

            <div className="main-content-fluid">
                <div className="selector-mes">
                    <button onClick={() => cambiarMes(-1)}>◀</button>
                    <h2>{nombreMes.charAt(0).toUpperCase() + nombreMes.slice(1)}</h2>
                    <button onClick={() => cambiarMes(1)}>▶</button>
                </div>

                <div className="grid-calendario-mes">
                    {dias.map((dia) => {
                        const fechaCelda = `${fechaActual.getFullYear()}-${String(fechaActual.getMonth() + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
                        const citasDelDia = citas.filter(c => c.fecha === fechaCelda);

                        return (
                            <div key={dia} className="day-card-mes" onClick={() => abrirModalDia(dia)}>
                                <div className="dia-numero">{dia}</div>
                                <div className="citas-en-dia">
                                    {citasDelDia.slice(0, 3).map(cita => (
                                        <div key={cita.id} className={`cita-tag ${cita.pagado ? 'pagado' : 'pendiente'}`}>
                                            {formatearHoraAMPM(cita.hora)} - {cita.nombre}
                                        </div>
                                    ))}
                                    {citasDelDia.length > 3 && <div className='text-xs text-gray-400'>+{citasDelDia.length - 3} más</div>}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {modalAbierto && (
                <div className="modal-overlay">
                    <div className="modal-content modal-lg">
                        <div className="modal-header">
                            <h2 className='text-cyan-300'>Citas del {fechaSeleccionada}</h2>
                            <button onClick={() => setModalAbierto(false)} className='close-modal'>✕</button>
                        </div>

                        <div className="modal-body">
                            <div className="lista-citas-dia">
                                {listaHoras.map(hora => {
                                    const citaEnHora = citasDelDiaSeleccionado.find(c => c.hora === hora);
                                    return (
                                        <div key={hora} className={`hora-row ${citaEnHora ? 'ocupado' : 'libre'}`}>
                                            <span className='hora-label'>{formatearHoraAMPM(hora)}</span>
                                            {citaEnHora ? (
                                                <div className='cita-en-lista'>
                                                    <div>
                                                        <p className='font-bold text-lg text-white'>{citaEnHora.nombre}</p>
                                                        <p className='text-sm text-gray-300'>✉ {citaEnHora.email}</p>
                                                        <p className='text-sm text-gray-300'>☏ {citaEnHora.telefono}</p>
                                                        <p className='text-xs text-gray-400 mt-1'>Motivo: {citaEnHora.motivo}</p>
                                                        <span className={`status-tag ${citaEnHora.pagado ? 'pagado' : 'pendiente'}`}>
                                                            {citaEnHora.pagado ? 'Pagado' : 'Pendiente'}
                                                        </span>
                                                    </div>
                                                    <div className='flex gap-2'>
                                                        <button onClick={() => reasignarCita(citaEnHora.id)} className='text-cyan-400 action-btn'>📅</button>
                                                        <button onClick={() => borrarCita(citaEnHora.id)} className='text-red-500 action-btn'>🗑️</button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className='text-gray-600 font-light'>Disponible</span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            <form onSubmit={manejarEnvio} className="form-agendar-modal">
                                <h3>Nueva Cita</h3>
                                <input type="text" name="nombre" placeholder="Nombre Paciente" value={nuevaCita.nombre} onChange={manejarCambio} required />
                                <input type="email" name="email" placeholder="Email" value={nuevaCita.email} onChange={manejarCambio} required />
                                <input type="tel" name="telefono" placeholder="Teléfono" value={nuevaCita.telefono} onChange={manejarCambio} required />

                                <div className='flex gap-2'>
                                    <input type="date" name="fecha" value={nuevaCita.fecha} onChange={manejarCambio} required />
                                    <select name="hora" value={nuevaCita.hora} onChange={manejarCambio} className='hora-select'>
                                        {listaHoras.map(hora => (
                                            <option key={hora} value={hora}>{formatearHoraAMPM(hora)}</option>
                                        ))}
                                    </select>
                                </div>

                                <input type="text" name="motivo" placeholder="Motivo de la consulta" value={nuevaCita.motivo} onChange={manejarCambio} />

                                <div className="form-actions">
                                    <label className="checkbox-label">
                                        <input type="checkbox" name="pagado" checked={nuevaCita.pagado} onChange={manejarCambio} className="accent-cyan-500" />
                                        Pagado
                                    </label>
                                    <button type="submit" className="submit-button">Agendar Cita</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AppCalendario;