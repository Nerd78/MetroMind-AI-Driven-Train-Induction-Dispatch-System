import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  Train, 
  CheckCircle, 
  Clock, 
  Wrench, 
  AlertTriangle,
  Play,
  Pause,
  Settings,
  TrendingUp,
  Shield,
  Gauge
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Train {
  id: string;
  trainsetNumber: string;
  status: 'service' | 'standby' | 'maintenance';
  fitnessStatus: 'valid' | 'expiring' | 'expired';
  jobCardStatus: 'closed' | 'open' | 'critical';
  mileage: number;
  operationalReadiness: number;
  routeEfficiency: number;
  alerts: any[];
}

interface InductionPlannerProps {
  trains: Train[];
  onStatusChange?: (trainId: string, newStatus: string) => void;
}

const InductionPlanner = ({ trains, onStatusChange }: InductionPlannerProps) => {
  const [selectedTrains, setSelectedTrains] = useState<string[]>([]);
  const [inductionPlan, setInductionPlan] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  // Force component to show data immediately
  useEffect(() => {
    // Component will use mockTrains directly
  }, []);

  // Mock data for demonstration
  const mockTrains: Train[] = [
    {
      id: "KM001",
      trainsetNumber: "KTR-001",
      status: "standby",
      fitnessStatus: "valid",
      jobCardStatus: "closed",
      mileage: 25000,
      operationalReadiness: 0.92,
      routeEfficiency: 0.85,
      alerts: [],
      performanceMetrics: {
        totalDistance: 25000,
        totalOperatingHours: 1200,
        averageSpeed: 28.5,
        breakdownCount: 0
      }
    },
    {
      id: "KM002",
      trainsetNumber: "KTR-002", 
      status: "standby",
      fitnessStatus: "valid",
      jobCardStatus: "closed",
      mileage: 18000,
      operationalReadiness: 0.88,
      routeEfficiency: 0.78,
      alerts: [],
      performanceMetrics: {
        totalDistance: 18000,
        totalOperatingHours: 900,
        averageSpeed: 30.2,
        breakdownCount: 0
      }
    },
    {
      id: "KM003",
      trainsetNumber: "KTR-003",
      status: "standby", 
      fitnessStatus: "valid",
      jobCardStatus: "closed",
      mileage: 22000,
      operationalReadiness: 0.85,
      routeEfficiency: 0.72,
      alerts: [],
      performanceMetrics: {
        totalDistance: 22000,
        totalOperatingHours: 1100,
        averageSpeed: 27.8,
        breakdownCount: 1
      }
    },
    {
      id: "KM004",
      trainsetNumber: "KTR-004",
      status: "standby",
      fitnessStatus: "valid", 
      jobCardStatus: "closed",
      mileage: 15000,
      operationalReadiness: 0.95,
      routeEfficiency: 0.90,
      alerts: [],
      performanceMetrics: {
        totalDistance: 15000,
        totalOperatingHours: 750,
        averageSpeed: 32.1,
        breakdownCount: 0
      }
    },
    {
      id: "KM005",
      trainsetNumber: "KTR-005",
      status: "maintenance",
      fitnessStatus: "expired",
      jobCardStatus: "critical", 
      mileage: 45000,
      operationalReadiness: 0.25,
      routeEfficiency: 0.45,
      alerts: [
        {
          id: "alert-1",
          type: "fitness_expired",
          severity: "critical",
          message: "Fitness certificate expired - immediate attention required",
          acknowledged: false,
          createdAt: new Date().toISOString()
        }
      ],
      performanceMetrics: {
        totalDistance: 45000,
        totalOperatingHours: 2100,
        averageSpeed: 24.2,
        breakdownCount: 3
      }
    }
  ];

  // Force mock data for demonstration
  const displayTrains = mockTrains;

  // Filter trains eligible for induction using displayTrains
  const eligibleTrains = displayTrains.filter(train => 
    train.status === 'standby' && 
    train.operationalReadiness >= 0.8 &&
    train.fitnessStatus === 'valid' &&
    train.jobCardStatus === 'closed'
  );

  const maintenanceTrains = displayTrains.filter(train => 
    train.status === 'maintenance' || 
    train.operationalReadiness < 0.5 ||
    train.fitnessStatus === 'expired' ||
    train.jobCardStatus === 'critical'
  );

  const standbyTrains = displayTrains.filter(train => 
    train.status === 'standby' && 
    !eligibleTrains.includes(train)
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'service':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'standby':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'maintenance':
        return <Wrench className="h-5 w-5 text-red-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'service':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'standby':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'maintenance':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getReadinessColor = (readiness: number) => {
    if (readiness >= 0.8) return "text-green-600";
    if (readiness >= 0.6) return "text-yellow-600";
    return "text-red-600";
  };

  const handleTrainSelect = (trainId: string) => {
    setSelectedTrains(prev => 
      prev.includes(trainId) 
        ? prev.filter(id => id !== trainId)
        : [...prev, trainId]
    );
  };

  const generateInductionPlan = async () => {
    if (selectedTrains.length === 0) {
      toast({
        title: "No Trains Selected",
        description: "Please select trains to include in the induction plan",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    try {
      // Simulate API call to generate induction plan
      await new Promise(resolve => setTimeout(resolve, 2000));
      
    const plan = selectedTrains.map(trainId => {
      const train = displayTrains.find(t => t.id === trainId);
      return {
        trainId,
        trainsetNumber: train?.trainsetNumber || '',
        currentStatus: train?.status || 'standby',
        newStatus: 'service',
        readiness: train?.operationalReadiness || 0,
        efficiency: train?.routeEfficiency || 0,
        priority: train?.operationalReadiness || 0,
        estimatedTime: '15 minutes',
        requirements: [
          'Fitness certificate valid',
          'No open job cards',
          'Operational readiness > 80%'
        ]
      };
    });

      setInductionPlan(plan);
      toast({
        title: "Induction Plan Generated",
        description: `Created plan for ${plan.length} trains`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate induction plan",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const executeInduction = async (trainId: string) => {
    try {
      const response = await fetch('http://localhost:4001/ml/train/status/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          trainId,
          status: 'service',
          reason: 'Induction plan execution'
        })
      });

      if (response.ok) {
        onStatusChange?.(trainId, 'service');
        toast({
          title: "Train Inducted",
          description: `Train ${trainId} successfully inducted into service`,
        });
      } else {
        throw new Error('Failed to update status');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to induct train",
        variant: "destructive",
      });
    }
  };

  const clearSelection = () => {
    setSelectedTrains([]);
    setInductionPlan([]);
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Eligible for Induction</p>
                <p className="text-2xl font-bold text-green-600">{eligibleTrains.length}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Standby</p>
                <p className="text-2xl font-bold text-yellow-600">{standbyTrains.length}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Maintenance</p>
                <p className="text-2xl font-bold text-red-600">{maintenanceTrains.length}</p>
              </div>
              <Wrench className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Selected</p>
                <p className="text-2xl font-bold text-blue-600">{selectedTrains.length}</p>
              </div>
              <Settings className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Eligible Trains */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Train className="h-5 w-5" />
            Trains Eligible for Induction
          </CardTitle>
        </CardHeader>
        <CardContent>
          {eligibleTrains.length === 0 ? (
            <div className="text-center py-8">
              <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No trains are currently eligible for induction</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {eligibleTrains.map((train) => (
                <Card 
                  key={train.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedTrains.includes(train.id) ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => handleTrainSelect(train.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold">{train.trainsetNumber}</h3>
                      {getStatusIcon(train.status)}
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Readiness</span>
                        <span className={`font-medium ${getReadinessColor(train.operationalReadiness)}`}>
                          {Math.round(train.operationalReadiness * 100)}%
                        </span>
                      </div>
                      <Progress value={train.operationalReadiness * 100} className="h-2" />
                      
                      <div className="flex justify-between text-sm">
                        <span>Efficiency</span>
                        <span className="font-medium">
                          {Math.round(train.routeEfficiency * 100)}%
                        </span>
                      </div>
                      <Progress value={train.routeEfficiency * 100} className="h-2" />
                      
                      <div className="flex justify-between text-sm">
                        <span>Mileage</span>
                        <span className="font-medium">{train.mileage.toLocaleString()} km</span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center mt-3">
                      <Badge className={getStatusColor(train.status)}>
                        {train.status.toUpperCase()}
                      </Badge>
                      {selectedTrains.includes(train.id) && (
                        <CheckCircle className="h-5 w-5 text-blue-500" />
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      {eligibleTrains.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Induction Planning</h3>
                <p className="text-sm text-gray-600">
                  {selectedTrains.length} train(s) selected for induction
                </p>
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={clearSelection}
                  disabled={selectedTrains.length === 0}
                >
                  Clear Selection
                </Button>
                <Button 
                  onClick={generateInductionPlan}
                  disabled={selectedTrains.length === 0 || isGenerating}
                >
                  {isGenerating ? "Generating..." : "Generate Plan"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Induction Plan */}
      {inductionPlan.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Induction Plan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {inductionPlan.map((item, index) => (
                <Card key={item.trainId} className="border-l-4 border-l-blue-500">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-bold text-blue-600">{index + 1}</span>
                        </div>
                        <div>
                          <h4 className="font-semibold">{item.trainsetNumber}</h4>
                          <p className="text-sm text-gray-600">Priority: {Math.round(item.priority * 100)}%</p>
                        </div>
                      </div>
                      <Button 
                        size="sm"
                        onClick={() => executeInduction(item.trainId)}
                      >
                        <Play className="h-4 w-4 mr-1" />
                        Induct
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-3">
                      <div>
                        <div className="text-sm text-gray-600">Current Status</div>
                        <Badge className={getStatusColor(item.currentStatus)}>
                          {item.currentStatus.toUpperCase()}
                        </Badge>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">New Status</div>
                        <Badge className="bg-green-100 text-green-800 border-green-200">
                          SERVICE
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-3">
                      <div>
                        <div className="text-sm text-gray-600">Readiness</div>
                        <div className="flex items-center gap-2">
                          <Progress value={item.readiness * 100} className="flex-1 h-2" />
                          <span className="text-sm font-medium">{Math.round(item.readiness * 100)}%</span>
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600">Efficiency</div>
                        <div className="flex items-center gap-2">
                          <Progress value={item.efficiency * 100} className="flex-1 h-2" />
                          <span className="text-sm font-medium">{Math.round(item.efficiency * 100)}%</span>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-sm text-gray-600 mb-2">Requirements</div>
                      <div className="flex flex-wrap gap-1">
                        {item.requirements.map((req, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            {req}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default InductionPlanner;
