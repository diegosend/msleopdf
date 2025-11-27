import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';

const InvoiceUploader = () => {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [invoiceData, setInvoiceData] = useState({
    proveedor: '',
    cuit: '',
    fecha: '',
    total: '',
    tipo_factura: ''
  });

  // 1. Manejo del Drag & Drop
  const onDrop = useCallback((acceptedFiles) => {
    const uploadedFile = acceptedFiles[0];
    setFile(uploadedFile);
    setPreviewUrl(URL.createObjectURL(uploadedFile)); // Crear URL temporal para previsualizar
    processInvoice(uploadedFile);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: {'application/pdf': ['.pdf']},
    multiple: false
  });

  // 2. Envío al Backend (Node.js + AI)
  const processInvoice = async (fileToUpload) => {
    setLoading(true);
    const formData = new FormData();
    formData.append('pdf', fileToUpload);

    try {
      // Ajusta la URL a tu endpoint de Node
      const response = await axios.post('http://localhost:3000/api/analyze-invoice', formData);
      setInvoiceData(response.data); // Asumimos que la IA devuelve el JSON limpio
    } catch (error) {
      console.error("Error procesando factura:", error);
      alert("Error al procesar el documento");
    } finally {
      setLoading(false);
    }
  };

  // 3. Manejo de cambios manuales (Validación humana)
  const handleChange = (e) => {
    setInvoiceData({ ...invoiceData, [e.target.name]: e.target.value });
  };

  const handleSaveToERP = () => {
    console.log("Guardando en ERP:", invoiceData);
    // Aquí llamas a tu endpoint real de guardar factura
    alert("Factura guardada con éxito");
  };

  return (
    <div style={{ display: 'flex', height: '100vh', padding: '20px', gap: '20px' }}>
      
      {/* IZQUIERDA: Visor del PDF */}
      <div style={{ flex: 1, border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden' }}>
        {!file ? (
          <div {...getRootProps()} style={dropzoneStyle}>
            <input {...getInputProps()} />
            {isDragActive ? 
              <p>Suelta el archivo aquí...</p> : 
              <p>Arrastra tu factura PDF aquí o haz click para seleccionar</p>
            }
          </div>
        ) : (
          <iframe 
            src={previewUrl} 
            title="Invoice Preview" 
            width="100%" 
            height="100%" 
            style={{ border: 'none' }}
          />
        )}
      </div>

      {/* DERECHA: Formulario de Validación */}
      <div style={{ flex: 1, padding: '20px', backgroundColor: '#f9f9f9', borderRadius: '8px' }}>
        <h2>Validación de Datos</h2>
        
        {loading ? (
          <div style={{ textAlign: 'center', marginTop: '50px' }}>
            <p>🤖 Analizando con IA...</p>
            {/* Aquí podrías poner un Spinner */}
          </div>
        ) : (
          <form style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            
            <label>
              <strong>Proveedor:</strong>
              <input 
                type="text" 
                name="proveedor" 
                value={invoiceData.proveedor || ''} 
                onChange={handleChange} 
                style={inputStyle}
              />
            </label>

            <label>
              <strong>CUIT:</strong>
              <input 
                type="text" 
                name="cuit" 
                value={invoiceData.cuit || ''} 
                onChange={handleChange} 
                style={inputStyle}
              />
            </label>

            <div style={{ display: 'flex', gap: '10px' }}>
              <label style={{ flex: 1 }}>
                <strong>Fecha:</strong>
                <input 
                  type="date" 
                  name="fecha" 
                  value={invoiceData.fecha || ''} 
                  onChange={handleChange} 
                  style={inputStyle}
                />
              </label>
              <label style={{ flex: 1 }}>
                <strong>Tipo:</strong>
                <select 
                  name="tipo_factura" 
                  value={invoiceData.tipo_factura || ''} 
                  onChange={handleChange} 
                  style={inputStyle}
                >
                  <option value="">Seleccionar</option>
                  <option value="A">Factura A</option>
                  <option value="B">Factura B</option>
                  <option value="C">Factura C</option>
                </select>
              </label>
            </div>

            <label>
              <strong>Total Importe:</strong>
              <input 
                type="number" 
                name="total" 
                value={invoiceData.total || ''} 
                onChange={handleChange} 
                style={inputStyle}
              />
            </label>

            <button 
              type="button" 
              onClick={handleSaveToERP}
              style={buttonStyle}
              disabled={!file}
            >
              Confirmar y Guardar en ERP
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

// Estilos simples inline para el ejemplo
const dropzoneStyle = {
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
  backgroundColor: '#f0f0f0',
  color: '#666',
  cursor: 'pointer',
  textAlign: 'center'
};

const inputStyle = {
  width: '100%',
  padding: '8px',
  marginTop: '5px',
  borderRadius: '4px',
  border: '1px solid #ccc'
};

const buttonStyle = {
  marginTop: '20px',
  padding: '12px',
  backgroundColor: '#007bff',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
  fontWeight: 'bold'
};

export default InvoiceUploader;