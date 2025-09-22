import React from 'react';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

export default function Dashboard({ user, onLogout }) {
  const navigate = useNavigate();

  if (!user) {
    navigate('/');
    return null;
  }

  const handleLogout = () => {
    onLogout && onLogout();
    Swal.fire({ icon: 'info', title: 'Sesión cerrada' });
    navigate('/');
  };

  const handleCargar = async () => {
    const confirm = await Swal.fire({
      title: '¿Desea cargar la información?',
      showCancelButton: true,
      confirmButtonText: 'Sí, cargar',
      cancelButtonText: 'No'
    });
    if (!confirm.isConfirmed) return;

    Swal.fire({ title: 'Procesando carga...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    try {
      const resp = await fetch('http://localhost:4000/api/cargar', { method: 'POST', headers: { 'Content-Type': 'application/json' }});
      const data = await resp.json();
      Swal.close();
      if (resp.ok && data.ok) {
        await Swal.fire({ icon: 'success', title: 'Carga completa', text: `Registros leídos: ${data.detalle?.lectura?.registros ?? 'N/A'}` });
      } else {
        await Swal.fire({ icon: 'error', title: 'Error en carga', text: data.error || JSON.stringify(data) });
      }
    } catch (err) {
      Swal.close();
      await Swal.fire({ icon: 'error', title: 'Error conexión', text: err.message });
    }
  };

  return (
    <div style={{ maxWidth: 820, margin: '32px auto' }}>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>Dashboard</h2>
          <div>
            <strong>{user}</strong>
            <button className="btn secondary" onClick={handleLogout} style={{ marginLeft: 12 }}>Cerrar sesión</button>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <p>Desde aquí puedes ejecutar la carga CSV → BD → correo.</p>
          <button className="btn" onClick={handleCargar}>Cargar información</button>
        </div>
      </div>
    </div>
  );
}
