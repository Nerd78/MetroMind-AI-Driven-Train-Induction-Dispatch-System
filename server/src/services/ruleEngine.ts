/**
 * Rule-Based Train Status Engine
 * Determines train status (Service/Standby/Maintenance) based on business rules
 */

export enum TrainStatus {
  SERVICE = 'service',
  STANDBY = 'standby', 
  MAINTENANCE = 'maintenance'
}

export enum FitnessStatus {
  VALID = 'valid',
  EXPIRING = 'expiring',
  EXPIRED = 'expired'
}

export enum JobCardStatus {
  CLOSED = 'closed',
  OPEN = 'open',
  CRITICAL = 'critical'
}

export interface TrainData {
  id: string;
  trainsetNumber: string;
  fitnessStatus: FitnessStatus;
  jobCardStatus: JobCardStatus;
  mileage: number;
  lastMaintenance: Date;
  nextMaintenance: Date;
  operationalReadiness: number;
  alerts: Alert[];
}

export interface Alert {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  dueDate?: Date;
}

export interface StatusResult {
  status: TrainStatus;
  confidence: number;
  reasoning: string[];
  constraints: {
    hard: string[];
    soft: string[];
  };
}

/**
 * Rule-based status determination engine
 */
export class TrainStatusEngine {
  
  /**
   * Determine train status based on business rules
   */
  static determineStatus(train: TrainData): StatusResult {
    const reasoning: string[] = [];
    const hardConstraints: string[] = [];
    const softConstraints: string[] = [];
    
    // Check SERVICE eligibility
    const serviceResult = this.checkServiceEligibility(train, reasoning, hardConstraints, softConstraints);
    if (serviceResult.eligible) {
      return {
        status: TrainStatus.SERVICE,
        confidence: serviceResult.confidence,
        reasoning,
        constraints: { hard: hardConstraints, soft: softConstraints }
      };
    }
    
    // Check STANDBY eligibility
    const standbyResult = this.checkStandbyEligibility(train, reasoning, hardConstraints, softConstraints);
    if (standbyResult.eligible) {
      return {
        status: TrainStatus.STANDBY,
        confidence: standbyResult.confidence,
        reasoning,
        constraints: { hard: hardConstraints, soft: softConstraints }
      };
    }
    
    // Default to MAINTENANCE
    return {
      status: TrainStatus.MAINTENANCE,
      confidence: 0.9,
      reasoning: [...reasoning, 'Train requires maintenance due to failed constraints'],
      constraints: { hard: hardConstraints, soft: softConstraints }
    };
  }
  
  /**
   * Check if train is eligible for SERVICE
   */
  private static checkServiceEligibility(
    train: TrainData, 
    reasoning: string[], 
    hardConstraints: string[], 
    softConstraints: string[]
  ): { eligible: boolean; confidence: number } {
    
    // Hard constraints (must be met)
    const hardChecks = [
      {
        condition: train.fitnessStatus === FitnessStatus.VALID,
        message: 'Fitness certificates must be valid',
        constraint: 'fitnessStatus === VALID'
      },
      {
        condition: train.jobCardStatus === JobCardStatus.CLOSED,
        message: 'No open job cards allowed',
        constraint: 'jobCardStatus === CLOSED'
      },
      {
        condition: train.operationalReadiness >= 0.8,
        message: 'Operational readiness must be >= 80%',
        constraint: 'operationalReadiness >= 0.8'
      }
    ];
    
    // Soft constraints (preferred)
    const softChecks = [
      {
        condition: train.mileage < 30000,
        message: 'Lower mileage preferred for service',
        constraint: 'mileage < 30000'
      },
      {
        condition: this.daysSinceMaintenance(train.lastMaintenance) < 30,
        message: 'Recent maintenance preferred',
        constraint: 'lastMaintenance < 30 days'
      },
      {
        condition: !this.hasCriticalAlerts(train.alerts),
        message: 'No critical alerts preferred',
        constraint: 'noCriticalAlerts'
      }
    ];
    
    // Check hard constraints
    let hardPassed = 0;
    for (const check of hardChecks) {
      if (check.condition) {
        hardPassed++;
        reasoning.push(`✓ ${check.message}`);
      } else {
        hardConstraints.push(check.constraint);
        reasoning.push(`✗ ${check.message}`);
      }
    }
    
    // Check soft constraints
    let softPassed = 0;
    for (const check of softChecks) {
      if (check.condition) {
        softPassed++;
        reasoning.push(`✓ ${check.message}`);
      } else {
        softConstraints.push(check.constraint);
        reasoning.push(`⚠ ${check.message}`);
      }
    }
    
    const eligible = hardPassed === hardChecks.length;
    const confidence = eligible ? (0.7 + (softPassed / softChecks.length) * 0.3) : 0;
    
    return { eligible, confidence };
  }
  
  /**
   * Check if train is eligible for STANDBY
   */
  private static checkStandbyEligibility(
    train: TrainData, 
    reasoning: string[], 
    hardConstraints: string[], 
    softConstraints: string[]
  ): { eligible: boolean; confidence: number } {
    
    // Hard constraints for standby
    const hardChecks = [
      {
        condition: train.fitnessStatus !== FitnessStatus.EXPIRED,
        message: 'Fitness certificates cannot be expired',
        constraint: 'fitnessStatus !== EXPIRED'
      },
      {
        condition: train.jobCardStatus !== JobCardStatus.CRITICAL,
        message: 'No critical job cards allowed',
        constraint: 'jobCardStatus !== CRITICAL'
      },
      {
        condition: train.operationalReadiness >= 0.5,
        message: 'Operational readiness must be >= 50%',
        constraint: 'operationalReadiness >= 0.5'
      }
    ];
    
    // Check hard constraints
    let hardPassed = 0;
    for (const check of hardChecks) {
      if (check.condition) {
        hardPassed++;
        reasoning.push(`✓ ${check.message}`);
      } else {
        hardConstraints.push(check.constraint);
        reasoning.push(`✗ ${check.message}`);
      }
    }
    
    const eligible = hardPassed === hardChecks.length;
    const confidence = eligible ? 0.6 : 0;
    
    return { eligible, confidence };
  }
  
  /**
   * Calculate days since last maintenance
   */
  private static daysSinceMaintenance(lastMaintenance: Date): number {
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - lastMaintenance.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
  
  /**
   * Check if train has critical alerts
   */
  private static hasCriticalAlerts(alerts: Alert[]): boolean {
    return alerts.some(alert => alert.severity === 'critical');
  }
  
  /**
   * Generate operational readiness score
   */
  static calculateOperationalReadiness(train: TrainData): number {
    let score = 1.0;
    
    // Fitness status impact
    switch (train.fitnessStatus) {
      case FitnessStatus.VALID:
        score *= 1.0;
        break;
      case FitnessStatus.EXPIRING:
        score *= 0.7;
        break;
      case FitnessStatus.EXPIRED:
        score *= 0.0;
        break;
    }
    
    // Job card status impact
    switch (train.jobCardStatus) {
      case JobCardStatus.CLOSED:
        score *= 1.0;
        break;
      case JobCardStatus.OPEN:
        score *= 0.6;
        break;
      case JobCardStatus.CRITICAL:
        score *= 0.0;
        break;
    }
    
    // Mileage impact (higher mileage = lower readiness)
    const mileageFactor = Math.max(0.5, 1.0 - (train.mileage / 50000));
    score *= mileageFactor;
    
    // Maintenance recency impact
    const daysSinceMaintenance = this.daysSinceMaintenance(train.lastMaintenance);
    const maintenanceFactor = Math.max(0.3, 1.0 - (daysSinceMaintenance / 90));
    score *= maintenanceFactor;
    
    // Critical alerts impact
    if (this.hasCriticalAlerts(train.alerts)) {
      score *= 0.0;
    }
    
    return Math.max(0, Math.min(1, score));
  }
}

/**
 * Alert generation engine
 */
export class AlertEngine {
  
  /**
   * Generate alerts for a train
   */
  static generateAlerts(train: TrainData): Alert[] {
    const alerts: Alert[] = [];
    
    // Convert to datetime objects
    const next_maintenance = new Date(train.nextMaintenance);
    
    // Maintenance due alert
    const days_until_maintenance = (next_maintenance.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24);
    if (days_until_maintenance <= 7) {
      const severity = days_until_maintenance <= 3 ? 'high' : 'medium';
      alerts.push({
        id: `maintenance-${train.id}`,
        type: 'maintenance_due',
        severity: severity as any,
        message: `Maintenance due in ${Math.ceil(days_until_maintenance)} days`,
        dueDate: next_maintenance
      });
    }
    
    // Fitness expiring alert
    if (train.fitnessStatus === FitnessStatus.EXPIRING) {
      alerts.push({
        id: `fitness-${train.id}`,
        type: 'fitness_expiring',
        severity: 'high',
        message: 'Fitness certificate expiring soon'
      });
    }
    
    // Fitness expired alert
    if (train.fitnessStatus === FitnessStatus.EXPIRED) {
      alerts.push({
        id: `fitness-expired-${train.id}`,
        type: 'fitness_expired',
        severity: 'critical',
        message: 'Fitness certificate expired - immediate attention required'
      });
    }
    
    // High mileage alert
    if (train.mileage > 35000) {
      alerts.push({
        id: `mileage-${train.id}`,
        type: 'high_mileage',
        severity: 'low',
        message: `High mileage (${train.mileage}km) - consider route rotation`
      });
    }
    
    // Critical job card alert
    if (train.jobCardStatus === JobCardStatus.CRITICAL) {
      alerts.push({
        id: `jobcard-${train.id}`,
        type: 'critical_jobcard',
        severity: 'critical',
        message: 'Critical job card open - immediate attention required'
      });
    }
    
    return alerts;
  }
}

