/**
 * Simplified Induction Planner
 * Clean, focused interface for train induction planning
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrainStatusCard } from '@/components/train-status-card';
import { InductionRecommendations } from '@/components/induction-recommendations';
import { AlertPanel } from '@/components/alert-panel';
import { useToast } from '@/hooks/use-toast';
import { RefreshCw, AlertTriangle, CheckCircle, Clock, Users } from 'lucide-react';

interface Train {
  id: string;
  trainsetNumber: string;
  status: 'service' | 'standby' | 'maintenance';
  fitnessStatus: 'valid' | 'expiring' | 'expired';
  jobCardStatus: 'closed' | 'open' | 'pending';
  mileage: number;
  operationalReadiness: number;
  routeEfficiency: number;
  alerts: Array<{
    id: string;
    type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    message: string;
    acknowledged: boolean;
  }>;
  lastMaintenance: string;
  nextMaintenance: string;
}

interface InductionPlan {
  trainId: string;
  recommendedStatus: 'service' | 'standby' | 'maintenance';
  confidence: number;
  reasoning: string[];
  constraints: {
    hard: string[];
    soft: string[];
  };
}

const InductionPlanner = () => {
  const [trains, setTrains] = useState<Train[]>([]);
  const [inductionPlans, setInductionPlans] = useState<InductionPlan[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTrain, setSelectedTrain] = useState<string | null>(null);
  const { toast } = useToast();

  // Load trains and generate induction plans
  useEffect(() => {
    loadTrains();
  }, []);

  const loadTrains = async () => {
    setIsLoading(true);
    try {
      // Try to load from API first
      const response = await fetch('http://localhost:4000/trains');
      if (response.ok) {
        const data = await response.json();
        setTrains(data.data || []);
        
        // Generate induction plans for each train
        const plans = await generateInductionPlans(data.data || []);
        setInductionPlans(plans);
        
        toast({
          title: "Data Loaded",
          description: `Loaded ${data.data?.length || 0} trains and generated induction plans`,
        });
      } else {
        // Fallback to mock data
        const mockTrains = generateMockTrains();
        setTrains(mockTrains);
        
        const plans = await generateInductionPlans(mockTrains);
        setInductionPlans(plans);
        
        toast({
          title: "Using Mock Data",
          description: "API not available, showing sample data",
          variant: "destructive",
        });
      }
    } catch (error) {
      // Fallback to mock data
      const mockTrains = generateMockTrains();
      setTrains(mockTrains);
      
      const plans = await generateInductionPlans(mockTrains);
      setInductionPlans(plans);
      
      toast({
        title: "Using Mock Data",
        description: "API not available, showing sample data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateInductionPlans = async (trains: Train[]): Promise<InductionPlan[]> => {
    const plans: InductionPlan[] = [];
    
    for (const train of trains) {
      try {
        // Call rule engine to determine status
        const response = await fetch(`http://localhost:4000/trains/${train.id}/status`);
        if (response.ok) {
          const data = await response.json();
          plans.push({
            trainId: train.id,
            recommendedStatus: data.data.recommendedStatus,
            confidence: data.data.confidence,
            reasoning: data.data.reasoning,
            constraints: data.data.constraints
          });
        } else {
          // Fallback to simple rule-based logic
          const plan = generateFallbackPlan(train);
          plans.push(plan);
        }
      } catch (error) {
        // Fallback to simple rule-based logic
        const plan = generateFallbackPlan(train);
        plans.push(plan);
      }
    }
    
    return plans;
  };

  const generateFallbackPlan = (train: Train): InductionPlan => {
    const reasoning: string[] = [];
    const hardConstraints: string[] = [];
    const softConstraints: string[] = [];
    
    // Simple rule-based logic
    if (train.fitnessStatus === 'valid' && train.jobCardStatus === 'closed' && train.operationalReadiness >= 0.8) {
      reasoning.push('✓ All hard constraints met for service');
      return {
        trainId: train.id,
        recommendedStatus: 'service',
        confidence: 0.9,
        reasoning,
        constraints: { hard: hardConstraints, soft: softConstraints }
      };
    } else if (train.fitnessStatus !== 'expired' && train.jobCardStatus !== 'critical' && train.operationalReadiness >= 0.5) {
      reasoning.push('✓ Eligible for standby status');
      return {
        trainId: train.id,
        recommendedStatus: 'standby',
        confidence: 0.7,
        reasoning,
        constraints: { hard: hardConstraints, soft: softConstraints }
      };
    } else {
      reasoning.push('✗ Requires maintenance');
      return {
        trainId: train.id,
        recommendedStatus: 'maintenance',
        confidence: 0.8,
        reasoning,
        constraints: { hard: hardConstraints, soft: softConstraints }
      };
    }
  };

  const generateMockTrains = (): Train[] => {
    const mockTrains: Train[] = [];
    for (let i = 1; i <= 20; i++) {
      const trainId = `KMRL-${String(i).padStart(3, '0')}`;
      const fitnessStatus = Math.random() < 0.7 ? 'valid' : Math.random() < 0.9 ? 'expiring' : 'expired';
      const jobCardStatus = Math.random() < 0.8 ? 'closed' : Math.random() < 0.95 ? 'open' : 'pending';
      const operationalReadiness = parseFloat((Math.random() * 0.9 + 0.1).toFixed(2));
      
      mockTrains.push({
        id: trainId,
        trainsetNumber: trainId,
        status: 'service',
        fitnessStatus,
        jobCardStatus,
        mileage: Math.floor(Math.random() * 50000) + 10000,
        operationalReadiness,
        routeEfficiency: parseFloat((Math.random() * 0.5 + 0.5).toFixed(2)),
        alerts: [],
        lastMaintenance: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        nextMaintenance: new Date(Date.now() + Math.random() * 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      });
    }
    return mockTrains;
  };

  const handleStatusUpdate = async (trainId: string, newStatus: string) => {
    try {
      const response = await fetch(`http://localhost:4000/trains/${trainId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, reason: 'Updated via induction planner' })
      });
      
      if (response.ok) {
        setTrains(prev => prev.map(train => 
          train.id === trainId ? { ...train, status: newStatus as any } : train
        ));
        
        toast({
          title: "Status Updated",
          description: `Train ${trainId} status updated to ${newStatus}`,
        });
      } else {
        throw new Error('Failed to update status');
      }
    } catch (error) {
      toast({
        title: "Update Failed",
        description: `Failed to update status for train ${trainId}`,
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'service': return 'bg-green-100 text-green-800';
      case 'standby': return 'bg-yellow-100 text-yellow-800';
      case 'maintenance': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'service': return <CheckCircle className="h-4 w-4" />;
      case 'standby': return <Clock className="h-4 w-4" />;
      case 'maintenance': return <AlertTriangle className="h-4 w-4" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  const serviceTrains = trains.filter(t => t.status === 'service').length;
  const standbyTrains = trains.filter(t => t.status === 'standby').length;
  const maintenanceTrains = trains.filter(t => t.status === 'maintenance').length;
  const totalTrains = trains.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
              Train Induction Planner
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-2">
              Rule-based train status determination and induction planning
            </p>
          </div>
          <Button
            onClick={loadTrains}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Trains</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalTrains}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">In Service</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{serviceTrains}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Standby</CardTitle>
              <Clock className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{standbyTrains}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Maintenance</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{maintenanceTrains}</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="trains" className="space-y-4">
          <TabsList>
            <TabsTrigger value="trains">Train Status</TabsTrigger>
            <TabsTrigger value="induction">Induction Plans</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
          </TabsList>

          <TabsContent value="trains" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {trains.map((train) => (
                <TrainStatusCard
                  key={train.id}
                  train={train}
                  onStatusChange={(newStatus) => handleStatusUpdate(train.id, newStatus)}
                  onAcknowledgeAlert={() => {}}
                  onDismissAlert={() => {}}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="induction" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {inductionPlans.map((plan) => {
                const train = trains.find(t => t.id === plan.trainId);
                if (!train) return null;
                
                return (
                  <Card key={plan.trainId} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{train.trainsetNumber}</CardTitle>
                        <Badge className={getStatusColor(plan.recommendedStatus)}>
                          {getStatusIcon(plan.recommendedStatus)}
                          <span className="ml-1 capitalize">{plan.recommendedStatus}</span>
                        </Badge>
                      </div>
                      <CardDescription>
                        Confidence: {(plan.confidence * 100).toFixed(0)}%
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <h4 className="font-medium text-sm text-slate-700 dark:text-slate-300 mb-2">
                          Reasoning:
                        </h4>
                        <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
                          {plan.reasoning.map((reason, index) => (
                            <li key={index} className="flex items-start gap-2">
                              <span className="text-slate-400">•</span>
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {plan.constraints.hard.length > 0 && (
                        <Alert>
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>
                            <strong>Hard Constraints:</strong> {plan.constraints.hard.join(', ')}
                          </AlertDescription>
                        </Alert>
                      )}
                      
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleStatusUpdate(train.id, plan.recommendedStatus)}
                          className="flex-1"
                        >
                          Apply Recommendation
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedTrain(train.id)}
                        >
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="alerts" className="space-y-4">
            <AlertPanel />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default InductionPlanner;

