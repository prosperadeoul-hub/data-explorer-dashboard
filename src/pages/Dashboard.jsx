import { useState, useEffect } from 'react';
import { BarChart3, Filter, Database } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import UploadDataset from '../components/UploadDataset';
import ChartBuilder from '../components/ChartBuilder';
import DataTable from '../components/DataTable';
import Filters from '../components/Filters';
import StatsCards from '../components/StatsCards';
import { useDataset } from '../hooks/useDataset';

/**
 * Page Dashboard - Vue principale de l'application
 */
const Dashboard = () => {
  // État de la vue active
  const [activeView, setActiveView] = useState('upload');
  // État du mode sombre
  const [darkMode, setDarkMode] = useState(false);
  // État de la barre latérale (ouverte/fermée)
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Utilisation du hook de gestion des données
  const {
    data,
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
  } = useDataset();

  // Chargement des données sauvegardées au démarrage
  useEffect(() => {
    loadSavedDataset();
  }, [loadSavedDataset]);

  // Basculement du mode sombre
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Gestionnaire de sauvegarde
  const handleSave = () => {
    const success = saveDataset();
    if (success) {
      alert('Données sauvegardées avec succès !');
    } else {
      alert('Échec de la sauvegarde des données');
    }
  };

  // Détermine si les statistiques doivent être affichées
  const showStats = data.length > 0 && (activeView === 'charts' || activeView === 'data');

  // Fonction de rendu du contenu selon la vue active
  const renderContent = () => {
    switch (activeView) {
      case 'upload':
        return (
          <UploadDataset
            onFileLoad={loadFile}
            isLoading={isLoading}
            error={error}
            data={data}
            analysis={analysis}
            fileName={fileName}
          />
        );

      case 'charts':
        if (data.length === 0) {
          return (
            <div className="page-container">
              <div className="card">
                <div className="empty-state">
                  <BarChart3 style={{ width: 48, height: 48 }} />
                  <p className="empty-state-text">Veuillez d'abord importer un fichier pour créer des graphiques.</p>
                </div>
              </div>
            </div>
          );
        }
        return (
          <ChartBuilder
            data={data}
            analysis={analysis}
            getChartData={getChartData}
          />
        );

      case 'filters':
        if (data.length === 0) {
          return (
            <div className="page-container">
              <div className="card">
                <div className="empty-state">
                  <Filter style={{ width: 48, height: 48 }} />
                  <p className="empty-state-text">Veuillez d'abord importer un fichier pour appliquer des filtres.</p>
                </div>
              </div>
            </div>
          );
        }
        return (
          <Filters
            data={data}
            analysis={analysis}
            onApplyFilters={applyFilters}
            filters={filters}
          />
        );

      case 'data':
        if (data.length === 0) {
          return (
            <div className="page-container">
              <div className="card">
                <div className="empty-state">
                  <Database style={{ width: 48, height: 48 }} />
                  <p className="empty-state-text">Veuillez d'abord importer un fichier pour voir les données.</p>
                </div>
              </div>
            </div>
          );
        }
        return (
          <DataTable
            data={data}
            analysis={analysis}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      {/* Barre latérale */}
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        hasData={data.length > 0}
        onSave={handleSave}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onClear={clearDataset}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Contenu principal */}
      <main className={`main-content ${sidebarOpen ? '' : 'expanded'}`}>
        {/* Cartes de statistiques */}
        {showStats && (
          <div style={{ padding: '32px 32px 0' }}>
            <StatsCards analysis={analysis} />
          </div>
        )}

        {/* Contenu dynamique */}
        {renderContent()}
      </main>
    </div>
  );
};

export default Dashboard;
