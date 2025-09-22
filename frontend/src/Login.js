import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

export default function Login({ onSuccess }) {
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Mostrar loading
    Swal.fire({ title: 'Autenticando...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
      // enviamos en formato común username/password
      const resp = await fetch('http://localhost:4000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usuario, password: clave })
      });
      const data = await resp.json();
      Swal.close();

      if (resp.ok && data.ok) {
        await Swal.fire({ icon: 'success', title: 'Bienvenido', text: data.mensaje || 'Login correcto' });
        onSuccess(usuario);
        navigate('/dashboard');
      } else {
        await Swal.fire({ icon: 'error', title: 'Error', text: data.error || data.mensaje || 'Credenciales inválidas' });
      }
    } catch (err) {
      Swal.close();
      await Swal.fire({ icon: 'error', title: 'Error conexión', text: err.message });
    }
  };

  const handleRegister = async () => {
    // Modal de registro con SweetAlert2
    const { value: formValues } = await Swal.fire({
      title: 'Registro',
      html:
        '<input id="swal-username" class="swal2-input" placeholder="Usuario">' +
        '<input id="swal-email" class="swal2-input" placeholder="Correo">' +
        '<input id="swal-password" type="password" class="swal2-input" placeholder="Contraseña">',
      focusConfirm: false,
      preConfirm: () => {
        const username = document.getElementById('swal-username').value;
        const email = document.getElementById('swal-email').value;
        const password = document.getElementById('swal-password').value;
        if (!username || !email || !password) {
          Swal.showValidationMessage('Por favor completa todos los campos');
          return null;
        }
        return { username, email, password };
      }
    });

    if (formValues) {
      Swal.fire({ title: 'Registrando...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
      try {
        const resp = await fetch('http://localhost:4000/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: formValues.username, password: formValues.password, email: formValues.email })
        });
        const data = await resp.json();
        Swal.close();
        if (resp.ok && data.ok) {
          await Swal.fire({ icon: 'success', title: 'Registrado', text: data.mensaje });
        } else {
          await Swal.fire({ icon: 'error', title: 'Error', text: data.error || data.mensaje || 'No se pudo registrar' });
        }
      } catch (err) {
        Swal.close();
        await Swal.fire({ icon: 'error', title: 'Error conexión', text: err.message });
      }
    }
  };

  return (
    <div style={{ maxWidth: 520, margin: '40px auto' }}>
      <h2>Iniciar sesión</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <input className="input" placeholder="Usuario" value={usuario} onChange={(e) => setUsuario(e.target.value)} required />
          <input className="input" placeholder="Contraseña" type="password" value={clave} onChange={(e) => setClave(e.target.value)} required />
          <button className="btn" type="submit">Entrar</button>
        </div>
      </form>

      <div style={{ marginTop: 12 }}>
        <button className="btn secondary" onClick={handleRegister} type="button">Registrarse</button>
      </div>
    </div>
  );
}
