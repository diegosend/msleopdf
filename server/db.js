const sql = require('mssql');

const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER, // ej: 'localhost' o IP
    database: process.env.DB_NAME,
    options: {
        encrypt: true, // true para Azure, false para local
        trustServerCertificate: true // true para desarrollo local
    }
};

async function guardarFactura(datos) {
    try {
        let pool = await sql.connect(config);
        
        // Usamos parámetros tipados para seguridad estricta
        let result = await pool.request()
            .input('proveedor', sql.NVarChar(100), datos.proveedor)
            .input('cuit', sql.VarChar(20), datos.cuit)
            .input('fecha', sql.Date, datos.fecha) // Asegurate que la IA devuelva YYYY-MM-DD
            .input('tipo', sql.Char(1), datos.tipo_factura)
            .input('total', sql.Decimal(18, 2), datos.total)
            .query(`
                INSERT INTO FacturasCompras (Proveedor, CUIT, FechaEmision, Tipo, Total)
                OUTPUT INSERTED.ID -- Devuelve el ID generado
                VALUES (@proveedor, @cuit, @fecha, @tipo, @total)
            `);
            
        return result.recordset[0];
        
    } catch (err) {
        console.error("Error SQL:", err);
        throw err;
    }
}

module.exports = { guardarFactura };