import { useState, useMemo, useRef } from 'react';
import {
  BarChart, Bar, LineChart, Line, ScatterChart, Scatter,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { Download, BarChart3, LineChart as LineChartIcon, ScatterChart as ScatterChartIcon, PieChart as PieChartIcon, BarChart as HistogramIcon } from 'lucide-react';
import {
  CHART_TYPES, CHART_TYPE_LABELS, AGGREGATION_TYPES, AGGREGATION_LABELS,
  CHART_COLORS, getRecommendedChartType
} from '../utils/chartUtils';
import { aggregateData, generateHistogramData, getColumnStats } from '../utils/analyzeDataset';

/**
 * Composant ChartBuilder - Création de graphiques interactifs
 */
const ChartBuilder = ({ data, analysis, getChartData: getData }) => {
  // Référence pour l'export du graphique
  const chartRef = useRef(null);

  // État de configuration du graphique
  const [chartType, setChartType] = useState(CHART_TYPES.BAR);
  const [xColumn, setXColumn] = useState('');
  const [yColumn, setYColumn] = useState('');
  const [aggregation, setAggregation] = useState(AGGREGATION_TYPES.SUM);

  // Colonnes disponibles pour l'axe X selon le type de graphique
  const availableXColumns = useMemo(() => {
    if (chartType === CHART_TYPES.HISTOGRAM) {
      return analysis.numericColumns;
    }
    if (chartType === CHART_TYPES.SCATTER) {
      return analysis.numericColumns;
    }
    return analysis.columns;
  }, [chartType, analysis]);

  // Colonnes disponibles pour l'axe Y selon le type de graphique
  const availableYColumns = useMemo(() => {
    if (chartType === CHART_TYPES.PIE) {
      return analysis.numericColumns;
    }
    if (chartType === CHART_TYPES.HISTOGRAM) {
      return [];
    }
    return analysis.columns.filter(col => col !== xColumn);
  }, [chartType, analysis, xColumn]);

  // Sélection automatique des colonnes lors du chargement
  useMemo(() => {
    if (analysis.columns.length > 0 && !xColumn) {
      const recommended = getRecommendedChartType(
        analysis.columnTypes[availableXColumns[0]],
        analysis.numericColumns.length > 0 ? 'Number' : 'Category'
      );
      setChartType(recommended);
      setXColumn(availableXColumns[0] || '');
      if (analysis.numericColumns.length > 0) {
        setYColumn(analysis.numericColumns[0]);
      }
    }
  }, [analysis]);

  // Récupération des données du graphique
  const chartData = useMemo(() => {
    if (!xColumn) return [];
    return getData(xColumn, yColumn, aggregation, chartType);
  }, [xColumn, yColumn, aggregation, chartType, getData, data]);

  // Statistiques de la colonne numérique
  const columnStats = useMemo(() => {
    if (yColumn && analysis.columnTypes[yColumn] === 'Number') {
      return getColumnStats(data, yColumn);
    }
    return null;
  }, [yColumn, data, analysis]);

  // Export du graphique en PNG
  const handleExport = () => {
    const svgElement = chartRef.current?.container?.querySelector('svg');
    if (!svgElement) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      
      const link = document.createElement('a');
      link.download = 'graphique.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  // Labels en français pour les types de graphiques
  const chartTypeLabels = {
    [CHART_TYPES.BAR]: 'Graphique à barres',
    [CHART_TYPES.LINE]: 'Graphique linéaire',
    [CHART_TYPES.SCATTER]: 'Nuage de points',
    [CHART_TYPES.PIE]: 'Graphique circulaire',
    [CHART_TYPES.HISTOGRAM]: 'Histogramme',
  };

  // Labels en français pour les agrégations
  const aggregationLabels = {
    [AGGREGATION_TYPES.SUM]: 'Somme',
    [AGGREGATION_TYPES.AVG]: 'Moyenne',
    [AGGREGATION_TYPES.COUNT]: 'Nombre',
    [AGGREGATION_TYPES.MIN]: 'Minimum',
    [AGGREGATION_TYPES.MAX]: 'Maximum',
  };

  // Fonction de rendu du graphique selon le type
  const renderChart = () => {
    if (chartData.length === 0) {
      return (
        <div className="empty-state">
          <BarChart3 />
          <p className="empty-state-text">Aucune donnée à afficher. Sélectionnez des colonnes pour visualiser.</p>
        </div>
      );
    }

    const commonProps = {
      data: chartData,
      margin: { top: 20, right: 30, left: 20, bottom: 5 },
    };

    switch (chartType) {
      case CHART_TYPES.BAR:
        return (
          <BarChart ref={chartRef} {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis 
              dataKey={xColumn} 
              tick={{ fill: '#0F172A', fontSize: 12 }}
              axisLine={{ stroke: '#E2E8F0' }}
            />
            <YAxis 
              tick={{ fill: '#0F172A', fontSize: 12 }}
              axisLine={{ stroke: '#E2E8F0' }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white', 
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Legend />
            <Bar 
              dataKey="value" 
              fill="#2563EB" 
              radius={[4, 4, 0, 0]}
              name={yColumn || 'Nombre'}
            />
          </BarChart>
        );

      case CHART_TYPES.LINE:
        return (
          <LineChart ref={chartRef} {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis 
              dataKey={xColumn}
              tick={{ fill: '#0F172A', fontSize: 12 }}
              axisLine={{ stroke: '#E2E8F0' }}
            />
            <YAxis 
              tick={{ fill: '#0F172A', fontSize: 12 }}
              axisLine={{ stroke: '#E2E8F0' }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white', 
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke="#2563EB" 
              strokeWidth={2}
              dot={{ fill: '#2563EB', strokeWidth: 2 }}
              name={yColumn || 'Valeur'}
            />
          </LineChart>
        );

      case CHART_TYPES.SCATTER:
        return (
          <ScatterChart ref={chartRef} {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis 
              dataKey={xColumn}
              name={xColumn}
              tick={{ fill: '#0F172A', fontSize: 12 }}
              axisLine={{ stroke: '#E2E8F0' }}
            />
            <YAxis 
              dataKey="value"
              name={yColumn}
              tick={{ fill: '#0F172A', fontSize: 12 }}
              axisLine={{ stroke: '#E2E8F0' }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white', 
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              cursor={{ strokeDasharray: '3 3' }}
            />
            <Legend />
            <Scatter 
              name={`${xColumn} vs ${yColumn}`} 
              data={chartData} 
              fill="#2563EB"
            />
          </ScatterChart>
        );

      case CHART_TYPES.PIE:
        return (
          <PieChart ref={chartRef}>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey={xColumn}
              cx="50%"
              cy="50%"
              outerRadius={120}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              labelLine={{ stroke: '#E2E8F0' }}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white', 
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Legend />
          </PieChart>
        );

      case CHART_TYPES.HISTOGRAM:
        return (
          <BarChart ref={chartRef} {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis 
              dataKey="range"
              tick={{ fill: '#0F172A', fontSize: 11 }}
              axisLine={{ stroke: '#E2E8F0' }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis 
              tick={{ fill: '#0F172A', fontSize: 12 }}
              axisLine={{ stroke: '#E2E8F0' }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white', 
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Legend />
            <Bar 
              dataKey="count" 
              fill="#2563EB" 
              radius={[4, 4, 0, 0]}
              name="Fréquence"
            />
          </BarChart>
        );

      default:
        return null;
    }
  };

  // Options des types de graphiques
  const chartTypeOptions = [
    { value: CHART_TYPES.BAR, label: chartTypeLabels[CHART_TYPES.BAR], icon: BarChart3 },
    { value: CHART_TYPES.LINE, label: chartTypeLabels[CHART_TYPES.LINE], icon: LineChartIcon },
    { value: CHART_TYPES.SCATTER, label: chartTypeLabels[CHART_TYPES.SCATTER], icon: ScatterChartIcon },
    { value: CHART_TYPES.PIE, label: chartTypeLabels[CHART_TYPES.PIE], icon: PieChartIcon },
    { value: CHART_TYPES.HISTOGRAM, label: chartTypeLabels[CHART_TYPES.HISTOGRAM], icon: HistogramIcon },
  ];

  return (
    <div className="page-container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h2 className="page-title" style={{ marginBottom: 0 }}>Créateur de graphiques</h2>
        <button onClick={handleExport} className="btn btn-primary">
          <Download />
          Exporter
        </button>
      </div>

      {/* Contrôles du graphique */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-body">
          <div className="chart-controls">
            {/* Sélecteur de type de graphique */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Type de graphique</label>
              <select
                value={chartType}
                onChange={(e) => setChartType(e.target.value)}
                className="form-select"
              >
                {chartTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sélecteur de colonne X */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                {chartType === CHART_TYPES.HISTOGRAM ? 'Colonne numérique' : 'Axe X'}
              </label>
              <select
                value={xColumn}
                onChange={(e) => setXColumn(e.target.value)}
                className="form-select"
              >
                <option value="">Sélectionner une colonne</option>
                {availableXColumns.map((col) => (
                  <option key={col} value={col}>
                    {col} ({analysis.columnTypes[col]})
                  </option>
                ))}
              </select>
            </div>

            {/* Sélecteur de colonne Y */}
            {chartType !== CHART_TYPES.HISTOGRAM && (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Axe Y</label>
                <select
                  value={yColumn}
                  onChange={(e) => setYColumn(e.target.value)}
                  className="form-select"
                >
                  <option value="">Sélectionner une colonne</option>
                  {availableYColumns.map((col) => (
                    <option key={col} value={col}>
                      {col} ({analysis.columnTypes[col]})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Sélecteur d'agrégation */}
            {chartType !== CHART_TYPES.SCATTER && chartType !== CHART_TYPES.HISTOGRAM && (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Agrégation</label>
                <select
                  value={aggregation}
                  onChange={(e) => setAggregation(e.target.value)}
                  className="form-select"
                >
                  {Object.entries(aggregationLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Zone d'affichage du graphique */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-body">
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Statistiques de la colonne */}
      {columnStats && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Statistiques : {yColumn}</h3>
          </div>
          <div className="card-body">
            <div className="chart-stats">
              <div className="chart-stat">
                <div className="chart-stat-label">Nombre</div>
                <div className="chart-stat-value">{Number(columnStats.count).toLocaleString()}</div>
              </div>
              <div className="chart-stat">
                <div className="chart-stat-label">Somme</div>
                <div className="chart-stat-value">{Number(columnStats.sum).toLocaleString()}</div>
              </div>
              <div className="chart-stat">
                <div className="chart-stat-label">Moyenne</div>
                <div className="chart-stat-value">{Number(columnStats.mean).toLocaleString()}</div>
              </div>
              <div className="chart-stat">
                <div className="chart-stat-label">Minimum</div>
                <div className="chart-stat-value">{Number(columnStats.min).toLocaleString()}</div>
              </div>
              <div className="chart-stat">
                <div className="chart-stat-label">Maximum</div>
                <div className="chart-stat-value">{Number(columnStats.max).toLocaleString()}</div>
              </div>
              <div className="chart-stat">
                <div className="chart-stat-label">Médiane</div>
                <div className="chart-stat-value">{Number(columnStats.median).toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChartBuilder;
