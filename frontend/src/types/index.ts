export interface User {
  id: number
  email: string
  nom_complet?: string
  role: 'administrateur' | 'utilisateur'
  is_active: boolean
  date_creation: string
  derniere_connexion?: string
}

export interface BaseMetadata {
  createur: string
  derniere_modification_par: string
  membres: string[]
  date_creation: string
  date_derniere_modification: string
}

export interface AgentOperationnel extends BaseMetadata {
  id: string
  nom: string
  description: string
  etat: 'Non publié' | 'Publié'
  date_execution?: string
  statut: 'En attente' | 'En cours' | 'Terminé'
}

export interface AgentConversationnel extends BaseMetadata {
  id: string
  nom: string
  description: string
  etat: 'Non publié' | 'Publié'
}

export interface Connaissance extends BaseMetadata {
  id: string
  nom: string
  type: 'Texte' | 'Fichier' | 'Lien base de données'
  contenu?: string
  fichier_path?: string
  lien_bdd?: string
  description: string
}

export interface PointTerminaison extends BaseMetadata {
  id: string
  nom: string
  url: string
  methode: 'GET' | 'POST' | 'PUT' | 'DELETE'
  capacites: string
  cle_authentification?: string
}

export interface Planification extends BaseMetadata {
  id: string
  nom: string
  agent_operationnel_id?: string
  date_heure_debut: string
  frequence: 'Une seule fois' | 'Quotidien' | 'Hebdomadaire' | 'Mensuel' | 'CRON'
  statut: 'Actif' | 'Inactif'
  derniere_execution?: string
  prochaine_execution?: string
}

export interface EspaceTravail extends BaseMetadata {
  id: string
  nom: string
  description: string
}

export interface FluxTravail extends BaseMetadata {
  id: string
  nom: string
  description: string
}

export interface Configuration {
  id: string
  modele_ia: string
  cle_api: string
  prompt_systeme: string
  temperature: number
  tokens_maximum: number
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp?: string
}

export interface ChatResult {
  type: 'text' | 'chart' | 'table' | 'file' | 'url' | 'action' | 'plan'
  content: any
  title?: string
  expanded?: boolean
}