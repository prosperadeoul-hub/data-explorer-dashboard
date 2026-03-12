import { Database, Columns, Hash, Tags } from 'lucide-react';

/**
 * Composant StatsCards - Affichage des statistiques du dataset
 */
const StatsCards = ({ analysis }) => {
  // Définition des statistiques à afficher
  const stats = [
    {
      label: 'Nombre de lignes',
      value: analysis.rowCount.toLocaleString(),
      icon: Database,
      color: 'blue',
    },
    {
      label: 'Nombre de colonnes',
      value: analysis.columns.length,
      icon: Columns,
      color: 'amber',
    },
    {
      label: 'Variables numériques',
      value: analysis.numericColumns.length,
      icon: Hash,
      color: 'green',
    },
    {
      label: 'Variables catégorielles',
      value: analysis.categoricalColumns.length,
      icon: Tags,
      color: 'red',
    },
  ];

  return (
    <div className="stats-grid">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div className="stat-card" key={index}>
            <div className="stat-card-header">
              <div>
                <p className="stat-card-label">{stat.label}</p>
                <p className="stat-card-value">{stat.value}</p>
              </div>
              <div className={`stat-card-icon ${stat.color}`}>
                <Icon />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCards;
