/**
 * Utilitaires de configuration des graphiques
 */

// Types de graphiques disponibles
export const CHART_TYPES = {
  BAR: 'bar',
  LINE: 'line',
  SCATTER: 'scatter',
  PIE: 'pie',
  HISTOGRAM: 'histogram',
};

// Labels des types de graphiques
export const CHART_TYPE_LABELS = {
  [CHART_TYPES.BAR]: 'Graphique à barres',
  [CHART_TYPES.LINE]: 'Graphique linéaire',
  [CHART_TYPES.SCATTER]: 'Nuage de points',
  [CHART_TYPES.PIE]: 'Graphique circulaire',
  [CHART_TYPES.HISTOGRAM]: 'Histogramme',
};

// Types d'agrégation disponibles
export const AGGREGATION_TYPES = {
  SUM: 'sum',
  AVG: 'avg',
  COUNT: 'count',
  MIN: 'min',
  MAX: 'max',
};

// Labels des types d'agrégation
export const AGGREGATION_LABELS = {
  [AGGREGATION_TYPES.SUM]: 'Somme',
  [AGGREGATION_TYPES.AVG]: 'Moyenne',
  [AGGREGATION_TYPES.COUNT]: 'Nombre',
  [AGGREGATION_TYPES.MIN]: 'Minimum',
  [AGGREGATION_TYPES.MAX]: 'Maximum',
};

/**
 * Obtient la configuration de graphique par défaut basée sur les types de données
 * @param {string} xColumnType - Type de la colonne X
 * @param {string} yColumnType - Type de la colonne Y
 * @returns {string} - Type de graphique recommandé
 */
export const getRecommendedChartType = (xColumnType, yColumnType) => {
  if (yColumnType === 'Number' && xColumnType === 'Number') {
    return CHART_TYPES.SCATTER;
  }
  if (yColumnType === 'Number') {
    return CHART_TYPES.BAR;
  }
  if (xColumnType === 'Date') {
    return CHART_TYPES.LINE;
  }
  return CHART_TYPES.BAR;
};

/**
 * Couleurs des graphiques
 */
export const CHART_COLORS = [
  '#2563EB', // Bleu primaire
  '#22C55E', // Vert succès
  '#F59E0B', // Ambre avertissement
  '#EF4444', // Rouge danger
  '#8B5CF6', // Violet
  '#EC4899', // Rose
  '#06B6D4', // Cyan
  '#F97316', // Orange
];

/**
 * Obtient la configuration Recharts pour un type de graphique
 * @param {string} chartType - Type de graphique
 * @returns {Object} - Configuration du composant Recharts
 */
export const getChartConfig = (chartType) => {
  switch (chartType) {
    case CHART_TYPES.BAR:
      return {
        ChartComponent: 'BarChart',
        layout: 'horizontal',
      };
    case CHART_TYPES.LINE:
      return {
        ChartComponent: 'LineChart',
        layout: 'horizontal',
      };
    case CHART_TYPES.SCATTER:
      return {
        ChartComponent: 'ScatterChart',
        layout: 'horizontal',
      };
    case CHART_TYPES.PIE:
      return {
        ChartComponent: 'PieChart',
        layout: 'vertical',
      };
    case CHART_TYPES.HISTOGRAM:
      return {
        ChartComponent: 'BarChart',
        layout: 'horizontal',
      };
    default:
      return {
        ChartComponent: 'BarChart',
        layout: 'horizontal',
      };
  }
};

/**
 * Valide la configuration du graphique
 * @param {Object} config - Configuration du graphique
 * @returns {Object} - Résultat de validation avec isValid et errors
 */
export const validateChartConfig = (config) => {
  const errors = [];

  if (!config.xColumn) {
    errors.push('La colonne de l\'axe X est requise');
  }

  if (config.chartType !== CHART_TYPES.PIE && config.chartType !== CHART_TYPES.HISTOGRAM && !config.yColumn) {
    errors.push('La colonne de l\'axe Y est requise pour ce type de graphique');
  }

  if (config.chartType === CHART_TYPES.HISTOGRAM && config.xColumnType !== 'Number') {
    errors.push('L\'histogramme nécessite une colonne numérique pour l\'axe X');
  }

  if (config.chartType === CHART_TYPES.SCATTER && config.yColumnType !== 'Number') {
    errors.push('Le nuage de points nécessite une colonne numérique pour l\'axe Y');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Formate les valeurs de l'infobulle
 * @param {any} value - Valeur à formater
 * @param {string} type - Type de valeur
 * @returns {string} - Valeur formatée
 */
export const formatTooltipValue = (value, type) => {
  if (type === 'Number') {
    return Number(value).toLocaleString();
  }
  return String(value);
};
