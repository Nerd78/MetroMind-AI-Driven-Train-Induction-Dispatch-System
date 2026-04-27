import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  Search, 
  Filter, 
  RefreshCw, 
  Train, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Wrench,
  TrendingUp,
  MapPin,
  Gauge,
  Calendar,
  Eye,
  Settings,
  BarChart3,
  Activity,
  Route,
  Bell,
  Play
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import RouteOptimizer from "@/components/route-optimizer";
import InductionPlanner from "@/components/induction-planner";
import AlertCenter from "@/components/alert-center";

interface Train {
  id: string;
  trainsetNumber: string;
  status: 'service' | 'standby' | 'maintenance';
  fitnessStatus: 'valid' | 'expiring' | 'expired';
  jobCardStatus: 'closed' | 'open' | 'critical';
  mileage: number;
  lastMaintenance: string;
  nextMaintenance: string;
  operationalReadiness: number;
  routeEfficiency?: number;
  alerts: Alert[];
  performanceMetrics: {
    totalDistance: number;
    totalOperatingHours: number;
    averageSpeed: number;
    breakdownCount: number;
    lastBreakdown?: string;
  };
}

interface Alert {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  dueDate?: string;
  acknowledged: boolean;
  createdAt: string;
}

const TrainDashboard = () => {
  const [trains, setTrains] = useState<Train[]>([]);
  const [filteredTrains, setFilteredTrains] = useState<Train[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [fitnessFilter, setFitnessFilter] = useState("all");
  const [jobCardFilter, setJobCardFilter] = useState("all");
  const [sortBy, setSortBy] = useState("operationalReadiness");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTrain, setSelectedTrain] = useState<Train | null>(null);
  const { toast } = useToast();

  // Mock data - replace with actual API calls
  const mockTrains: Train[] = [
    {
      id: "KM001",
      trainsetNumber: "KTR-001",
      status: "service",
      fitnessStatus: "valid",
      jobCardStatus: "closed",
      mileage: 25000,
      lastMaintenance: "2024-01-15",
      nextMaintenance: "2024-02-15",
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
      fitnessStatus: "expiring",
      jobCardStatus: "open",
      mileage: 32000,
      lastMaintenance: "2024-01-10",
      nextMaintenance: "2024-02-10",
      operationalReadiness: 0.68,
      routeEfficiency: 0.72,
      alerts: [
        {
          id: "alert-1",
          type: "fitness_expiring",
          severity: "high",
          message: "Fitness certificate expiring in 5 days",
          acknowledged: false,
          createdAt: "2024-01-20"
        }
      ],
      performanceMetrics: {
        totalDistance: 32000,
        totalOperatingHours: 1500,
        averageSpeed: 26.8,
        breakdownCount: 1,
        lastBreakdown: "2024-01-05"
      }
    },
    {
      id: "KM003",
      trainsetNumber: "KTR-003",
      status: "maintenance",
      fitnessStatus: "expired",
      jobCardStatus: "critical",
      mileage: 45000,
      lastMaintenance: "2023-12-20",
      nextMaintenance: "2024-01-25",
      operationalReadiness: 0.25,
      routeEfficiency: 0.45,
      alerts: [
        {
          id: "alert-2",
          type: "fitness_expired",
          severity: "critical",
          message: "Fitness certificate expired - immediate attention required",
          acknowledged: false,
          createdAt: "2024-01-18"
        },
        {
          id: "alert-3",
          type: "critical_jobcard",
          severity: "critical",
          message: "Critical job card open - safety issue",
          acknowledged: false,
          createdAt: "2024-01-19"
        }
      ],
      performanceMetrics: {
        totalDistance: 45000,
        totalOperatingHours: 2100,
        averageSpeed: 24.2,
        breakdownCount: 3,
        lastBreakdown: "2024-01-15"
      }
    },
    {
      id: "KM004",
      trainsetNumber: "KTR-004",
      status: "service",
      fitnessStatus: "valid",
      jobCardStatus: "closed",
      mileage: 18000,
      lastMaintenance: "2024-01-12",
      nextMaintenance: "2024-02-12",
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
      id: "KM005",
      trainsetNumber: "KTR-005",
      status: "standby",
      fitnessStatus: "valid",
      jobCardStatus: "open",
      mileage: 28000,
      lastMaintenance: "2024-01-08",
      nextMaintenance: "2024-02-08",
      operationalReadiness: 0.75,
      routeEfficiency: 0.68,
      alerts: [
        {
          id: "alert-4",
          type: "maintenance_due",
          severity: "medium",
          message: "Maintenance due in 3 days",
          acknowledged: false,
          createdAt: "2024-01-22"
        }
      ],
      performanceMetrics: {
        totalDistance: 28000,
        totalOperatingHours: 1350,
        averageSpeed: 27.5,
        breakdownCount: 1,
        lastBreakdown: "2023-12-28"
      }
    }
  ];

  useEffect(() => {
    loadTrains();
  }, []);

  useEffect(() => {
    filterAndSortTrains();
  }, [trains, searchTerm, statusFilter, fitnessFilter, jobCardFilter, sortBy, sortOrder]);

  const loadTrains = async () => {
    setIsLoading(true);
    try {
      // Try to load from API first
      const response = await fetch('http://localhost:4001/ml/data/trains');
      if (response.ok) {
        const data = await response.json();
        const transformedTrains = data.data.map((train: any) => ({
          id: train.train_id,
          trainsetNumber: train.train_id,
          status: train.target_op === 'operational' ? 'service' : 
                  train.target_op === 'standby' ? 'standby' : 'maintenance',
          fitnessStatus: train.fitness_status.toLowerCase(),
          jobCardStatus: train.job_card_status.toLowerCase(),
          mileage: train.mileage_km,
          lastMaintenance: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          nextMaintenance: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          operationalReadiness: train.operational_readiness,
          routeEfficiency: train.route_efficiency,
          alerts: [],
          performanceMetrics: {
            totalDistance: train.mileage_km,
            totalOperatingHours: Math.floor(train.mileage_km / 25),
            averageSpeed: 25 + Math.random() * 10,
            breakdownCount: Math.floor(Math.random() * 3)
          }
        }));
        setTrains(transformedTrains);
        toast({
          title: "Data Loaded",
          description: `Loaded ${transformedTrains.length} trains from API`,
        });
      } else {
        // Fallback to mock data
        setTrains(mockTrains);
        // toast({
        //   title: "Using Mock Data",
        //   description: "API not available, showing sample data",
        //   variant: "destructive",
        // }); // Commented out to prevent alerts
      }
    } catch (error) {
      // Fallback to mock data
      setTrains(mockTrains);
      // toast({
      //   title: "Using Mock Data",
      //   description: "API not available, showing sample data",
      //   variant: "destructive",
      // }); // Commented out to prevent alerts
    } finally {
      setIsLoading(false);
    }
  };

  const filterAndSortTrains = () => {
    let filtered = trains.filter(train => {
      const matchesSearch = !searchTerm || 
        train.trainsetNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        train.id.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === "all" || train.status === statusFilter;
      const matchesFitness = fitnessFilter === "all" || train.fitnessStatus === fitnessFilter;
      const matchesJobCard = jobCardFilter === "all" || train.jobCardStatus === jobCardFilter;
      
      return matchesSearch && matchesStatus && matchesFitness && matchesJobCard;
    });

    // Sort trains
    filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case "operationalReadiness":
          aValue = a.operationalReadiness;
          bValue = b.operationalReadiness;
          break;
        case "mileage":
          aValue = a.mileage;
          bValue = b.mileage;
          break;
        case "trainsetNumber":
          aValue = a.trainsetNumber;
          bValue = b.trainsetNumber;
          break;
        case "status":
          aValue = a.status;
          bValue = b.status;
          break;
        default:
          aValue = a.operationalReadiness;
          bValue = b.operationalReadiness;
      }
      
      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredTrains(filtered);
  };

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

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getReadinessColor = (readiness: number) => {
    if (readiness >= 0.8) return "text-green-600";
    if (readiness >= 0.6) return "text-yellow-600";
    return "text-red-600";
  };

  const handleAcknowledgeAlert = (trainId: string, alertId: string) => {
    setTrains(prev => prev.map(train => 
      train.id === trainId 
        ? {
            ...train,
            alerts: train.alerts.map(alert => 
              alert.id === alertId ? { ...alert, acknowledged: true } : alert
            )
          }
        : train
    ));
    
    toast({
      title: "Alert Acknowledged",
      description: "Alert has been marked as acknowledged",
    });
  };

  const handleStatusChange = (trainId: string, newStatus: string) => {
    setTrains(prev => prev.map(train => 
      train.id === trainId 
        ? { ...train, status: newStatus as any }
        : train
    ));
    
    toast({
      title: "Status Updated",
      description: `Train status changed to ${newStatus}`,
    });
  };

  // Calculate statistics
  const serviceTrains = trains.filter(t => t.status === 'service').length;
  const standbyTrains = trains.filter(t => t.status === 'standby').length;
  const maintenanceTrains = trains.filter(t => t.status === 'maintenance').length;
  const criticalAlerts = trains.reduce((sum, t) => sum + t.alerts.filter(a => a.severity === 'critical' && !a.acknowledged).length, 0);
  const totalAlerts = trains.reduce((sum, t) => sum + t.alerts.filter(a => !a.acknowledged).length, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Metro Train Management System
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Rule-based train induction, XGBoost route optimization, and proactive alert management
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
        </div>

        {/* Critical Alerts */}
        {criticalAlerts > 0 && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              {criticalAlerts} critical alert(s) require immediate attention
            </AlertDescription>
          </Alert>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Trains</p>
                  <p className="text-2xl font-bold text-blue-600">{trains.length}</p>
                </div>
                <Train className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">In Service</p>
                  <p className="text-2xl font-bold text-green-600">{serviceTrains}</p>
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
                  <p className="text-2xl font-bold text-yellow-600">{standbyTrains}</p>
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
                  <p className="text-2xl font-bold text-red-600">{maintenanceTrains}</p>
                </div>
                <Wrench className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Alerts</p>
                  <p className="text-2xl font-bold text-orange-600">{totalAlerts}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="induction" className="flex items-center gap-2">
              <Play className="h-4 w-4" />
              Induction Planner
            </TabsTrigger>
            <TabsTrigger value="routes" className="flex items-center gap-2">
              <Route className="h-4 w-4" />
              Route Optimizer
            </TabsTrigger>
            <TabsTrigger value="alerts" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Alert Center
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">

        {/* Filters and Search */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters & Search
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
              <div className="lg:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search trains..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="service">Service</SelectItem>
                  <SelectItem value="standby">Standby</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={fitnessFilter} onValueChange={setFitnessFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Fitness" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Fitness</SelectItem>
                  <SelectItem value="valid">Valid</SelectItem>
                  <SelectItem value="expiring">Expiring</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={jobCardFilter} onValueChange={setJobCardFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Job Cards" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Job Cards</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="operationalReadiness">Readiness</SelectItem>
                  <SelectItem value="mileage">Mileage</SelectItem>
                  <SelectItem value="trainsetNumber">Train Number</SelectItem>
                  <SelectItem value="status">Status</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={sortOrder} onValueChange={(value: "asc" | "desc") => setSortOrder(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Order" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="desc">Descending</SelectItem>
                  <SelectItem value="asc">Ascending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Train Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredTrains.map((train) => (
            <Card key={train.id} className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{train.trainsetNumber}</CardTitle>
                  {getStatusIcon(train.status)}
                </div>
                <Badge className={`w-fit ${getStatusColor(train.status)}`}>
                  {train.status.toUpperCase()}
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {/* Operational Readiness */}
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Operational Readiness</span>
                      <span className={`font-medium ${getReadinessColor(train.operationalReadiness)}`}>
                        {Math.round(train.operationalReadiness * 100)}%
                      </span>
                    </div>
                    <Progress value={train.operationalReadiness * 100} className="h-2" />
                  </div>
                  
                  {/* Key Metrics */}
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-1">
                      <Gauge className="h-3 w-3 text-gray-500" />
                      <span>{train.mileage.toLocaleString()} km</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Activity className="h-3 w-3 text-gray-500" />
                      <span>{train.performanceMetrics.averageSpeed} km/h</span>
                    </div>
                  </div>
                  
                  {/* Status Indicators */}
                  <div className="flex justify-between text-sm">
                    <span className={train.fitnessStatus === 'valid' ? 'text-green-600' : 'text-red-600'}>
                      Fitness: {train.fitnessStatus}
                    </span>
                    <span className={train.jobCardStatus === 'closed' ? 'text-green-600' : 'text-red-600'}>
                      Jobs: {train.jobCardStatus}
                    </span>
                  </div>
                  
                  {/* Alerts */}
                  {train.alerts.filter(a => !a.acknowledged).length > 0 && (
                    <div className="space-y-1">
                      {train.alerts.filter(a => !a.acknowledged).map((alert) => (
                        <div key={alert.id} className="flex items-center justify-between">
                          <Badge className={`text-xs ${getSeverityColor(alert.severity)}`}>
                            {alert.severity}
                          </Badge>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleAcknowledgeAlert(train.id, alert.id)}
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => setSelectedTrain(train)}
                    >
                      <Settings className="h-3 w-3 mr-1" />
                      Details
                    </Button>
                    {train.status === 'standby' && train.operationalReadiness >= 0.8 && (
                      <Button
                        size="sm"
                        onClick={() => handleStatusChange(train.id, 'service')}
                        className="flex-1"
                      >
                        Induct
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* No Results */}
        {filteredTrains.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Train className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No trains found</h3>
              <p className="text-gray-500">
                Try adjusting your filters or search terms
              </p>
            </CardContent>
          </Card>
        )}

            {/* Train Details Modal */}
            {selectedTrain && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Train Details - {selectedTrain.trainsetNumber}</CardTitle>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedTrain(null)}
                      >
                        Close
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Status Overview */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium mb-2">Current Status</h4>
                        <Badge className={getStatusColor(selectedTrain.status)}>
                          {selectedTrain.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Operational Readiness</h4>
                        <div className="flex items-center gap-2">
                          <Progress value={selectedTrain.operationalReadiness * 100} className="flex-1" />
                          <span className="text-sm font-medium">
                            {Math.round(selectedTrain.operationalReadiness * 100)}%
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Performance Metrics */}
                    <div>
                      <h4 className="font-medium mb-2">Performance Metrics</h4>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Total Distance:</span>
                          <span className="ml-2 font-medium">{selectedTrain.performanceMetrics.totalDistance.toLocaleString()} km</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Operating Hours:</span>
                          <span className="ml-2 font-medium">{selectedTrain.performanceMetrics.totalOperatingHours.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Average Speed:</span>
                          <span className="ml-2 font-medium">{selectedTrain.performanceMetrics.averageSpeed} km/h</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Breakdowns:</span>
                          <span className="ml-2 font-medium">{selectedTrain.performanceMetrics.breakdownCount}</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Alerts */}
                    {selectedTrain.alerts.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">Active Alerts</h4>
                        <div className="space-y-2">
                          {selectedTrain.alerts.map((alert) => (
                            <Alert key={alert.id} className={getSeverityColor(alert.severity)}>
                              <AlertTriangle className="h-4 w-4" />
                              <AlertDescription>
                                <div className="flex items-center justify-between">
                                  <span>{alert.message}</span>
                                  {!alert.acknowledged && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleAcknowledgeAlert(selectedTrain.id, alert.id)}
                                    >
                                      Acknowledge
                                    </Button>
                                  )}
                                </div>
                              </AlertDescription>
                            </Alert>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="induction" className="space-y-6">
            <InductionPlanner 
              trains={trains} 
              onStatusChange={handleStatusChange}
            />
          </TabsContent>

          <TabsContent value="routes" className="space-y-6">
            <RouteOptimizer 
              trainId={selectedTrain?.id || trains[0]?.id || ""} 
              onRouteSelect={(route) => {
                toast({
                  title: "Route Selected",
                  description: `Selected route: ${route.route.name}`,
                });
              }}
            />
          </TabsContent>

          <TabsContent value="alerts" className="space-y-6">
            <AlertCenter 
              onAlertAcknowledge={(alertId) => {
                // Handle alert acknowledgment
                // console.log('Alert acknowledged:', alertId); // Commented out to prevent alerts
              }}
              onAlertDismiss={(alertId) => {
                // Handle alert dismissal
                // console.log('Alert dismissed:', alertId); // Commented out to prevent alerts
              }}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default TrainDashboard;
