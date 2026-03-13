import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './App.css';

function Login() {
    const [usuario, setUsuario] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const manejarLogin = async (e) => {
        e.preventDefault();
        try {
           
            const respuesta = await axios.post('http://localhost:5000/api/login', { usuario, password });

            if (respuesta.data.success) {
                navigate('/calendario');
            }
        } catch (error) {
            console.error('Error en el login', error);
            alert('Credenciales incorrectas');
        }
    };

    return (
       
        <div className="login-container">
            <form onSubmit={manejarLogin} className="login-form">
                <h2 className="title-neon">
                    Psych<span className='title-white'>-Booking</span>
                </h2>

                <div className="mb-4">
                    <label className="block text-gray-300 text-sm font-bold mb-2">Usuario (Email)</label>
                    <input
                        type="email"
                        placeholder="admin@psyc.com"
                        value={usuario}
                        onChange={(e) => setUsuario(e.target.value)}
                        required
                        className="w-full px-3 py-2 border rounded-lg bg-black text-white border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                </div>

                <div className="mb-6">
                    <label className="block text-gray-300 text-sm font-bold mb-2">Contraseña</label>
                    <input
                        type="password"
                        placeholder="********"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full px-3 py-2 border rounded-lg bg-black text-white border-gray-600 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                </div>

                <button
                    type="submit"
                    className="w-full bg-cyan-500 text-black py-2 rounded-lg hover:bg-white transition duration-300 font-bold"
                >
                    Entrar
                </button>
            </form>
        </div>
    );
}

export default Login;