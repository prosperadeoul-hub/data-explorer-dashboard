import { useState } from 'react';
import { Filter, Plus, Trash2 } from 'lucide-react';

/**
 * Composant Filters - Système de filtrage des données
 */
const Filters = ({ data, analysis, onApplyFilters, filters }) => {
  // État des filtres actifs
  const [activeFilters, setActiveFilters] = useState([]);
  const [localFilters, setLocalFilters] = useState(filters);

  // Ajout d'un nouveau filtre
  const addFilter = () => {
    const newId = Date.now();
    setActiveFilters([
      ...activeFilters,
      { id: newId, column: '', type: 'equals', value: '' }
    ]);
  };

  // Suppression d'un filtre
  const removeFilter = (id) => {
    setActiveFilters(activeFilters.filter((f) => f.id !== id));
  };

  // Mise à jour d'un filtre
  const updateFilter = (id, updates) => {
    setActiveFilters(
      activeFilters.map((f) => (f.id === id ? { ...f, ...updates } : f))
    );
  };

  // Récupération des valeurs uniques pour une colonne
  const getUniqueValues = (column) => {
    if (!data || data.length === 0) return [];
    const values = [...new Set(data.map((row) => row[column]))];
    return values.slice(0, 50);
  };

  // Types de filtres en français
  const getFilterTypes = (columnType) => {
    const types = [
      { value: 'equals', label: 'Égal à' },
      { value: 'contains', label: 'Contient' },
    ];

    if (columnType === 'Number') {
      types.push(
        { value: 'gt', label: 'Supérieur à' },
        { value: 'lt', label: 'Inférieur à' },
        { value: 'gte', label: 'Supérieur ou égal' },
        { value: 'lte', label: 'Inférieur ou égal' },
        { value: 'between', label: 'Entre' }
      );
    }

    if (columnType === 'Category') {
      types.push({ value: 'in', label: 'Un de' });
    }

    return types;
  };

  // Application des filtres
  const handleApply = () => {
    const filterObject = {};
    activeFilters.forEach((f) => {
      if (f.column && f.value) {
        filterObject[f.column] = {
          type: f.type,
          value: f.type === 'between' ? f.value.split(',').map(v => v.trim()) : f.value,
        };
      }
    });
    setLocalFilters(filterObject);
    onApplyFilters(filterObject);
  };

  // Effacement de tous les filtres
  const handleClear = () => {
    setActiveFilters([]);
    setLocalFilters({});
    onApplyFilters({});
  };

  // Nombre de filtres actifs
  const filterCount = Object.keys(localFilters).length;

  return (
    <div className="page-container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h2 className="page-title" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Filter style={{ width: 28, height: 28 }} />
          Filtres
          {filterCount > 0 && (
            <span className="badge">{filterCount}</span>
          )}
        </h2>
      </div>

      {/* Résumé des filtres actifs */}
      {filterCount > 0 && (
        <div className="card" style={{ marginBottom: '20px' }}>
          <div className="card-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>
              {filterCount} filtre{filterCount > 1 ? 's' : ''} appliqué{filterCount > 1 ? 's' : ''}
            </p>
            <button
              onClick={handleClear}
              className="btn btn-secondary"
              style={{ padding: '6px 12px', fontSize: '0.8125rem' }}
            >
              Tout effacer
            </button>
          </div>
        </div>
      )}

      {/* Constructeur de filtres */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="card-header">
          <h3 className="card-title">Créer des filtres</h3>
          <button
            onClick={addFilter}
            className="btn btn-secondary"
            style={{ padding: '6px 12px', fontSize: '0.8125rem' }}
          >
            <Plus style={{ width: 16, height: 16 }} />
            Ajouter un filtre
          </button>
        </div>
        <div className="card-body">
          {activeFilters.length === 0 ? (
            <p style={{ textAlign: 'center', padding: '32px', color: 'var(--text-light)', fontSize: '0.875rem' }}>
              Aucun filtre ajouté. Cliquez sur "Ajouter un filtre" pour en créer un.
            </p>
          ) : (
            <div className="filters-list">
              {activeFilters.map((filter) => {
                const columnType = filter.column
                  ? analysis.columnTypes[filter.column]
                  : null;
                const filterTypes = filter.column
                  ? getFilterTypes(columnType)
                  : [];
                const uniqueValues = filter.column
                  ? getUniqueValues(filter.column)
                  : [];

                return (
                  <div key={filter.id} className="filter-item">
                    {/* Sélection de colonne */}
                    <select
                      value={filter.column}
                      onChange={(e) =>
                        updateFilter(filter.id, { column: e.target.value, value: '' })
                      }
                      className="form-select"
                    >
                      <option value="">Sélectionner une colonne</option>
                      {analysis.columns.map((col) => (
                        <option key={col} value={col}>
                          {col} ({analysis.columnTypes[col]})
                        </option>
                      ))}
                    </select>

                    {/* Type de filtre */}
                    <select
                      value={filter.type}
                      onChange={(e) =>
                        updateFilter(filter.id, { type: e.target.value })
                      }
                      className="form-select"
                      disabled={!filter.column}
                    >
                      {filterTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>

                    {/* Valeur du filtre */}
                    {filter.type === 'in' ? (
                      <select
                        value={filter.value}
                        onChange={(e) =>
                          updateFilter(filter.id, { value: e.target.value })
                        }
                        className="form-select"
                        disabled={!filter.column}
                      >
                        <option value="">Sélectionner une valeur</option>
                        {uniqueValues.map((val) => (
                          <option key={val} value={val}>
                            {val}
                          </option>
                        ))}
                      </select>
                    ) : filter.type === 'between' ? (
                      <input
                        type="text"
                        placeholder="min, max"
                        value={filter.value}
                        onChange={(e) =>
                          updateFilter(filter.id, { value: e.target.value })
                        }
                        className="form-input"
                        disabled={!filter.column}
                      />
                    ) : (
                      <input
                        type={columnType === 'Number' ? 'number' : 'text'}
                        placeholder="Valeur"
                        value={filter.value}
                        onChange={(e) =>
                          updateFilter(filter.id, { value: e.target.value })
                        }
                        className="form-input"
                        disabled={!filter.column}
                      />
                    )}

                    {/* Bouton de suppression */}
                    <button
                      onClick={() => removeFilter(filter.id)}
                      className="filter-remove"
                    >
                      <Trash2 style={{ width: 18, height: 18 }} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Bouton d'application des filtres */}
          {activeFilters.length > 0 && (
            <div style={{ marginTop: '20px', textAlign: 'right' }}>
              <button onClick={handleApply} className="btn btn-primary">
                Appliquer les filtres
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filtres rapides pour les colonnes catégorielles */}
      {analysis.categoricalColumns.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Filtres rapides</h3>
          </div>
          <div className="card-body">
            {analysis.categoricalColumns.slice(0, 5).map((column) => {
              const uniqueVals = getUniqueValues(column);
              if (uniqueVals.length > 20) return null;

              return (
                <div key={column} className="quick-filter-group">
                  <p className="quick-filter-label">{column}</p>
                  <div className="quick-filter-values">
                    {uniqueVals.slice(0, 10).map((val) => {
                      const isActive = localFilters[column]?.value === val;
                      return (
                        <button
                          key={val}
                          onClick={() => {
                            if (isActive) {
                              const newFilters = { ...localFilters };
                              delete newFilters[column];
                              onApplyFilters(newFilters);
                              setLocalFilters(newFilters);
                            } else {
                              const newFilters = {
                                ...localFilters,
                                [column]: { type: 'equals', value: val },
                              };
                              onApplyFilters(newFilters);
                              setLocalFilters(newFilters);
                            }
                          }}
                          className={`quick-filter-btn ${isActive ? 'active' : ''}`}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Filters;
