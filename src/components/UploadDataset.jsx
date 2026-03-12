import { useState, useCallback } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';

/**
 * Composant UploadDataset - Import de fichiers CSV
 */
const UploadDataset = ({ onFileLoad, isLoading, error, data, analysis, fileName }) => {
  // État pour le mode glissé-déposé
  const [isDragging, setIsDragging] = useState(false);

  // Gestionnaire de survol (drag over)
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  // Gestionnaire de sortie (drag leave)
  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  // Gestionnaire de dépôt de fichier
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
        onFileLoad(file);
      }
    }
  }, [onFileLoad]);

  // Gestionnaire de sélection de fichier
  const handleFileSelect = useCallback((e) => {
    const file = e.target.files[0];
    if (file) {
      onFileLoad(file);
    }
  }, [onFileLoad]);

  // Affichage des données chargées
  if (data && data.length > 0) {
    return (
      <div className="page-container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <h2 className="page-title" style={{ marginBottom: 0 }}>Fichier chargé</h2>
          <div className="file-info">
            <CheckCircle />
            <span className="file-info-text">{fileName}</span>
          </div>
        </div>

        {/* Statistiques rapides */}
        <div className="quick-stats">
          <div className="quick-stat">
            <div className="quick-stat-label">Lignes</div>
            <div className="quick-stat-value">{analysis.rowCount.toLocaleString()}</div>
          </div>
          <div className="quick-stat">
            <div className="quick-stat-label">Colonnes</div>
            <div className="quick-stat-value">{analysis.columns.length}</div>
          </div>
          <div className="quick-stat">
            <div className="quick-stat-label">Numériques</div>
            <div className="quick-stat-value" style={{ color: 'var(--primary)' }}>{analysis.numericColumns.length}</div>
          </div>
          <div className="quick-stat">
            <div className="quick-stat-label">Catégorielles</div>
            <div className="quick-stat-value" style={{ color: 'var(--warning)' }}>{analysis.categoricalColumns.length}</div>
          </div>
        </div>

        {/* Types de colonnes */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <div className="card-header">
            <h3 className="card-title">Types de colonnes</h3>
          </div>
          <div className="card-body">
            <div className="column-tags">
              {analysis.columns.map((column) => (
                <div key={column} className="column-tag">
                  <span className="column-tag-name">{column}</span>
                  <span className={`column-tag-type ${analysis.columnTypes[column].toLowerCase()}`}>
                    {analysis.columnTypes[column] === 'Number' ? 'Nombre' : 
                     analysis.columnTypes[column] === 'Category' ? 'Catégorie' :
                     analysis.columnTypes[column] === 'Date' ? 'Date' : 'Texte'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Aperçu des données */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Aperçu des données (5 premières lignes)</h3>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <div className="preview-table">
              <table>
                <thead>
                  <tr>
                    {analysis.columns.map((column) => (
                      <th key={column}>{column}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.slice(0, 5).map((row, idx) => (
                    <tr key={idx}>
                      {analysis.columns.map((column) => (
                        <td key={column}>
                          {row[column] !== null && row[column] !== undefined ? String(row[column]) : '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Interface d'upload
  return (
    <div className="page-container">
      <h2 className="page-title">Importer un fichier</h2>

      {/* Zone de glissé-déposé */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`upload-zone ${isDragging ? 'dragging' : ''}`}
      >
        <div className="upload-icon">
          <Upload />
        </div>
        
        <div>
          <p className="upload-title">
            {isDragging ? 'Déposez votre fichier ici' : 'Glissez-déposez votre fichier CSV ici'}
          </p>
          <p className="upload-subtitle">ou cliquez pour parcourir</p>
        </div>

        <input
          type="file"
          accept=".csv"
          onChange={handleFileSelect}
        />

        <div className="upload-formats">
          <FileText style={{ width: 14, height: 14 }} />
          <span>Format supporté : CSV</span>
        </div>
      </div>

      {/* Indicateur de chargement */}
      {isLoading && (
        <div className="loading">
          <div className="spinner"></div>
          <span>Chargement du fichier...</span>
        </div>
      )}

      {/* Message d'erreur */}
      {error && (
        <div className="alert alert-error">
          <AlertCircle />
          <span>{error}</span>
        </div>
      )}

      {/* Conseil pour l'utilisateur */}
      <div className="card" style={{ marginTop: '32px' }}>
        <div className="card-body">
          <p style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>
            <strong>Conseil :</strong> Votre fichier CSV doit contenir une ligne d'en-tête avec les noms des colonnes.
            La première ligne sera utilisée comme en-têtes de colonnes.
          </p>
        </div>
      </div>
    </div>
  );
};

export default UploadDataset;
