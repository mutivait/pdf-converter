import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [file, setFile] = useState(null);
  const [formats, setFormats] = useState([]);
  const [selectedFormat, setSelectedFormat] = useState('jpeg');
  const [dpi, setDpi] = useState(200);
  const [converting, setConverting] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    axios.get(`${API_URL}/formats`)
      .then(res => setFormats(res.data))
      .catch(err => console.error('Ошибка загрузки форматов:', err));
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setError('');
    } else {
      setError('Пожалуйста, выберите PDF файл');
      setFile(null);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      const droppedFile = files[0];
      if (droppedFile.type === 'application/pdf') {
        setFile(droppedFile);
        setError('');
      } else {
        setError('Пожалуйста, перетащите PDF файл');
      }
    }
  };

  const handleConvert = async () => {
    if (!file) {
      setError('Сначала выберите PDF файл');
      return;
    }

    setConverting(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('format', selectedFormat);
    formData.append('dpi', dpi);

    try {
      const response = await axios.post(`${API_URL}/convert`, formData, {
        responseType: 'blob',
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      const contentDisposition = response.headers['content-disposition'];
      let filename = 'converted_file';
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1];
        }
      }
      
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      if (err.response && err.response.data) {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const errorData = JSON.parse(reader.result);
            setError(errorData.error || 'Ошибка конвертации');
          } catch {
            setError('Произошла ошибка при конвертации');
          }
        };
        reader.readAsText(err.response.data);
      } else {
        setError('Ошибка соединения с сервером');
      }
    } finally {
      setConverting(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' Б';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' КБ';
    return (bytes / 1048576).toFixed(1) + ' МБ';
  };

  return (
    <div className="app-container">
      <div className="container">
        <header className="header">
          <h1><i className="bi bi-file-earmark-pdf"></i> PDF Конвертер</h1>
          <p className="subtitle">Конвертируйте PDF в изображения различных форматов</p>
        </header>

        <main className="main-card">
          <div 
            className={`upload-zone ${dragActive ? 'drag-active' : ''} ${file ? 'has-file' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            {file ? (
              <div className="file-info">
                <i className="bi bi-file-earmark-check"></i>
                <div>
                  <h5>{file.name}</h5>
                  <span className="file-size">{formatFileSize(file.size)}</span>
                </div>
                <button 
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => { setFile(null); setError(''); }}
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              </div>
            ) : (
              <div className="upload-placeholder">
                <i className="bi bi-cloud-arrow-up"></i>
                <h4>Перетащите PDF файл сюда</h4>
                <p>или</p>
                <label className="btn btn-primary">
                  <i className="bi bi-folder2-open"></i> Выбрать файл
                  <input 
                    type="file" 
                    accept=".pdf,application/pdf" 
                    onChange={handleFileChange}
                    hidden 
                  />
                </label>
                <p className="text-muted mt-2">Поддерживаются файлы PDF</p>
              </div>
            )}
          </div>

          {error && (
            <div className="alert alert-danger alert-dismissible fade show" role="alert">
              <i className="bi bi-exclamation-triangle"></i> {error}
              <button type="button" className="btn-close" onClick={() => setError('')}></button>
            </div>
          )}

          <div className="settings-row">
            <div className="setting-group">
              <label className="form-label">
                <i className="bi bi-filetype-jpg"></i> Формат вывода
              </label>
              <select 
                className="form-select" 
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value)}
              >
                {formats.map(fmt => (
                  <option key={fmt} value={fmt}>{fmt.toUpperCase()}</option>
                ))}
              </select>
            </div>

            <div className="setting-group">
              <label className="form-label">
                <i className="bi bi-aspect-ratio"></i> DPI (качество)
              </label>
              <input 
                type="range" 
                className="form-range" 
                min="50" 
                max="400" 
                step="50"
                value={dpi}
                onChange={(e) => setDpi(parseInt(e.target.value))}
              />
              <div className="dpi-labels">
                <span>50</span>
                <span className="current-dpi">{dpi} DPI</span>
                <span>400</span>
              </div>
            </div>
          </div>

          <button 
            className="btn btn-convert btn-lg w-100"
            onClick={handleConvert}
            disabled={converting || !file}
          >
            {converting ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                Конвертация...
              </>
            ) : (
              <>
                <i className="bi bi-arrow-repeat"></i> Конвертировать
              </>
            )}
          </button>
        </main>

        <footer className="footer">
          <p><i className="bi bi-info-circle"></i> Поддерживаемые форматы: JPEG, PNG, WEBP, BMP, TIFF</p>
          <p>Чем выше DPI, тем лучше качество, но больше размер файла</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
