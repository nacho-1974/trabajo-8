class Producto {
    constructor(id, nombre, precio, categoria, stock) {
        this.id = id;
        this.nombre = nombre;
        this.precio = precio;
        this.categoria = categoria;
        this.stock = stock;
    }
}


const productosIniciales = [
    new Producto(1, "Zapatillas Urbanas", 50000, "Calzado", 10),
    new Producto(2, "Remera Oversize", 20000, "Indumentaria", 25),
    new Producto(3, "Buzo Hoodie", 35000, "Indumentaria", 8),
    new Producto(4, "Gorra Trucker", 12000, "Accesorios", 15),
    new Producto(5, "Medias Deportivas", 5000, "Accesorios", 30)
];


const catalogoEnStorage = localStorage.getItem("catalogo_productos");
const catalogo = catalogoEnStorage ? (JSON.parse(catalogoEnStorage) ?? productosIniciales) : productosIniciales;


const contenedor = document.getElementById("contenedor-productos");
const formulario = document.getElementById("form-producto");
const inputBusqueda = document.getElementById("busqueda");
const mensajeError = document.getElementById("mensaje-error");


function guardarCatalogoEnStorage() {
    localStorage.setItem("catalogo_productos", JSON.stringify(catalogo));
}


function renderizarProductos(lista) {
    contenedor.innerHTML = "";

    if (lista.length === 0) {
        contenedor.innerHTML = "<p>No se encontraron productos.</p>";
        return;
    }

    lista.forEach(function(producto) {
    
        const { id, nombre, precio, categoria, stock } = producto;

        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta";

        const contenido = [
            "<h3>" + nombre + "</h3>",
            "<p class='cat'>" + categoria + "</p>",
            "<p class='precio'>$" + precio + "</p>",
            "<p class='stock'>Stock: " + stock + " u.</p>",
            "<div class='acciones'>",
            "  <button type='button' class='btn-stock' data-id='" + id + "'>-1 Stock</button>",
            "  <button type='button' class='btn-eliminar' data-id='" + id + "'>Eliminar</button>",
            "</div>"
        ].join("");

        tarjeta.innerHTML = contenido;
        contenedor.appendChild(tarjeta);
    });
}


function aplicarFiltro() {
    const texto = (inputBusqueda?.value ?? "").trim().toLowerCase();
    const filtrados = catalogo.filter(function(prod) {
        return prod.nombre.toLowerCase().includes(texto) ||
               prod.categoria.toLowerCase().includes(texto);
    });
    renderizarProductos(filtrados);
}


contenedor.addEventListener("click", function(e) {
    
    if (e.target.classList.contains("btn-eliminar")) {
        const idProducto = parseInt(e.target.dataset.id, 10);
        const indice = catalogo.findIndex(function(p) { return p.id === idProducto; });
        
        if (indice !== -1) {
            catalogo.splice(indice, 1);
            guardarCatalogoEnStorage();
            aplicarFiltro();
        }
    }

    
    if (e.target.classList.contains("btn-stock")) {
        const idProducto = parseInt(e.target.dataset.id, 10);
        const producto = catalogo.find(function(p) { return p.id === idProducto; });
        
        if (producto && producto.stock > 0) {
            producto.stock -= 1;
            guardarCatalogoEnStorage();
            aplicarFiltro();
        }
    }
});


formulario.addEventListener("submit", function(e) {
    e.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const precio = parseFloat(document.getElementById("precio").value);
    const categoria = document.getElementById("categoria").value.trim();
    const stock = parseInt(document.getElementById("stock").value, 10);

    if (mensajeError) {
        mensajeError.textContent = "";
    }

    if (nombre === "") {
        if (mensajeError) mensajeError.textContent = "El nombre del producto no puede estar vacío.";
        return;
    }

    if (isNaN(precio) || precio <= 0) {
        if (mensajeError) mensajeError.textContent = "El precio debe ser un número mayor a 0.";
        return;
    }

    if (categoria === "") {
        if (mensajeError) mensajeError.textContent = "Debés ingresar una categoría válida.";
        return;
    }

    if (isNaN(stock) || stock < 0) {
        if (mensajeError) mensajeError.textContent = "El stock debe ser un número entero mayor o igual a 0.";
        return;
    }

    // Operador ternario para calcular el siguiente ID
    const nuevoId = catalogo.length > 0 ? Math.max(...catalogo.map(function(p) { return p.id; })) + 1 : 1;

    const nuevo = new Producto(
        nuevoId,
        nombre,
        precio,
        categoria,
        stock
    );

    catalogo.push(nuevo);
    guardarCatalogoEnStorage();
    aplicarFiltro();
    formulario.reset();
});


inputBusqueda.addEventListener("input", function() {
    aplicarFiltro();
});

inputBusqueda.addEventListener("keydown", function(e) {
    if (e.key === "Escape") {
        inputBusqueda.value = "";
        aplicarFiltro();
    }
});


aplicarFiltro();
