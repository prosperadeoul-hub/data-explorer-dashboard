/**
 * Analyse un dataset et détermine le type de chaque colonne
 * @param {Array} data - Tableau d'objets représentant le dataset
 * @returns {Object} - Objet contenant les types de colonnes et les statistiques
 */
export const analyzeDataset = (data) => {
  if (!data || data.length === 0) {
    return {
      columns: [],
      columnTypes: {},
      rowCount: 0,
      numericColumns: [],
      categoricalColumns: [],
      dateColumns: [],
      textColumns: [],
    };
  }

  const columns = Object.keys(data[0]);
  const columnTypes = {};
  const numericColumns = [];
  const categoricalColumns = [];
  const dateColumns = [];
  const textColumns = [];

  columns.forEach((column) => {
    const values = data.map((row) => row[column]).filter((v) => v !== null && v !== undefined && v !== '');
    const type = detectColumnType(values);
    columnTypes[column] = type;

    if (type === 'Number') {
      numericColumns.push(column);
    } else if (type === 'Category') {
      categoricalColumns.push(column);
    } else if (type === 'Date') {
      dateColumns.push(column);
    } else {
      textColumns.push(column);
    }
  });

  return {
    columns,
    columnTypes,
    rowCount: data.length,
    numericColumns,
    categoricalColumns,
    dateColumns,
    textColumns,
  };
};

/**
 * Détecte le type d'une colonne basé sur ses valeurs
 * @param {Array} values - Tableau de valeurs de la colonne
 * @returns {string} - Le type détecté : 'Number', 'Category', 'Date' ou 'Text'
 */
const detectColumnType = (values) => {
  if (values.length === 0) return 'Text';

  // Vérifier si toutes les valeurs sont des nombres
  const numericCount = values.filter((v) => !isNaN(parseFloat(v)) && isFinite(v)).length;
  if (numericCount === values.length) {
    return 'Number';
  }

  // Vérifier si c'est une colonne de dates
  const dateCount = values.filter((v) => {
    const date = new Date(v);
    return !isNaN(date.getTime());
  }).length;
  
  // Considérer comme date si plus de 50% des valeurs sont des dates valides
  const uniqueValues = new Set(values).size;
  if (dateCount > values.length * 0.5 && uniqueValues > values.length * 0.3) {
    return 'Date';
  }

  // Vérifier si c'est catégoriel (valeurs uniques limitées)
  const uniqueRatio = uniqueValues / values.length;
  if (uniqueRatio < 0.2 || uniqueValues <= 20) {
    return 'Category';
  }

  // Par défaut, texte
  return 'Text';
};

/**
 * Obtient les statistiques sommaires pour les colonnes numériques
 * @param {Array} data - Tableau d'objets
 * @param {string} column - Nom de la colonne
 * @returns {Object} - Objet de statistiques
 */
export const getColumnStats = (data, column) => {
  const values = data
    .map((row) => parseFloat(row[column]))
    .filter((v) => !isNaN(v));

  if (values.length === 0) return null;

  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / values.length;
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const median = sorted[Math.floor(sorted.length / 2)];

  return {
    count: values.length,
    sum: sum.toFixed(2),
    mean: mean.toFixed(2),
    min: min.toFixed(2),
    max: max.toFixed(2),
    median: median.toFixed(2),
  };
};

/**
 * Agrège les données pour les graphiques
 * @param {Array} data - Tableau d'objets
 * @param {string} xColumn - Colonne pour l'axe X
 * @param {string} yColumn - Colonne pour l'axe Y
 * @param {string} aggregation - Type d'agrégation : 'sum', 'avg', 'count', 'min', 'max'
 * @returns {Array} - Données agrégées pour le graphique
 */
export const aggregateData = (data, xColumn, yColumn, aggregation = 'sum') => {
  if (!data || data.length === 0) return [];

  const grouped = {};

  data.forEach((row) => {
    const key = row[xColumn];
    if (!grouped[key]) {
      grouped[key] = [];
    }
    if (yColumn) {
      grouped[key].push(parseFloat(row[yColumn]) || 0);
    } else {
      grouped[key].push(1);
    }
  });

  const result = Object.entries(grouped).map(([key, values]) => {
    let value;
    switch (aggregation) {
      case 'sum':
        value = values.reduce((a, b) => a + b, 0);
        break;
      case 'avg':
        value = values.reduce((a, b) => a + b, 0) / values.length;
        break;
      case 'count':
        value = values.length;
        break;
      case 'min':
        value = Math.min(...values);
        break;
      case 'max':
        value = Math.max(...values);
        break;
      default:
        value = values.reduce((a, b) => a + b, 0);
    }

    return {
      [xColumn]: key,
      value: Number(value.toFixed(2)),
    };
  });

  // Trier par colonne X
  return result.sort((a, b) => {
    if (typeof a[xColumn] === 'number' && typeof b[xColumn] === 'number') {
      return a[xColumn] - b[xColumn];
    }
    return String(a[xColumn]).localeCompare(String(b[xColumn]));
  });
};

/**
 * Génère les données d'histogramme
 * @param {Array} data - Tableau d'objets
 * @param {string} column - Nom de la colonne
 * @param {number} bins - Nombre de bins
 * @returns {Array} - Données de l'histogramme
 */
export const generateHistogramData = (data, column, bins = 10) => {
  const values = data
    .map((row) => parseFloat(row[column]))
    .filter((v) => !isNaN(v));

  if (values.length === 0) return [];

  const min = Math.min(...values);
  const max = Math.max(...values);
  const binWidth = (max - min) / bins;

  const histogram = Array(bins).fill(0).map((_, i) => ({
    range: `${(min + i * binWidth).toFixed(1)}-${(min + (i + 1) * binWidth).toFixed(1)}`,
    count: 0,
    binStart: min + i * binWidth,
    binEnd: min + (i + 1) * binWidth,
  }));

  values.forEach((v) => {
    let binIndex = Math.floor((v - min) / binWidth);
    if (binIndex >= bins) binIndex = bins - 1;
    histogram[binIndex].count++;
  });

  return histogram;
};
