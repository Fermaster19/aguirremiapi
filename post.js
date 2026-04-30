const API_BASE = 'http://localhost:3000';

function $(id) {
  return document.getElementById(id);
}

function setMsg(text) {
  $('msg').textContent = text || '';
}

async function captureNextConsoleLog(fn) {
  const original = console.log;
  let captured;
  console.log = (...args) => {
    if (captured === undefined) captured = args[0];
    original(...args);
  };
  try {
    await fn();
  } finally {
    console.log = original;
  }
  return captured;
}

async function safeJson(res) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text;
  }
}

async function cargarListado() {
  setMsg('');
  const ul = $('productos');
  ul.innerHTML = '';

  try {
   
    const productos = await captureNextConsoleLog(() => getProductos());

    if (!Array.isArray(productos) || productos.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'No hay productos.';
      ul.appendChild(li);
      return;
    }

    for (const p of productos) {
      const li = document.createElement('li');
      const texto = document.createElement('span');
      texto.textContent = `#${p.id} - ${p.nombre} | precio: ${p.precio} | stock: ${p.stock} `;

      const btnDel = document.createElement('button');
      btnDel.type = 'button';
      btnDel.textContent = 'Eliminar';
      btnDel.addEventListener('click', async () => {
        if (!confirm(`Eliminar producto #${p.id}?`)) return;
        await eliminarProducto(p.id);
      });

      li.appendChild(texto);
      li.appendChild(btnDel);
      ul.appendChild(li);
    }
  } catch (e) {
    setMsg(`No se pudo cargar: ${e.message || e}`);
  }
}

async function crearProducto({ nombre, precio, stock }) {
  setMsg('');
  const payload = {
    nombre,
    precio: Number(precio),
    stock: Number(stock),
  };

  try {
    const res = await fetch(`${API_BASE}/productos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await safeJson(res);
      throw new Error(typeof body === 'object' && body?.error ? body.error : `Error ${res.status}`);
    }

    setMsg('Producto creado.');
    await cargarListado();
  } catch (e) {
    setMsg(`No se pudo crear: ${e.message || e}`);
  }
}

async function eliminarProducto(id) {
  setMsg('');
  try {
    const res = await fetch(`${API_BASE}/productos/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const body = await safeJson(res);
      throw new Error(typeof body === 'object' && body?.error ? body.error : `Error ${res.status}`);
    }
    setMsg('Eliminado.');
    await cargarListado();
  } catch (e) {
    setMsg(`No se pudo eliminar: ${e.message || e}`);
  }
}

function init() {
  const form = $('producto-form');
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const nombre = $('nombre').value.trim();
    const precio = $('precio').value;
    const stock = $('stock').value;
    if (!nombre) {
      setMsg('Nombre requerido.');
      return;
    }
    await crearProducto({ nombre, precio, stock });
    form.reset();
    $('nombre').focus();
  });

  $('recargar').addEventListener('click', cargarListado);

  const buscarForm = $('buscar-form');
  const pre = $('producto-encontrado');
  buscarForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    pre.textContent = '';
    setMsg('');
    try {
      const id = Number($('buscar-id').value);
    
      const producto = await captureNextConsoleLog(() => getProductoById(id));
      pre.textContent = JSON.stringify(producto, null, 2);
    } catch (e) {
      setMsg(`No se pudo buscar: ${e.message || e}`);
    }
  });

  window.addEventListener('productos:changed', cargarListado);
  cargarListado();
}

document.addEventListener('DOMContentLoaded', init);


window.eliminarProducto = eliminarProducto;