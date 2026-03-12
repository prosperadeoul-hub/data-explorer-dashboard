import { useState, useCallback, useMemo } from 'react';
import Papa from 'papaparse';
import { analyzeDataset, aggregateData, generateHistogramData } from '../utils/analyzeDataset';

/**
 * Hook personnalisé pour gérer l'état et les opérations du dataset
 */
export const useDataset = () => {
  // États du hook
  const [data, setData] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [fileName, setFileName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Résultats de l'analyse
  const analysis = useMemo(() => analyzeDataset(data), [data]);

  // Filtres
  const [filters, setFilters] = useState({});

  /**
   * Analyse et charge un fichier CSV
   * @param {File} file - Fichier CSV à analyser
   */
  const loadFile = useCallback((file) => {
    setIsLoading(true);
    setError(null);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          setError(`Erreur lors de l'analyse du CSV : ${results.errors[0].message}`);
          setIsLoading(false);
          return;
        }

        if (results.data.length === 0) {
          setError('Le fichier CSV est vide');
          setIsLoading(false);
          return;
        }

        setData(results.data);
        setOriginalData(results.data);
        setFileName(file.name);
        setFilters({});
        setIsLoading(false);
      },
      error: (err) => {
        setError(`Erreur lors de la lecture du fichier : ${err.message}`);
        setIsLoading(false);
      },
    });
  }, []);

  /**
   * Efface le dataset actuel
   */
  const clearDataset = useCallback(() => {
    setData([]);
    setOriginalData([]);
    setFileName('');
    setFilters({});
    setError(null);
  }, []);

  /**
   * Applique les filtres au dataset
   * @param {Object} newFilters - Conditions de filtrage
   */
  const applyFilters = useCallback((newFilters) => {
    setFilters(newFilters);

    if (Object.keys(newFilters).length === 0) {
      setData(originalData);
      return;
    }

    const filteredData = originalData.filter((row) => {
      return Object.entries(newFilters).every(([column, condition]) => {
        const value = row[column];

        if (condition.type === 'equals') {
          return value === condition.value;
        }

        if (condition.type === 'contains') {
          return String(value).toLowerCase().includes(String(condition.value).toLowerCase());
        }

        if (condition.type === 'gt') {
          return parseFloat(value) > parseFloat(condition.value);
        }

        if (condition.type === 'lt') {
          return parseFloat(value) < parseFloat(condition.value);
        }

        if (condition.type === 'gte') {
          return parseFloat(value) >= parseFloat(condition.value);
        }

        if (condition.type === 'lte') {
          return parseFloat(value) <= parseFloat(condition.value);
        }

        if (condition.type === 'between') {
          const num = parseFloat(value);
          return num >= parseFloat(condition.value[0]) && num <= parseFloat(condition.value[1]);
        }

        if (condition.type === 'in') {
          return condition.value.includes(value);
        }

        return true;
      });
    });

    setData(filteredData);
  }, [originalData]);

  /**
   * Obtient les données du graphique pour la visualisation
   * @param {string} xColumn - Colonne de l'axe X
   * @param {string} yColumn - Colonne de l'axe Y
   * @param {string} aggregation - Type d'agrégation
   * @param {string} chartType - Type de graphique
   * @returns {Array} - Données traitées pour le graphique
   */
  const getChartData = useCallback((xColumn, yColumn, aggregation, chartType) => {
    if (chartType === 'histogram') {
      return generateHistogramData(data, xColumn, 10);
    }

    return aggregateData(data, xColumn, yColumn, aggregation);
  }, [data]);

  /**
   * Sauvegarde le dataset dans localStorage
   */
  const saveDataset = useCallback(() => {
    if (data.length === 0) return false;

    try {
      localStorage.setItem('dataExplorerDataset', JSON.stringify({
        data,
        fileName,
        timestamp: new Date().toISOString(),
      }));
      return true;
    } catch (err) {
      console.error('Erreur lors de la sauvegarde :', err);
      return false;
    }
  }, [data, fileName]);

  /**
   * Charge le dataset depuis localStorage
   */
  const loadSavedDataset = useCallback(() => {
    try {
      const saved = localStorage.getItem('dataExplorerDataset');
      if (saved) {
        const { data: savedData, fileName: savedFileName } = JSON.parse(saved);
        setData(savedData);
        setOriginalData(savedData);
        setFileName(savedFileName);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Erreur lors du chargement :', err);
      return false;
    }
  }, []);

  return {
    data,
    originalData,
    fileName,
    isLoading,
    error,
    analysis,
    filters,
    loadFile,
    clearDataset,
    applyFilters,
    getChartData,
    saveDataset,
    loadSavedDataset,
  };
};
