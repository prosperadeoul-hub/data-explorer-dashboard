import { useState, useMemo } from 'react';
import { Search, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, ArrowUpDown, Database } from 'lucide-react';

/**
 * Composant DataTable - Affichage des données avec pagination et tri
 */
const DataTable = ({ data, analysis }) => {
  // États pour la gestion de la table
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Filtrage des données selon le terme de recherche
  const filteredData = useMemo(() => {
    if (!searchTerm) return data;
    
    const term = searchTerm.toLowerCase();
    return data.filter((row) =>
      Object.values(row).some((value) =>
        String(value).toLowerCase().includes(term)
      )
    );
  }, [data, searchTerm]);

  // Tri des données
  const sortedData = useMemo(() => {
    if (!sortColumn) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aVal = a[sortColumn];
      const bVal = b[sortColumn];

      // Tri numérique
      const aNum = parseFloat(aVal);
      const bNum = parseFloat(bVal);
      
      if (!isNaN(aNum) && !isNaN(bNum)) {
        return sortDirection === 'asc' ? aNum - bNum : bNum - aNum;
      }

      // Tri alphabétique
      const aStr = String(aVal || '').toLowerCase();
      const bStr = String(bVal || '').toLowerCase();
      
      if (sortDirection === 'asc') {
        return aStr.localeCompare(bStr);
      }
      return bStr.localeCompare(aStr);
    });
  }, [filteredData, sortColumn, sortDirection]);

  // Données paginées
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return sortedData.slice(startIndex, startIndex + pageSize);
  }, [sortedData, currentPage, pageSize]);

  // Calcul de la pagination
  const totalPages = Math.ceil(sortedData.length / pageSize);
  const startRow = (currentPage - 1) * pageSize + 1;
  const endRow = Math.min(currentPage * pageSize, sortedData.length);

  // Gestionnaire de tri
  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  // Icône de tri
  const getSortIcon = (column) => {
    if (sortColumn !== column) {
      return <ArrowUpDown style={{ width: 14, height: 14, opacity: 0.5 }} />;
    }
    return sortDirection === 'asc' ? (
      <ChevronUp style={{ width: 14, height: 14 }} />
    ) : (
      <ChevronDown style={{ width: 14, height: 14 }} />
    );
  };

  // Export en CSV
  const handleExport = () => {
    const headers = analysis.columns.join(',');
    const rows = sortedData.map((row) =>
      analysis.columns.map((col) => {
        const val = row[col];
        // Échapper les guillemets si nécessaire
        if (typeof val === 'string' && (val.includes(',') || val.includes('"'))) {
          return `"${val.replace(/"/g, '""')}"`;
        }
        return val;
      }).join(',')
    );
    
    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'donnees.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  // Affichage si aucune donnée
  if (!data || data.length === 0) {
    return (
      <div className="page-container">
        <h2 className="page-title">Données</h2>
        <div className="card">
          <div className="empty-state">
            <Database style={{ width: 48, height: 48 }} />
            <p className="empty-state-text">Aucune donnée disponible. Importez un fichier pour commencer.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h2 className="page-title" style={{ marginBottom: 0 }}>Données</h2>
        <button onClick={handleExport} className="btn btn-primary">
          Exporter CSV
        </button>
      </div>

      {/* Barre de recherche */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="card-body">
          <div className="search-container">
            <Search />
            <input
              type="text"
              placeholder="Rechercher dans toutes les colonnes..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="search-input"
            />
          </div>
        </div>
      </div>

      {/* Table de données */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                {analysis.columns.map((column) => (
                  <th 
                    key={column} 
                    onClick={() => handleSort(column)}
                    className={sortColumn === column ? 'sorted' : ''}
                  >
                    <span>{column}</span>
                    <span className="sort-icon">{getSortIcon(column)}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {analysis.columns.map((column) => (
                    <td key={column}>
                      {row[column] !== null && row[column] !== undefined
                        ? String(row[column])
                        : '-'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="pagination">
          <div className="pagination-info">
            {startRow}-{endRow} sur {sortedData.length}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>Lignes par page :</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="form-select"
              style={{ width: 'auto', padding: '6px 12px' }}
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>

            <div className="pagination-controls">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="pagination-btn"
              >
                <ChevronLeft />
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="pagination-btn"
              >
                <ChevronRight />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataTable;
