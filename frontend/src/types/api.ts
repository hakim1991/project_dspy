// Types pour l'API

// Auth types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  confirm_password: string;
  nom_complet?: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export interface PasswordChange {
  current_password: string;
  new_password: string;
}

// Agent Opérationnel
export interface AgentOperationnelCreate {
  nom: string;
  description: string;
  etat?: 'Non publié' | 'Publié';
  status?: 'En attente' | 'En cours' | 'Terminé';
}

export interface AgentOperationnelUpdate extends Partial<AgentOperationnelCreate> {}

export interface AgentOperationnelResponse extends AgentOperationnelCreate {
  id: string;
  createur: string;
  date_creation: string;
  date_derniere_modification: string;
  derniere_modification_par: string;
  membres: string[];
  date_execution?: string;
}

export interface ChatRequest {
  message: string;
  attachments?: File[];
}

export interface ChatResponse {
  response: string;
  results?: any[];
  execution_id?: string;
}

// Agent Conversationnel
export interface AgentConversationnelCreate {
  nom: string;
  description: string;
  etat?: 'Non publié' | 'Publié';
}

export interface AgentConversationnelUpdate extends Partial<AgentConversationnelCreate> {}

export interface AgentConversationnelResponse extends AgentConversationnelCreate {
  id: string;
  createur: string;
  date_creation: string;
  date_derniere_modification: string;
  derniere_modification_par: string;
  membres: string[];
}

// Connaissance
export interface ConnaissanceCreate {
  nom: string;
  type: 'Texte' | 'Fichier' | 'Lien base de données';
  contenu?: string;
  fichier?: File;
  lien?: string;
  description: string;
}

export interface ConnaissanceUpdate extends Partial<ConnaissanceCreate> {}

export interface ConnaissanceResponse extends Omit<ConnaissanceCreate, 'fichier'> {
  id: string;
  createur: string;
  date_creation: string;
  date_derniere_modification: string;
  derniere_modification_par: string;
  membres: string[];
}

// Point de terminaison
export interface PointTerminaisonCreate {
  nom: string;
  url: string;
  methode: 'GET' | 'POST' | 'PUT' | 'DELETE';
  capacites: string;
  cle_authentification?: string;
}

export interface PointTerminaisonUpdate extends Partial<PointTerminaisonCreate> {}

export interface PointTerminaisonResponse extends PointTerminaisonCreate {
  id: string;
  createur: string;
  date_creation: string;
  date_derniere_modification: string;
  derniere_modification_par: string;
  membres: string[];
}

// Planification
export interface PlanificationCreate {
  nom: string;
  agent_operationnel_id: string;
  date_debut: string;
  frequence: 'Une seule fois' | 'Quotidien' | 'Hebdomadaire' | 'Mensuel' | 'CRON';
  expression_cron?: string;
  statut: 'Actif' | 'Inactif';
}

export interface PlanificationUpdate extends Partial<PlanificationCreate> {}

export interface PlanificationResponse extends PlanificationCreate {
  id: string;
  createur: string;
  date_creation: string;
  date_derniere_modification: string;
  derniere_modification_par: string;
  membres: string[];
  derniere_execution?: string;
  prochaine_execution?: string;
}

// Espace de travail
export interface EspaceTravailCreate {
  nom: string;
  description: string;
  abonnes: string[];
}

export interface EspaceTravailUpdate extends Partial<EspaceTravailCreate> {}

export interface EspaceTravailResponse extends EspaceTravailCreate {
  id: string;
  createur: string;
  date_creation: string;
  date_derniere_modification: string;
  derniere_modification_par: string;
  membres: string[];
  statut: string;
}

// Flux de travail
export interface FluxTravailCreate {
  nom: string;
  description: string;
  travailleurs: string[];
}

export interface FluxTravailUpdate extends Partial<FluxTravailCreate> {}

export interface FluxTravailResponse extends FluxTravailCreate {
  id: string;
  createur: string;
  date_creation: string;
  date_derniere_modification: string;
  derniere_modification_par: string;
  membres: string[];
  statut: string;
}

// Configuration
export interface ConfigurationUpdate {
  modele_ia?: string;
  cle_api?: string;
  prompt_systeme?: string;
  temperature?: number;
  tokens_maximum?: number;
}

export interface ConfigurationResponse extends ConfigurationUpdate {
  id: string;
}

// Réponses génériques
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ListResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ApiError {
  detail: string;
  status_code: number;
}