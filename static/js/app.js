// Application JavaScript pour DSPy Agent Manager

// Variables globales
let currentSessionId = null;
let isLoading = false;

// Initialisation de l'application
document.addEventListener('DOMContentLoaded', function() {
    // Générer un nouvel ID de session
    currentSessionId = generateSessionId();
    
    // Charger les données initiales
    loadAgentsStatus();
    loadMetrics();
    loadConversations();
    
    // Actualiser périodiquement les données
    setInterval(loadAgentsStatus, 5000);
    setInterval(loadMetrics, 10000);
});

// Utilitaires
function generateSessionId() {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleString('fr-FR');
}

function showLoading(elementId) {
    const element = document.getElementById(elementId);
    element.innerHTML = `
        <div class="text-center">
            <div class="spinner-border spinner-border-sm" role="status"></div>
            <span class="ms-2">Chargement...</span>
        </div>
    `;
}

function showError(elementId, message) {
    const element = document.getElementById(elementId);
    element.innerHTML = `
        <div class="alert alert-danger">
            <i class="fas fa-exclamation-triangle me-2"></i>
            ${message}
        </div>
    `;
}

// Gestion du chat
function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}

async function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    
    if (!message || isLoading) return;
    
    // Ajouter le message utilisateur à l'interface
    addChatMessage('user', message);
    input.value = '';
    
    // Afficher le loading
    isLoading = true;
    addChatMessage('assistant', 'Traitement en cours...', null, 'loading-message');
    
    try {
        const response = await fetch('/api/v1/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: message,
                session_id: currentSessionId
            })
        });
        
        if (!response.ok) {
            throw new Error('Erreur lors de l\'envoi du message');
        }
        
        const data = await response.json();
        
        // Supprimer le message de loading
        const loadingMessage = document.querySelector('.loading-message');
        if (loadingMessage) {
            loadingMessage.remove();
        }
        
        // Ajouter la réponse de l'agent
        addChatMessage('assistant', data.response, data.agent);
        
        // Actualiser les métriques
        loadMetrics();
        
    } catch (error) {
        console.error('Erreur:', error);
        
        // Supprimer le message de loading
        const loadingMessage = document.querySelector('.loading-message');
        if (loadingMessage) {
            loadingMessage.remove();
        }
        
        addChatMessage('assistant', 'Désolé, une erreur s\'est produite lors du traitement de votre demande.', 'error');
    }
    
    isLoading = false;
}

function addChatMessage(role, content, agent = null, className = '') {
    const chatMessages = document.getElementById('chat-messages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${role} fade-in ${className}`;
    
    let agentBadge = '';
    if (agent && agent !== 'error') {
        agentBadge = `<span class="agent-badge">${agent}</span>`;
    }
    
    messageDiv.innerHTML = `
        <div class="message-header">
            ${role === 'user' ? 'Vous' : 'Assistant'}${agentBadge}
        </div>
        <div class="message-content">${content}</div>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Gestion des workflows
async function startResearchWorkflow() {
    const topicInput = document.getElementById('research-topic');
    const topic = topicInput.value.trim();
    
    if (!topic) {
        alert('Veuillez saisir un sujet de recherche');
        return;
    }
    
    showLoading('workflow-results');
    
    try {
        const response = await fetch('/api/v1/workflow/research', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                topic: topic,
                session_id: currentSessionId
            })
        });
        
        if (!response.ok) {
            throw new Error('Erreur lors du démarrage du workflow');
        }
        
        const data = await response.json();
        displayWorkflowResults(data);
        
        // Vider le champ
        topicInput.value = '';
        
        // Actualiser les métriques
        loadMetrics();
        
    } catch (error) {
        console.error('Erreur:', error);
        showError('workflow-results', 'Erreur lors du démarrage du workflow de recherche');
    }
}

async function startCustomWorkflow() {
    const tasksInput = document.getElementById('custom-tasks');
    const tasksText = tasksInput.value.trim();
    
    if (!tasksText) {
        alert('Veuillez saisir les tâches en format JSON');
        return;
    }
    
    let tasks;
    try {
        tasks = JSON.parse(tasksText);
    } catch (error) {
        alert('Format JSON invalide');
        return;
    }
    
    showLoading('workflow-results');
    
    try {
        const response = await fetch('/api/v1/workflow/custom', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                tasks: tasks,
                session_id: currentSessionId
            })
        });
        
        if (!response.ok) {
            throw new Error('Erreur lors du démarrage du workflow');
        }
        
        const data = await response.json();
        displayWorkflowResults(data);
        
        // Vider le champ
        tasksInput.value = '';
        
        // Actualiser les métriques
        loadMetrics();
        
    } catch (error) {
        console.error('Erreur:', error);
        showError('workflow-results', 'Erreur lors du démarrage du workflow personnalisé');
    }
}

function displayWorkflowResults(data) {
    const container = document.getElementById('workflow-results');
    const results = data.results;
    
    if (!results || Object.keys(results).length === 0) {
        container.innerHTML = `
            <div class="alert alert-warning">
                <i class="fas fa-exclamation-triangle me-2"></i>
                Aucun résultat disponible pour ce workflow.
            </div>
        `;
        return;
    }
    
    let successRate = 0;
    if (data.results.summary) {
        successRate = data.results.summary.success_rate || 0;
    }
    
    let successRateClass = 'low';
    if (successRate >= 80) successRateClass = 'high';
    else if (successRate >= 50) successRateClass = 'medium';
    
    let html = `
        <div class="workflow-result fade-in">
            <div class="workflow-result-header">
                <i class="fas fa-clipboard-list me-2"></i>
                Workflow: ${data.workflow_id}
                <span class="float-end success-rate ${successRateClass}">
                    ${successRate.toFixed(1)}% de réussite
                </span>
            </div>
            <div class="workflow-result-body">
    `;
    
    // Parcourir les résultats des tâches
    Object.entries(results.results || results).forEach(([taskId, taskResult]) => {
        const statusClass = taskResult.status;
        const statusIcon = taskResult.status === 'completed' ? 'check-circle' : 
                          taskResult.status === 'failed' ? 'times-circle' : 'clock';
        
        html += `
            <div class="task-result ${statusClass}">
                <div class="task-title">
                    <i class="fas fa-${statusIcon} me-2"></i>
                    ${taskId}
                    <span class="task-agent float-end">${taskResult.agent}</span>
                </div>
                <div class="task-result-content">
                    ${taskResult.result || 'Aucun résultat'}
                </div>
            </div>
        `;
    });
    
    html += `
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

// Chargement des données
async function loadAgentsStatus() {
    try {
        const response = await fetch('/api/v1/agents/status');
        const data = await response.json();
        
        const container = document.getElementById('agents-status');
        let html = '';
        
        Object.entries(data).forEach(([agent, status]) => {
            const statusClass = status === 'idle' ? 'idle' : 'busy';
            const statusText = status === 'idle' ? 'Disponible' : 'Occupé';
            
            html += `
                <div class="agent-status ${statusClass}">
                    <span class="agent-status-name">${agent}</span>
                    <div>
                        <span class="agent-status-indicator"></span>
                        <small class="ms-2">${statusText}</small>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
        
    } catch (error) {
        console.error('Erreur lors du chargement du statut des agents:', error);
        showError('agents-status', 'Erreur de chargement');
    }
}

async function loadMetrics() {
    try {
        const response = await fetch('/api/v1/metrics');
        const data = await response.json();
        
        document.getElementById('tasks-completed').textContent = data.tasks_completed || 0;
        document.getElementById('tasks-failed').textContent = data.tasks_failed || 0;
        document.getElementById('avg-execution-time').textContent = 
            (data.average_execution_time || 0).toFixed(2) + 's';
        
    } catch (error) {
        console.error('Erreur lors du chargement des métriques:', error);
    }
}

async function loadConversations() {
    try {
        const response = await fetch('/api/v1/conversations?limit=5');
        const conversations = await response.json();
        
        const container = document.getElementById('conversations-list');
        
        if (conversations.length === 0) {
            container.innerHTML = `
                <div class="text-muted text-center">
                    <i class="fas fa-comments fa-3x mb-3"></i>
                    <p>Aucune conversation trouvée.</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        conversations.forEach(conv => {
            html += `
                <div class="conversation-item" onclick="viewConversation('${conv.id}')">
                    <div class="conversation-title">
                        ${conv.title || 'Conversation sans titre'}
                    </div>
                    <div class="conversation-meta">
                        Créée le ${formatDate(conv.created_at)} • 
                        Mise à jour le ${formatDate(conv.updated_at)}
                    </div>
                    <div class="conversation-stats">
                        <div class="conversation-stat">
                            <i class="fas fa-comments"></i>
                            <span>${conv.messages_count} messages</span>
                        </div>
                        <div class="conversation-stat">
                            <i class="fas fa-tasks"></i>
                            <span>${conv.tasks_count} tâches</span>
                        </div>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
        
    } catch (error) {
        console.error('Erreur lors du chargement des conversations:', error);
        showError('conversations-list', 'Erreur de chargement');
    }
}

async function viewConversation(conversationId) {
    try {
        const response = await fetch(`/api/v1/conversations/${conversationId}`);
        const conversation = await response.json();
        
        // Afficher les détails dans le modal
        const modalBody = document.getElementById('workflow-details');
        
        let html = `
            <h6>Conversation: ${conversation.title}</h6>
            <p class="text-muted">Session: ${conversation.session_id}</p>
            <hr>
            <h6>Messages (${conversation.messages.length}):</h6>
            <div class="chat-container mb-3">
        `;
        
        conversation.messages.forEach(message => {
            html += `
                <div class="chat-message ${message.role}">
                    <div class="message-header">
                        ${message.role === 'user' ? 'Utilisateur' : 'Assistant'}
                        ${message.agent_type ? `<span class="agent-badge">${message.agent_type}</span>` : ''}
                    </div>
                    <div class="message-content">${message.content}</div>
                </div>
            `;
        });
        
        html += `
            </div>
            <h6>Résultats des tâches (${conversation.task_results.length}):</h6>
        `;
        
        conversation.task_results.forEach(task => {
            html += `
                <div class="task-result ${task.status}">
                    <div class="task-title">
                        ${task.task_description}
                        <span class="task-agent float-end">${task.agent_role}</span>
                    </div>
                    <div class="task-result-content">
                        ${task.result || 'Aucun résultat'}
                    </div>
                </div>
            `;
        });
        
        modalBody.innerHTML = html;
        
        // Afficher le modal
        const modal = new bootstrap.Modal(document.getElementById('workflowModal'));
        modal.show();
        
    } catch (error) {
        console.error('Erreur lors du chargement de la conversation:', error);
        alert('Erreur lors du chargement de la conversation');
    }
}