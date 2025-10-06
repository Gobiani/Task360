import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

enum CircuitState {
  CLOSED = 'CLOSED',
  OPEN = 'OPEN',
  HALF_OPEN = 'HALF_OPEN',
}

interface CircuitStats {
  state: CircuitState;
  failures: number;
  lastFailureTime?: number;
  nextAttemptTime?: number;
}

@Injectable()
export class CircuitBreakerService {
  private readonly logger = new Logger(CircuitBreakerService.name);
  private readonly circuits = new Map<string, CircuitStats>();
  private readonly threshold: number;
  private readonly cooldownMs: number;

  constructor(private configService: ConfigService) {
    this.threshold = this.configService.get<number>('circuitBreaker.threshold') ?? 3;
    this.cooldownMs = this.configService.get<number>('circuitBreaker.cooldownMs') ?? 30000;
  }

  /**
   * Check if circuit allows execution
   */
  canExecute(circuitName: string): boolean {
    const circuit = this.getOrCreateCircuit(circuitName);

    if (circuit.state === CircuitState.CLOSED) {
      return true;
    }

    if (circuit.state === CircuitState.OPEN) {
      if (circuit.nextAttemptTime && Date.now() >= circuit.nextAttemptTime) {
        this.transitionTo(circuitName, CircuitState.HALF_OPEN);
        return true;
      }
      return false;
    }

    // HALF_OPEN state - allow one attempt
    return true;
  }

  /**
   * Record successful execution
   */
  recordSuccess(circuitName: string): void {
    const circuit = this.getOrCreateCircuit(circuitName);

    if (circuit.state === CircuitState.HALF_OPEN) {
      this.logger.log(`Circuit ${circuitName}: Recovery successful, closing circuit`);
      this.transitionTo(circuitName, CircuitState.CLOSED);
    }

    circuit.failures = 0;
    delete circuit.lastFailureTime;
    delete circuit.nextAttemptTime;
  }

  /**
   * Record failed execution
   */
  recordFailure(circuitName: string): void {
    const circuit = this.getOrCreateCircuit(circuitName);
    circuit.failures++;
    circuit.lastFailureTime = Date.now();

    this.logger.warn(
      `Circuit ${circuitName}: Failure recorded (count: ${circuit.failures}/${this.threshold})`,
    );

    if (circuit.state === CircuitState.HALF_OPEN) {
      this.logger.warn(`Circuit ${circuitName}: Failed in HALF_OPEN, reopening`);
      this.openCircuit(circuitName);
      return;
    }

    if (circuit.failures >= this.threshold && circuit.state === CircuitState.CLOSED) {
      this.openCircuit(circuitName);
    }
  }

  /**
   * Get circuit state
   */
  getState(circuitName: string): CircuitState {
    return this.getOrCreateCircuit(circuitName).state;
  }

  /**
   * Get circuit statistics
   */
  getStats(circuitName: string): CircuitStats {
    return { ...this.getOrCreateCircuit(circuitName) };
  }

  /**
   * Reset circuit to initial state
   */
  reset(circuitName: string): void {
    this.circuits.set(circuitName, {
      state: CircuitState.CLOSED,
      failures: 0,
    });
    this.logger.log(`Circuit ${circuitName}: Reset to CLOSED`);
  }

  private getOrCreateCircuit(circuitName: string): CircuitStats {
    if (!this.circuits.has(circuitName)) {
      this.circuits.set(circuitName, {
        state: CircuitState.CLOSED,
        failures: 0,
      });
    }
    return this.circuits.get(circuitName)!;
  }

  private openCircuit(circuitName: string): void {
    const circuit = this.getOrCreateCircuit(circuitName);
    circuit.nextAttemptTime = Date.now() + this.cooldownMs;
    
    this.logger.error(
      `Circuit ${circuitName}: OPENED after ${circuit.failures} failures. " +
      "Next attempt at ${new Date(circuit.nextAttemptTime).toISOString()}`,
    );
    
    this.transitionTo(circuitName, CircuitState.OPEN);
  }

  private transitionTo(circuitName: string, newState: CircuitState): void {
    const circuit = this.getOrCreateCircuit(circuitName);
    const oldState = circuit.state;
    circuit.state = newState;
    
    this.logger.log(`Circuit ${circuitName}: ${oldState} -> ${newState}`);
  }
}
