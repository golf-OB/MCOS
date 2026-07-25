/**
 * ValidationSimulator - Live Validation Simulator v0.1
 * Simula a execução do pipeline de validação através da emissão de eventos estruturados no CognitiveEventBus.
 */
class ValidationSimulator {
  constructor(eventBus) {
    this.bus = eventBus;
    this.state = 'idle'; // idle | validating_structure | validating_knowledge | completed | failed
    this.speed = 1.0;
    this.timer = null;
    this.currentSimulationId = null;
    this.stepIndex = 0;
    this.scenario = 'valid'; // valid | circular | orphan | contradiction
  }

  setSpeed(speedVal) {
    this.speed = speedVal;
  }

  setScenario(scenarioName) {
    this.scenario = scenarioName;
  }

  startSimulation() {
    if (this.state !== 'idle' && this.state !== 'completed' && this.state !== 'failed') return;

    this.currentSimulationId = `SIM-${Math.floor(1000 + Math.random() * 9000)}`;
    this.state = 'preparing';
    this.stepIndex = 0;

    this.bus.publish({
      simulation_id: this.currentSimulationId,
      type: 'simulation.started',
      source: 'ValidationSimulator',
      target: 'SYSTEM',
      status: 'info',
      payload: { scenario: this.scenario, speed: this.speed }
    });

    this.runNextStep();
  }

  pauseSimulation() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  cancelSimulation() {
    this.pauseSimulation();
    if (this.currentSimulationId) {
      this.bus.publish({
        simulation_id: this.currentSimulationId,
        type: 'simulation.failed',
        source: 'ValidationSimulator',
        target: 'SYSTEM',
        status: 'warning',
        payload: { reason: 'Cancelado pelo usuário' }
      });
    }
    this.state = 'idle';
  }

  runNextStep() {
    const delay = Math.max(200, 1000 / this.speed);

    this.timer = setTimeout(() => {
      const targetNodes = ['DOC_SOUL', 'DOC_LEIS', 'DOC_ENVIRONMENT', 'DOC_DNA', 'DOC_UNIVERSAL_COGNITIVE_MODEL', 'DOC_CONSCIOUSNESS', 'DOC_EPISTEMOLOGY', 'DOC_GENESIS', 'DOC_MEMORY'];
      const targetNode = targetNodes[this.stepIndex % targetNodes.length];

      if (this.stepIndex === 0) {
        this.state = 'validating_structure';
        this.bus.publish({
          simulation_id: this.currentSimulationId,
          type: 'validator.node_checked',
          source: 'validate_structure.py',
          target: targetNode,
          status: 'success',
          payload: { message: `Verificando integridade física de ${targetNode}...` }
        });
      } else if (this.stepIndex === 1) {
        this.state = 'validating_knowledge';
        this.bus.publish({
          simulation_id: this.currentSimulationId,
          type: 'validator.dependency_checked',
          source: 'validate_ontology.py',
          target: targetNode,
          status: 'success',
          payload: { message: `Verificando contratos de dependência em ${targetNode}...` }
        });
      } else if (this.stepIndex === 2 && this.scenario === 'circular') {
        this.state = 'failed';
        this.bus.publish({
          simulation_id: this.currentSimulationId,
          type: 'validator.circular_dependency_detected',
          source: 'validate_ontology.py',
          target: 'DOC_CONSCIOUSNESS',
          status: 'error',
          payload: { message: 'ALERTA: Dependência circular detectada entre CONSCIOUSNESS <-> EPISTEMOLOGY' }
        });
        this.bus.publish({
          simulation_id: this.currentSimulationId,
          type: 'simulation.failed',
          source: 'ValidationSimulator',
          target: 'SYSTEM',
          status: 'error',
          payload: { reason: 'Falha na Validação: Dependência Circular' }
        });
        return;
      } else if (this.stepIndex === 2 && this.scenario === 'contradiction') {
        this.state = 'failed';
        this.bus.publish({
          simulation_id: this.currentSimulationId,
          type: 'validator.contradiction_detected',
          source: 'validate_epistemology.py',
          target: 'DOC_LEIS',
          status: 'error',
          payload: { message: 'ALERTA: Contradição epistemológica detectada na ontologia LEIS v0.1' }
        });
        this.bus.publish({
          simulation_id: this.currentSimulationId,
          type: 'simulation.failed',
          source: 'ValidationSimulator',
          target: 'SYSTEM',
          status: 'error',
          payload: { reason: 'Falha na Validação: Contradição Epistemológica' }
        });
        return;
      } else if (this.stepIndex < 5) {
        this.bus.publish({
          simulation_id: this.currentSimulationId,
          type: 'validator.node_checked',
          source: 'validate_ontology.py',
          target: targetNode,
          status: 'success',
          payload: { message: `Validação concluída para ${targetNode}. Conforme.` }
        });
      } else {
        this.state = 'completed';
        this.bus.publish({
          simulation_id: this.currentSimulationId,
          type: 'simulation.completed',
          source: 'ValidationSimulator',
          target: 'SYSTEM',
          status: 'success',
          payload: { message: 'Pipeline de Validação concluído com 100% de sucesso.' }
        });
        return;
      }

      this.stepIndex++;
      this.runNextStep();
    }, delay);
  }
}

window.validationSimulator = new ValidationSimulator(window.cognitiveEventBus);
