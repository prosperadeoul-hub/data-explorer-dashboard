# Data Explorer Dashboard

Une application web professionnelle de visualisation de données, similaire à une version simplifiée d'outils comme Tableau ou Microsoft Power BI.

## Fonctionnalités

### 1. Import de fichiers CSV
- Glisser-déposer ou cliquer pour importer un fichier CSV
- Analyse automatique des colonnes
- Aperçu des données après import

### 2. Analyse automatique du dataset
L'application détecte automatiquement le type de chaque colonne :
- **Nombre** : Colonnes avec des valeurs numériques
- **Catégorie** : Colonnes avec un nombre limité de valeurs uniques
- **Date** : Colonnes contenant des dates
- **Texte** : Colonnes avec du texte libre

### 3. Création de graphiques dynamiques
Types de graphiques disponibles :
- Graphique à barres (Bar Chart)
- Graphique linéaire (Line Chart)
- Nuage de points (Scatter Plot)
- Graphique circulaire (Pie Chart)
- Histogramme

Options disponibles :
- Choix de la colonne pour l'axe X
- Choix de la colonne pour l'axe Y
- Type d'agrégation : Somme, Moyenne, Nombre, Minimum, Maximum
- Export des graphiques en PNG

### 4. Table des données
- Affichage paginé des données
- Tri des colonnes
- Recherche dans toutes les colonnes
- Export en CSV

### 5. Filtres

Le système de filtres permet de affiner les données affichées selon vos critères.

#### 5.1 Création de filtres personnalisés
Dans la section "Créer des filtres", vous pouvez ajouter plusieurs filtres :

1. **Sélection de colonne** : Choisissez une colonne du dataset dans la liste déroulante
2. **Type de filtre** : Le type de filtre varie selon le type de colonne :
   - **Pour les textes** :
     - "Égal à" : Filtre les valeurs exactement identiques
     - "Contient" : Filtre les valeurs contenant le texte spécifié
   - **Pour les nombres** :
     - "Égal à" : Filtre les valeurs exactement identiques
     - "Supérieur à" : Filtre les valeurs strictement supérieures
     - "Inférieur à" : Filtre les valeurs strictement inférieures
     - "Supérieur ou égal" : Filtre les valeurs supérieures ou égales
     - "Inférieur ou égal" : Filtre les valeurs inférieures ou égales
     - "Entre" : Filtre les valeurs dans un intervalle (saisir "min, max")
   - **Pour les catégories** :
     - "Égal à" : Filtre les valeurs exactement identiques
     - "Un de" : Filtre les valeurs présentes dans une liste
3. **Valeur** : Entrez la valeur de filtrage ou sélectionnez-la dans la liste
4. Cliquez sur "Ajouter un filtre" pour ajouter un nouveau filtre
5. Cliquez sur "Appliquer les filtres" pour mettre à jour les données

#### 5.2 Filtres rapides (Quick Filters)
Pour les colonnes catégorielles (colonnes avec un nombre limité de valeurs uniques), des boutons de filtres rapides sont affichés automatiquement sous la section "Filtres rapides". Cliquez simplement sur une valeur pour filtrer instantanément les données.

#### 5.3 Gestion des filtres
- **Compteur de filtres** : Le nombre de filtres actifs est affiché à côté du titre "Filtres"
- **Effacer les filtres** : Cliquez sur "Tout effacer" pour réinitialiser tous les filtres
- **Supprimer un filtre** : Cliquez sur l'icône de corbeille pour supprimer un filtre spécifique

#### 5.4 Logique de filtrage
- Les filtres utilisent une logique "ET" (AND) : toutes les conditions doivent être satisfaites pour qu'une ligne soit affichée
- Par exemple, si vous avez "Ville = Paris" ET "Age > 30", seules les lignes respectant les deux conditions seront affichées
- Les données filtrées sont automatiquement reflétées dans :
  - La table de données
  - Les graphiques
  - Les statistiques

### 6. Statistiques automatiques
Cartes affichant :
- Nombre de lignes
- Nombre de colonnes
- Variables numériques
- Variables catégorielles

### Fonctionnalités bonus
- Mode sombre
- Sauvegarde du dataset dans localStorage
- Interface responsive

## Installation

```bash
# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev

# Construire pour la production
npm run build
```

## Technologies utilisées

- **React** - Framework frontend
- **Recharts** - Librairie de graphiques
- **PapaParse** - Parser CSV
- **Lucide React** - Icônes
- **CSS pur** - Style (sans Tailwind)

## Structure du projet

```
src/
├── components/
│   ├── Sidebar.jsx        # Navigation latérale
│   ├── UploadDataset.jsx # Import de fichiers CSV
│   ├── ChartBuilder.jsx  # Créateur de graphiques
│   ├── DataTable.jsx     # Table de données
│   ├── Filters.jsx       # Système de filtres
│   └── StatsCards.jsx    # Cartes de statistiques
├── hooks/
│   └── useDataset.js     # Hook de gestion des données
├── pages/
│   └── Dashboard.jsx     # Page principale
├── utils/
│   ├── analyzeDataset.js # Fonctions d'analyse
│   └── chartUtils.js     # Utilitaires graphiques
├── App.jsx
└── index.css             # Styles CSS
```

## Palette de couleurs

| Couleur | Code | Usage |
|---------|------|-------|
| Primary | #2563EB | Boutons, liens, accents |
| Background | #F8FAFC | Fond de la page |
| Card | #FFFFFF | Cartes et contenants |
| Border | #E2E8F0 | Bordures |
| Text | #0F172A | Texte principal |
| Success | #22C55E | Indicateurs de succès |
| Warning | #F59E0B | Avertissements |
| Danger | #EF4444 | Erreurs |
