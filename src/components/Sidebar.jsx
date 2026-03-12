import { Upload, BarChart3, Filter, Database, Moon, Sun, Save, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Composant Sidebar - Navigation latérale
 */
const Sidebar = ({ 
  activeView, 
  setActiveView, 
  hasData, 
  onSave, 
  darkMode, 
  setDarkMode,
  onClear,
  isOpen,
  onToggle
}) => {
  // Éléments du menu de navigation
  const menuItems = [
    { id: 'upload', label: 'Importer un fichier', icon: Upload },
    { id: 'charts', label: 'Graphiques', icon: BarChart3 },
    { id: 'filters', label: 'Filtres', icon: Filter },
    { id: 'data', label: 'Informations', icon: Database },
  ];

  return (
    <aside className={`sidebar ${isOpen ? '' : 'collapsed'}`}>
      {/* Bouton de fermeture/ouverture */}
      <button 
        className="sidebar-toggle"
        onClick={onToggle}
        title={isOpen ? 'Fermer la barre latérale' : 'Ouvrir la barre latérale'}
      >
        {isOpen ? <ChevronLeft /> : <ChevronRight />}
      </button>

      {isOpen && (
        <>
          {/* Logo de l'application */}
          <div className="sidebar-header">
            <div className="sidebar-logo">
              <div className="sidebar-logo-icon">
                <BarChart3 />
              </div>
              <div>
                <div className="sidebar-logo-text">Data Explorer</div>
                <div className="sidebar-logo-subtitle">Tableau de bord</div>
              </div>
            </div>
          </div>

          {/* Navigation principale */}
          <nav className="sidebar-nav">
            <ul style={{ listStyle: 'none' }}>
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => setActiveView(item.id)}
                      className={`nav-item ${isActive ? 'active' : ''}`}
                    >
                      <Icon />
                      <span>{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Actions (sauvegarde, effacement, mode sombre) */}
          <div className="sidebar-actions">
            {hasData && (
              <>
                <button
                  onClick={onSave}
                  className="nav-item"
                >
                  <Save />
                  <span>Sauvegarder</span>
                </button>
                <button
                  onClick={onClear}
                  className="nav-item"
                  style={{ color: 'var(--danger)' }}
                >
                  <Trash2 />
                  <span>Effacer tout</span>
                </button>
              </>
            )}
            
            {/* Bouton de changement de thème */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="nav-item"
            >
              {darkMode ? <Sun /> : <Moon />}
              <span>{darkMode ? 'Mode clair' : 'Mode sombre'}</span>
            </button>
          </div>

          {/* Version de l'application */}
          <div className="sidebar-footer">
            Data Explorer v1.0
          </div>
        </>
      )}
    </aside>
  );
};

export default Sidebar;
