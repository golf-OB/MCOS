/**
 * CognitiveEventBus - Barramento de Eventos Unificado do Organismo Cognitivo
 * Padrão Pub/Sub desacoplado para integração entre Validator, Compiler, Runtime, Simulator, Graph e Telemetry.
 */
class CognitiveEventBus {
  constructor() {
    this.listeners = new Map();
    this.history = [];
    this.maxHistory = 100;
  }

  /**
   * Inscreve um ouvinte para um tipo específico de evento ou '*' para todos.
   */
  subscribe(eventType, callback) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType).add(callback);

    // Retorna função de cancelamento de inscrição
    return () => {
      const set = this.listeners.get(eventType);
      if (set) {
        set.delete(callback);
      }
    };
  }

  /**
   * Publica um evento no barramento.
   */
  publish(event) {
    const fullEvent = {
      simulation_id: event.simulation_id || 'LIVE-001',
      event_id: event.event_id || `EVT-${Math.floor(1000 + Math.random() * 9000)}`,
      type: event.type || 'info',
      source: event.source || 'WorkbenchBus',
      target: event.target || 'GLOBAL',
      status: event.status || 'info',
      payload: event.payload || {},
      timestamp: event.timestamp || new Date().toISOString()
    };

    this.history.unshift(fullEvent);
    if (this.history.length > this.maxHistory) {
      this.history.pop();
    }

    // Notifica ouvintes específicos
    if (this.listeners.has(fullEvent.type)) {
      this.listeners.get(fullEvent.type).forEach(cb => {
        try { cb(fullEvent); } catch (err) { console.error('Erro em listener do EventBus:', err); }
      });
    }

    // Notifica ouvintes globais '*'
    if (this.listeners.has('*')) {
      this.listeners.get('*').forEach(cb => {
        try { cb(fullEvent); } catch (err) { console.error('Erro em listener global do EventBus:', err); }
      });
    }
  }

  /**
   * Retorna os últimos N eventos gravados.
   */
  getHistory(limit = 20) {
    return this.history.slice(0, limit);
  }

  /**
   * Limpa o histórico de eventos.
   */
  clearHistory() {
    this.history = [];
  }
}

// Instância global canônica do Barramento
window.cognitiveEventBus = new CognitiveEventBus();
