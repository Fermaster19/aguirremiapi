async function getProductoById(id) {
    //const id = 1;
    
    const res = await fetch(`http://localhost:3000/productos/${id}`);
    const producto = await res.json();
    
    console.log(producto);
    }
    
    getProductoById(2);