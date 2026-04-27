import { useState, useEffect } from "react";
import { apiGet, getDataRecommendations, getAgnTeamsRecommendations, getAgnTeamsMaintenanceRecommendations, getTrainData, loadTrainData, checkDataHealth, getDataStatistics, getRealTimeUpdates, bulkUpdateTrains } from "@/lib/api";
import { DashboardHeader } from "@/components/dashboard-header";
import { TrainStatusCard } from "@/components/train-status-card";
import { InductionRecommendations } from "@/components/induction-recommendations";
import { AlertPanel } from "@/components/alert-panel";
import { Chatbot } from "@/components/chatbot";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, BarChart3, Brain, RefreshCw, Cpu } from "lucide-react";
import MLMetrics from "@/components/ml-metrics";
import { useToast } from "@/hooks/use-toast";
import { getCurrentIST, getDisplayTime, createMockTimestamps, isDecisionWindow } from "@/utils/time";
import { Button } from "@/components/ui/button";

// Train data with realistic operational timestamps
const timestamps = createMockTimestamps();

const mockTrains = [
  // KTR-001: High-priority operational trainset
  {
    trainId: "KMRL-001",
    trainsetNumber: "KTR-001",
    status: "operational" as const,
    fitnessStatus: "valid" as const,
    jobCardStatus: "closed" as const,
    brandingPriority: "high" as const,
    mileage: 23523,
    cleaningSlot: "Routine Clean done",
    stablingPosition: "Bay 1A",
    lastUpdated: timestamps.recent1,
    operationalReadiness: 0.95,
    confidence: 92,
    riskFactors: []
  },
  // KTR-002: Maintenance required
  {
    trainId: "KMRL-002",
    trainsetNumber: "KTR-002",
    status: "maintenance" as const,
    fitnessStatus: "expiring" as const,
    jobCardStatus: "open" as const,
    brandingPriority: "medium" as const,
    mileage: 19380,
    cleaningSlot: "Deep Clean due 2025-09-12",
    stablingPosition: "IBL",
    lastUpdated: timestamps.recent2,
    operationalReadiness: 0.35,
    confidence: 78,
    riskFactors: ["Fitness certificate expiring in 2 days", "Open job cards require attention"]
  },
  // KTR-003: Standby ready for induction
  {
    trainId: "KMRL-003",
    trainsetNumber: "KTR-003",
    status: "standby" as const,
    fitnessStatus: "valid" as const,
    jobCardStatus: "closed" as const,
    brandingPriority: "high" as const,
    mileage: 28295,
    cleaningSlot: "Scheduled 2025-09-13",
    stablingPosition: "Bay 2B",
    lastUpdated: timestamps.recent3,
    operationalReadiness: 0.88,
    confidence: 89,
    riskFactors: []
  },
  // KTR-004: Critical issues
  {
    trainId: "KMRL-004",
    trainsetNumber: "KTR-004",
    status: "critical" as const,
    fitnessStatus: "expired" as const,
    jobCardStatus: "suspended" as const,
    brandingPriority: "low" as const,
    mileage: 17868,
    cleaningSlot: "Pending Clean",
    stablingPosition: "Maintenance Bay",
    lastUpdated: timestamps.decisionTime2,
    operationalReadiness: 0.15,
    confidence: 45,
    riskFactors: ["Fitness certificate expired", "Job card suspended", "Critical maintenance required"]
  }
];

// Recommendation data from the induction algorithm
const mockRecommendations = [
  {
    trainId: "KMRL-001",
    trainsetNumber: "KTR-001", 
    priority: "high" as const,
    action: "induct" as const,
    reasoning: [
      "All fitness certificates valid",
      "High branding contract requirement", 
      "Good mileage distribution",
      "Easy shunting from current bay"
    ],
    confidence: 95
  },
  {
    trainId: "KMRL-003",
    trainsetNumber: "KTR-003",
    priority: "medium" as const,
    action: "induct" as const,
    reasoning: [
      "All maintenance work completed",
      "Cleaning scheduled and completed",
      "Good position for morning departure"
    ],
    confidence: 87
  },
  {
    trainId: "KMRL-002",
    trainsetNumber: "KTR-002",
    priority: "low" as const,
    action: "maintenance" as const,
    reasoning: [
      "Open job cards require attention",
      "Fitness certificate expiring in 2 days",
      "Currently positioned in IBL"
    ],
    confidence: 92
  }
];

const mockAlerts = [
  {
    id: "alert-001",
    type: "critical" as const,
    title: "Fitness Certificate Expired",
    description: "KTR-004 telecom clearance expired during decision window",
    trainId: "KMRL-004",
    timestamp: timestamps.decisionTime2,
    acknowledged: false
  },
  {
    id: "alert-002", 
    type: "warning" as const,
    title: "Job Card Status Update",
    description: "KTR-002 has 2 open maintenance work orders from Maximo",
    trainId: "KMRL-002",
    timestamp: timestamps.decisionTime1,
    acknowledged: false
  },
  {
    id: "alert-003",
    type: "info" as const,
    title: "Cleaning Complete",
    description: "KTR-003 deep cleaning completed successfully",
    trainId: "KMRL-003",
    timestamp: timestamps.lastCleaning,
    acknowledged: true
  }
];

const Index = () => {
  const [trains, setTrains] = useState(mockTrains);
  const [recommendations, setRecommendations] = useState(mockRecommendations);
  const [alerts, setAlerts] = useState(mockAlerts);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [fitnessFilter, setFitnessFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [dataHealth, setDataHealth] = useState<any>(null);
  const [dataStatistics, setDataStatistics] = useState<any>(null);
  const [totalTrainsCount, setTotalTrainsCount] = useState(mockTrains.length);
  const { toast } = useToast();

  // Calculate summary statistics
  const operationalCount = trains.filter(t => t.status === "operational").length;
  const maintenanceCount = trains.filter(t => t.status === "maintenance").length;
  const standbyCount = trains.filter(t => t.status === "standby").length;
  const criticalCount = trains.filter(t => t.status === "critical").length;
  const criticalAlertCount = alerts.filter(alert => alert.type === "critical" && !alert.acknowledged).length;

  const handleRefresh = async () => {
    setIsLoading(true);
    const newTimestamps = createMockTimestamps();
    
    try {
      // Check data service health first
      const health = await checkDataHealth();
      setDataHealth(health);
      
      if (health.data_loaded) {
        // Load real train data from data service with enhanced filtering
        const trainDataResponse = await getTrainData({
          search: searchTerm || undefined,
          status: statusFilter !== 'all' ? statusFilter : undefined,
          page: 1,
          limit: 100,
          sortBy: 'operational_readiness',
          sortOrder: 'desc'
        });
        
        const dataRecommendations = await getAgnTeamsRecommendations().catch(() => ({ recommendations: [] }));
        const statistics = await getDataStatistics().catch(() => null);
        
        setDataStatistics(statistics);
        
        // Transform ML service data to frontend format aligned 1:1 with CSV-derived fields
        const transformedTrains = (trainDataResponse?.data || []).map((train: any, idx: number) => {
          const trainIdRaw = (train?.train_id ?? '').toString();
          const backendStatus = (train?.status ?? '').toString().toLowerCase();
          const fitnessRaw = (train?.fitness_status ?? '').toString();
          const jobRaw = (train?.job_card_status ?? '').toString();
          const branding = (train?.branding_priority ?? '').toString().toLowerCase();
          const cleaning = (train?.cleaning_schedule ?? '').toString();
          const readiness = typeof train?.operational_readiness === 'number' ? train.operational_readiness : 0;
          const confidence = typeof train?.confidence === 'number' ? train.confidence : 0;
          const parsedMileage = Number(train?.mileage_km);
          const mileage = Number.isFinite(parsedMileage) ? parsedMileage : 0;

          // Status directly from RuleEngine
          let status: 'operational' | 'maintenance' | 'standby' | 'critical' = 'critical';
          if (backendStatus === 'service' || backendStatus === 'operational') status = 'operational';
          else if (backendStatus === 'maintenance') status = 'maintenance';
          else if (backendStatus === 'standby') status = 'standby';

          // Map fitness exactly to component enum while preserving semantics
          const fitnessLower = fitnessRaw.toLowerCase();
          const fitnessStatus: 'valid' | 'expiring' | 'expired' =
            fitnessLower === 'valid' ? 'valid' : fitnessLower === 'pending' || fitnessLower === 'expiring' ? 'expiring' : 'expired';

          // Map job-card to component enum deterministically
          const jobLower = jobRaw.toLowerCase();
          const jobCardStatus: 'closed' | 'pending' | 'open' =
            jobLower === 'active' || jobLower === 'closed' ? 'closed' : jobLower === 'inactive' || jobLower === 'pending' ? 'pending' : 'open';

          const cleaningSlot = typeof cleaning === 'string' && cleaning.trim().length > 0 ? cleaning : null;

          return {
            trainId: trainIdRaw,
            trainsetNumber: trainIdRaw, // no renaming; keep identical to dataset
            status,
            fitnessStatus,
            jobCardStatus,
            brandingPriority: branding,
            mileage,
            cleaningSlot,
            stablingPosition: '', // no synthetic positions; align strictly with dataset
            lastUpdated: Object.values(newTimestamps)[idx] || newTimestamps.recent1,
            operationalReadiness: readiness,
            confidence,
            riskFactors: Array.isArray(train?.risk_factors) ? train.risk_factors : []
          };
        });
        
        // Display only the first 100 as requested
        const displayTrains = transformedTrains.slice(0, 100);
        setTrains(displayTrains);
        setTotalTrainsCount(Number(trainDataResponse?.total) || displayTrains.length);

        // Build alerts aligned strictly with CSV-derived fields (minimal, no synthetic criticals)
        const derivedAlerts = displayTrains.flatMap((t: any) => {
          const alerts: any[] = [];
          if (t.fitnessStatus === 'expired' || t.fitnessStatus === 'Expired') {
            alerts.push({
              id: `alert-fitness-${t.trainId}`,
              type: 'critical' as const,
              title: 'Fitness Certificate Expired',
              description: `${t.trainsetNumber} fitness certificate expired`,
              trainId: t.trainId,
              timestamp: new Date().toISOString(),
              acknowledged: false
            });
          }
          if (t.status === 'maintenance') {
            alerts.push({
              id: `alert-maint-${t.trainId}`,
              type: 'warning' as const,
              title: 'Train In Maintenance',
              description: `${t.trainsetNumber} currently in maintenance`,
              trainId: t.trainId,
              timestamp: new Date().toISOString(),
              acknowledged: false
            });
          }
          return alerts;
        });
        // Keep the most important first N alerts for readability
        setAlerts(derivedAlerts.slice(0, 20));
        
        // Transform data recommendations
        const transformedRecommendations = dataRecommendations.recommendations.map((rec: any) => ({
          trainId: rec.train_id,
          trainsetNumber: rec.train_id,
          priority: rec.priority,
          action: rec.action,
          reasoning: rec.reasoning,
          confidence: rec.confidence
        }));
        
        // If backend didn't return recommendations, derive sensible defaults
        if (!Array.isArray(dataRecommendations?.recommendations) || dataRecommendations.recommendations.length === 0) {
          const fallback = [...transformedTrains]
            .map((t: any) => {
              const readiness: number = typeof t.operationalReadiness === 'number' ? t.operationalReadiness : 0;
              let action: 'induct' | 'maintenance' = (readiness >= 0.6 && t.status !== 'maintenance') ? 'induct' : 'maintenance';
              let priority: 'high' | 'medium' | 'low' = readiness >= 0.8 ? 'high' : readiness >= 0.5 ? 'medium' : 'low';
              
              return {
                trainId: t.trainId,
                trainsetNumber: t.trainsetNumber,
                priority,
                action,
                reasoning: t.riskFactors.length > 0 ? t.riskFactors : ["All systems operational"],
                confidence: Math.max(60, Math.min(95, Math.round(readiness * 100)))
              };
            })
            .filter(r => r.action === 'induct' || r.priority === 'high')
            .sort((a, b) => (b.confidence || 0) - (a.confidence || 0))
            .slice(0, 10);
          
          setRecommendations(fallback);
        } else {
          setRecommendations(transformedRecommendations);
        }
        
        toast({
          title: "Data Refreshed",
          description: `Loaded ${displayTrains.length} trains with ${derivedAlerts.length} alerts`,
        });
      } else {
        // Fallback to mock data if service is not available
        setTrains(mockTrains);
        setRecommendations(mockRecommendations);
        setAlerts(mockAlerts);
        setTotalTrainsCount(mockTrains.length);
        
        toast({
          title: "Using Mock Data",
          description: "Data service not available, showing sample data",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error refreshing data:', error);
      toast({
        title: "Refresh Failed",
        description: "Could not load data from service",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAcknowledgeAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    ));
  };

  const handleDismissAlert = (alertId: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
  };

  // Filter trains based on search and filters
  const filteredTrains = trains.filter(train => {
    const matchesSearch = !searchTerm || 
      train.trainId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      train.trainsetNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || train.status === statusFilter;
    const matchesFitness = fitnessFilter === "all" || train.fitnessStatus === fitnessFilter;
    
    return matchesSearch && matchesStatus && matchesFitness;
  });

  // Load data on component mount
  useEffect(() => {
    handleRefresh();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <DashboardHeader 
        operationalCount={operationalCount}
        maintenanceCount={maintenanceCount}
        standbyCount={standbyCount}
        criticalCount={criticalCount}
        totalCount={totalTrainsCount}
        criticalAlerts={criticalAlertCount}
        lastUpdated={getCurrentIST()}
        isDecisionWindow={isDecisionWindow()}
        onRefresh={handleRefresh}
        isLoading={isLoading}
        dataHealth={dataHealth}
        dataStatistics={dataStatistics}
      />

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Alerts Panel */}
        <AlertPanel 
          alerts={alerts}
          onAcknowledge={handleAcknowledgeAlert}
          onDismiss={handleDismissAlert}
        />

        {/* Main Content Tabs */}
        <Tabs defaultValue="trains" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="trains" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Train Status
            </TabsTrigger>
            <TabsTrigger value="recommendations" className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              AI Recommendations
            </TabsTrigger>
            <TabsTrigger value="ai-engine" className="flex items-center gap-2">
              <Cpu className="h-4 w-4" />
              AI Engine
            </TabsTrigger>
            <TabsTrigger value="chat" className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              Operations Chat
            </TabsTrigger>
          </TabsList>

          {/* Train Status Tab */}
          <TabsContent value="trains" className="space-y-6">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 p-4 bg-white dark:bg-slate-800 rounded-lg shadow-sm border">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                  <Input
                    placeholder="Search trains by ID or trainset number..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="operational">Operational</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="standby">Standby</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={fitnessFilter} onValueChange={setFitnessFilter}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Fitness" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Fitness</SelectItem>
                    <SelectItem value="valid">Valid</SelectItem>
                    <SelectItem value="expiring">Expiring</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleRefresh}
                  disabled={isLoading}
                  className="flex items-center gap-2"
                >
                  <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </div>
            </div>

            {/* Train Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredTrains.map((train) => (
                <TrainStatusCard
                  key={train.trainId}
                  train={train}
                  onStatusChange={(newStatus) => {
                    setTrains(prev => prev.map(t => 
                      t.trainId === train.trainId ? { ...t, status: newStatus } : t
                    ));
                  }}
                />
              ))}
            </div>

            {filteredTrains.length === 0 && (
              <div className="text-center py-12">
                <p className="text-slate-500 dark:text-slate-400">
                  No trains found matching your filters.
                </p>
              </div>
            )}
          </TabsContent>

          {/* AI Recommendations Tab */}
          <TabsContent value="recommendations" className="space-y-6">
            <InductionRecommendations 
              recommendations={recommendations}
              onRecommendationAction={(trainId, action) => {
                toast({
                  title: "Action Taken",
                  description: `${action} action initiated for ${trainId}`,
                });
              }}
            />
          </TabsContent>

          {/* AI Engine Tab */}
          <TabsContent value="ai-engine" className="space-y-6">
            <MLMetrics />
          </TabsContent>

          {/* Operations Chat Tab */}
          <TabsContent value="chat" className="space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold mb-4">Operations Assistant</h3>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                Ask questions about train operations, maintenance schedules, or get recommendations.
              </p>
              <Chatbot />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;

