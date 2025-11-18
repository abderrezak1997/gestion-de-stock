export default {
  // General
  appName: 'Gestion de Stock',
  
  // Navigation
  dashboard: 'Tableau de bord',
  products: 'Produits',
  categories: 'Catégories',
  suppliers: 'Fournisseurs',
  clients: 'Clients',
  movements: 'Mouvements',
  reports: 'Rapports',
  settings: 'Paramètres',
  
  // Actions
  add: 'Ajouter',
  edit: 'Modifier',
  delete: 'Supprimer',
  save: 'Enregistrer',
  cancel: 'Annuler',
  search: 'Rechercher',
  filter: 'Filtrer',
  
  // Product related
  productName: 'Nom du produit',
  productDescription: 'Description',
  productCategory: 'Catégorie',
  productSupplier: 'Fournisseur',
  productPrice: 'Prix unitaire',
  productQuantity: 'Quantité',
  productMinQuantity: 'Quantité minimum',
  productAddNew: 'Nouveau produit',
  productEdit: 'Modifier le produit',
  productDetails: 'Détails du produit',
  productInStock: 'En stock',
  productLowStock: 'Stock bas',
  
  // Category related
  categoryName: 'Nom de catégorie',
  categoryDescription: 'Description',
  categoryColor: 'Couleur',
  categoryAddNew: 'Nouvelle catégorie',
  categoryEdit: 'Modifier la catégorie',
  
  // Supplier related
  supplierName: 'Nom du fournisseur',
  supplierContact: 'Contact',
  supplierEmail: 'Email',
  supplierPhone: 'Téléphone',
  supplierAddress: 'Adresse',
  supplierAddNew: 'Nouveau fournisseur',
  supplierEdit: 'Modifier le fournisseur',
  
  // Client related
  clientName: 'Nom du client',
  clientCompany: 'Entreprise',
  clientEmail: 'Email',
  clientPhone: 'Téléphone',
  clientAddress: 'Adresse',
  clientCity: 'Ville',
  clientAddNew: 'Nouveau client',
  clientEdit: 'Modifier le client',
  
  // Movement related
  movementType: 'Type de mouvement',
  movementProduct: 'Produit',
  movementQuantity: 'Quantité',
  movementReason: 'Motif',
  movementDate: 'Date',
  movementUser: 'Utilisateur',
  movementIn: 'Entrée en stock',
  movementOut: 'Sortie de stock',
  movementAddNew: 'Nouveau mouvement',
  movementSupplier: 'Fournisseur',
  movementClient: 'Client',
  movementAll: 'Tous',
  movementEntries: 'Entrées',
  movementExits: 'Sorties',
  selectProduct: 'Sélectionner un produit',
  selectSupplier: 'Sélectionner un fournisseur',
  selectClient: 'Sélectionner un client',
  stock: 'Stock',
  
  // Messages
  successfulSave: 'Enregistré avec succès',
  successfulDelete: 'Supprimé avec succès',
  successfulUpdate: 'Mis à jour avec succès',
  confirmDelete: 'Êtes-vous sûr de vouloir supprimer cet élément ?',
  fillRequired: 'Veuillez remplir tous les champs obligatoires',
  selectClientRequired: 'Veuillez sélectionner un client pour une sortie de stock',
  selectSupplierRequired: 'Veuillez sélectionner un fournisseur pour une entrée en stock',
  errorLoading: 'Erreur lors du chargement des données',
  errorSaving: 'Erreur lors de l\'enregistrement',
  
  // Language
  language: 'Langue',
  languageFrench: 'Français',
  languageArabic: 'Arabe',
  
  // Authentication
  login: 'Connexion',
  logout: 'Déconnexion',
  username: 'Nom d\'utilisateur',
  password: 'Mot de passe',
  rememberMe: 'Se souvenir de moi',
  forgotPassword: 'Mot de passe oublié?',
  loginSuccess: 'Connexion réussie',
  logoutSuccess: 'Déconnexion réussie',
  invalidCredentials: 'Nom d\'utilisateur ou mot de passe invalide',
  loginError: 'Une erreur s\'est produite lors de la connexion',
  loginToAccessDashboard: 'Connectez-vous pour accéder au tableau de bord',
  enterUsername: 'Entrez votre nom d\'utilisateur',
  enterPassword: 'Entrez votre mot de passe',
  
  // Data Backup & Restore
  dataManagement: 'Gestion des données',
  exportData: 'Exporter les données',
  importData: 'Importer les données',
  backupData: 'Sauvegarder',
  restoreData: 'Restaurer',
  resetData: 'Supprimer toutes les données',
  dataExported: 'Données exportées avec succès',
  dataImported: 'Données importées avec succès',
  dataDeleted: 'Toutes les données ont été supprimées',
  dataExportError: 'Erreur lors de l\'exportation des données',
  dataImportError: 'Erreur lors de l\'importation des données',
  dataDeleteError: 'Erreur lors de la suppression des données',
  selectFileToImport: 'Sélectionner un fichier à importer',
  importConfirm: 'Les données actuelles seront remplacées. Êtes-vous sûr?',
  deleteConfirm: 'Toutes les données du système seront supprimées. Cette action est irréversible. Êtes-vous sûr?',
  confirm: 'Confirmer',
  
  // Dashboard
  totalProducts: 'Total des produits',
  stockValue: 'Valeur du stock',
  lowStock: 'Stock bas',
  totalCategories: 'Total des catégories',
  totalSuppliers: 'Total des fournisseurs',
  totalClients: 'Total des clients',
  recentMovements: 'Mouvements récents',
  stockTrend: 'Tendance du stock',
  categoryDistribution: 'Distribution des catégories',
  
  // Reports
  reportsAndStatistics: 'Rapports et Statistiques',
  comprehensiveAnalysis: 'Analyse complète des données de stock',
  exportReport: 'Exporter le rapport',
  fromDate: 'Du',
  toDate: 'Au',
  totalStockValue: 'Valeur totale du stock',
  totalIn: 'Total des entrées',
  totalOut: 'Total des sorties',
  monthlyMovements: 'Mouvements mensuels',
  topProducts: 'Meilleurs produits',
  topProductsDetailed: 'Meilleurs produits détaillés',
  valueDistributionByCategory: 'Distribution de la valeur par catégorie',
  quantity: 'Quantité',
  totalValue: 'Valeur totale',
  noDataToDisplay: 'Aucune donnée à afficher',
  noRecentMovements: 'Aucun mouvement récent',
  reportExportedSuccessfully: 'Rapport exporté avec succès',
  
  // Movement types
  movementAdjustment: 'Ajustement',
  movementTypeIn: 'Entrée',
  movementTypeOut: 'Sortie',
  
  // Common
  loading: 'Chargement...',
  failedToLoadData: 'Échec du chargement des données',
  overview: 'Aperçu',
  activity: 'Activité',
  
  // Settings
  cloudDatabase: 'Base de données cloud (Supabase)',
  connectedToSupabase: 'Connecté à Supabase',
  appNowWorksDirectly: 'L\'application fonctionne maintenant directement avec la base de données cloud.',
  allDataSavedInCloud: 'Toutes les données sauvegardées dans le cloud',
  automaticBackup: 'Sauvegarde automatique',
  unlimitedStorage: 'Stockage illimité',
  advancedSecurity: 'Sécurité avancée',
  
  // Units and currency
  currency: 'DA',
  piece: 'pièce',
  pieces: 'pièces',
  
  // Form fields and labels
  fieldName: 'Nom',
  fieldDescription: 'Description',
  fieldCategory: 'Catégorie',
  fieldSupplier: 'Fournisseur',
  fieldQuantity: 'Quantité',
  sellingPrice: 'Prix de vente',
  unitPrice: 'Prix unitaire',
  barcode: 'Code à barres',
  imageUrl: 'URL de l\'image',
  email: 'Email',
  phone: 'Téléphone',
  address: 'Adresse',
  company: 'Entreprise',
  city: 'Ville',
  color: 'Couleur',
  contact: 'Contact',
  reason: 'Motif',
  notes: 'Notes',
  date: 'Date',
  user: 'Utilisateur',
  
  // Modal titles
  addNewProduct: 'Ajouter un nouveau produit',
  editProduct: 'Modifier le produit',
  addNewCategory: 'Ajouter une nouvelle catégorie',
  editCategory: 'Modifier la catégorie',
  addNewSupplier: 'Ajouter un nouveau fournisseur',
  editSupplier: 'Modifier le fournisseur',
  addNewClient: 'Ajouter un nouveau client',
  editClient: 'Modifier le client',
  addNewMovement: 'Ajouter un nouveau mouvement',
  
  // Placeholders
  enterProductName: 'Entrez le nom du produit',
  enterDescription: 'Entrez la description',
  enterCategory: 'Entrez la catégorie',
  enterSupplier: 'Entrez le fournisseur',
  enterQuantity: 'Entrez la quantité',
  enterPrice: 'Entrez le prix',
  enterEmail: 'Entrez l\'email',
  enterPhone: 'Entrez le téléphone',
  enterAddress: 'Entrez l\'adresse',
  
  // Required field indicator
  required: 'Obligatoire',
  
  // Buttons
  buttonAdd: 'Ajouter',
  buttonUpdate: 'Mettre à jour',
  buttonSave: 'Enregistrer',
  buttonDelete: 'Supprimer',
  buttonEdit: 'Modifier',
  buttonClose: 'Fermer',
  
  // Empty state messages
  noSuppliersAvailable: 'Aucun fournisseur disponible',
  noClientsAvailable: 'Aucun client disponible',
  noCategoriesAvailable: 'Aucune catégorie disponible',
  noProductsAvailable: 'Aucun produit disponible',
  noMovementsAvailable: 'Aucun mouvement de stock disponible',
  
  // Search suggestions
  tryDifferentSearchOrAdd: 'Essayez une recherche différente ou ajoutez de nouveaux éléments',
  
  // Additional form labels
  // productMinQuantity: 'Quantité minimum', // dupliqué avec productMinQuantity dans la section produits
  // movementProduct: 'Produit', // dupliqué avec movementProduct dans la section mouvements
  
  // Specific placeholders
  enterSupplierName: 'Entrez le nom du fournisseur',
  enterClientName: 'Entrez le nom du client',
  
  // Movement form
  // selectProduct: 'Sélectionnez le produit', // dupliqué avec selectProduct dans la section mouvements
  currentStock: 'Stock actuel',
  // movementType: 'Type de mouvement', // dupliqué avec movementType dans la section mouvements
  addStock: 'Ajouter au stock',
  removeStock: 'Retirer du stock',
  adjustStock: 'Ajuster le stock',
  client: 'Client',
  selectClientOptional: 'Sélectionnez le client (optionnel)',
  selectSupplierOptional: 'Sélectionnez le fournisseur (optionnel)',
  // movementReason: 'Motif du mouvement...', // dupliqué avec movementReason dans la section mouvements
  additionalNotes: 'Notes supplémentaires...',
  addMovement: 'Ajouter le mouvement',
  
  // Movement page
  // movements: 'Mouvements de stock', // dupliqué avec movements dans la navigation
  // movementAddNew: 'Nouveau mouvement', // dupliqué avec movementAddNew dans la section mouvements
  all: 'Tout',
  amount: 'Montant',
  addMovementsToTrack: 'Ajoutez des mouvements pour suivre les changements de stock',
  
  // Stock trend
  // stockTrend: 'Tendance du stock', // dupliqué avec stockTrend dans la section tableau de bord
  
  // Additional messages
  addCategoriesMessage: 'Ajoutez des catégories pour mieux organiser vos produits',
  
  // Table view
  status: 'Statut',
  actions: 'Actions',
  available: 'Disponible',
  lowStockWarning: 'Stock faible',
  // barcode: 'Code-barres', // dupliqué avec barcode dans les champs de formulaire
  
  // Dropdown selections
  selectCategory: 'Sélectionnez une catégorie',
  // selectSupplier: 'Sélectionnez un fournisseur' // dupliqué avec selectSupplier dans la section mouvements
};
