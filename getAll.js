// Traer todos los productos
async function getProductos() {


    const res = await fetch('http://localhost:3000/productos');
    const productos = await res.json();
    
    console.log(productos);
    }
    
    getProductos();