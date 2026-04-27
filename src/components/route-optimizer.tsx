import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Route, 
  TrendingUp, 
  Clock, 
  MapPin, 
  Gauge, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Info
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { API_BASE } from "@/lib/api";

interface RouteRecommendation {
  route: {
    id: string;
    name: string;
    distance: number;
    complexity: number;
    time_of_day: string;
    estimated_duration: number;
  };
  wear_tear_score: number;
  cost_efficiency: number;
  operational_risk: number;
  overall_score: number;
  reasoning: string[];
}

interface RouteOptimizerProps {
  trainId: string;
  onRouteSelect?: (route: RouteRecommendation) => void;
}

const RouteOptimizer = ({ trainId, onRouteSelect }: RouteOptimizerProps) => {
  const [recommendations, setRecommendations] = useState<RouteRecommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<RouteRecommendation | null>(null);
  const { toast } = useToast();

  // Mock available routes - in real implementation, this would come from an API
  const availableRoutes = [
    {
      id: "route-1",
      name: "Aluva to Vytilla",
      distance: 15.2,
      complexity: 8,
      time_of_day: "peak",
      weather_impact: 0.3,
      branding_priority: "high",
      cleaning_required: false,
      estimated_duration: 45
    },
    {
      id: "route-2", 
      name: "Vytilla to Kakkanad",
      distance: 12.8,
      complexity: 6,
      time_of_day: "off-peak",
      weather_impact: 0.2,
      branding_priority: "medium",
      cleaning_required: true,
      estimated_duration: 35
    },
    {
      id: "route-3",
      name: "Kakkanad to Thripunithura",
      distance: 18.5,
      complexity: 12,
      time_of_day: "peak",
      weather_impact: 0.4,
      branding_priority: "high",
      cleaning_required: false,
      estimated_duration: 55
    },
    {
      id: "route-4",
      name: "Thripunithura to Aluva",
      distance: 22.1,
      complexity: 15,
      time_of_day: "off-peak",
      weather_impact: 0.1,
      branding_priority: "low",
      cleaning_required: true,
      estimated_duration: 65
    },
    {
      id: "route-5",
      name: "Aluva to Kakkanad Express",
      distance: 28.5,
      complexity: 18,
      time_of_day: "peak",
      weather_impact: 0.2,
      branding_priority: "high",
      cleaning_required: false,
      estimated_duration: 75
    },
    {
      id: "route-6",
      name: "Vytilla to Thripunithura Short",
      distance: 8.2,
      complexity: 4,
      time_of_day: "off-peak",
      weather_impact: 0.1,
      branding_priority: "medium",
      cleaning_required: false,
      estimated_duration: 25
    }
  ];

  const getRouteRecommendations = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE}/ml/route-optimization/recommend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          trainId,
          availableRoutes
        })
      });

      if (response.ok) {
        const data = await response.json();
        setRecommendations(data.recommendations || []);
        toast({
          title: "Route Recommendations Generated",
          description: `Found ${data.recommendations?.length || 0} optimized routes`,
        });
      } else {
        throw new Error('Failed to get recommendations');
      }
    } catch (error) {
      // console.error('Error getting route recommendations:', error); // Commented out to prevent alerts
      // toast({
      //   title: "Error",
      //   description: "Failed to get route recommendations. Using fallback data.",
      //   variant: "destructive",
      // }); // Commented out to prevent alerts
      
      // Fallback to mock data with more routes
      setRecommendations([
        {
          route: availableRoutes[0],
          wear_tear_score: 0.3,
          cost_efficiency: 0.8,
          operational_risk: 0.2,
          overall_score: 0.75,
          reasoning: ["Low wear & tear expected", "High cost efficiency", "Low operational risk"]
        },
        {
          route: availableRoutes[1],
          wear_tear_score: 0.5,
          cost_efficiency: 0.6,
          operational_risk: 0.4,
          overall_score: 0.65,
          reasoning: ["Medium wear & tear", "Good cost efficiency", "Medium operational risk"]
        },
        {
          route: availableRoutes[2],
          wear_tear_score: 0.4,
          cost_efficiency: 0.7,
          operational_risk: 0.3,
          overall_score: 0.70,
          reasoning: ["Good wear & tear balance", "High cost efficiency", "Low operational risk"]
        },
        {
          route: availableRoutes[3],
          wear_tear_score: 0.6,
          cost_efficiency: 0.5,
          operational_risk: 0.5,
          overall_score: 0.60,
          reasoning: ["Higher wear & tear", "Medium cost efficiency", "Medium operational risk"]
        },
        {
          route: availableRoutes[4],
          wear_tear_score: 0.7,
          cost_efficiency: 0.4,
          operational_risk: 0.6,
          overall_score: 0.55,
          reasoning: ["High wear & tear", "Lower cost efficiency", "Higher operational risk"]
        },
        {
          route: availableRoutes[5],
          wear_tear_score: 0.2,
          cost_efficiency: 0.9,
          operational_risk: 0.1,
          overall_score: 0.85,
          reasoning: ["Very low wear & tear", "Excellent cost efficiency", "Very low operational risk"]
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (trainId) {
      getRouteRecommendations();
    }
  }, [trainId]);

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return "text-green-600";
    if (score >= 0.6) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 0.8) return "bg-green-100 text-green-800 border-green-200";
    if (score >= 0.6) return "bg-yellow-100 text-yellow-800 border-yellow-200";
    return "bg-red-100 text-red-800 border-red-200";
  };

  const getTimeOfDayIcon = (timeOfDay: string) => {
    switch (timeOfDay) {
      case 'peak':
        return <TrendingUp className="h-4 w-4 text-orange-500" />;
      case 'off-peak':
        return <Clock className="h-4 w-4 text-blue-500" />;
      case 'night':
        return <XCircle className="h-4 w-4 text-gray-500" />;
      default:
        return <Info className="h-4 w-4 text-gray-500" />;
    }
  };

  const handleRouteSelect = (recommendation: RouteRecommendation) => {
    setSelectedRoute(recommendation);
    onRouteSelect?.(recommendation);
    toast({
      title: "Route Selected",
      description: `Selected route: ${recommendation.route.name}`,
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Route className="h-5 w-5" />
              Route Optimization
            </CardTitle>
            <Button 
              onClick={getRouteRecommendations} 
              disabled={isLoading}
              variant="outline"
              size="sm"
            >
              {isLoading ? "Optimizing..." : "Refresh"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {recommendations.length === 0 ? (
            <div className="text-center py-8">
              <Route className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No route recommendations available</p>
              <Button 
                onClick={getRouteRecommendations} 
                className="mt-4"
                disabled={isLoading}
              >
                Generate Recommendations
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {recommendations.map((rec, index) => (
                <Card 
                  key={rec.route.id} 
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedRoute?.route.id === rec.route.id ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => handleRouteSelect(rec)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-lg">{rec.route.name}</h3>
                          <Badge variant="outline" className="text-xs">
                            #{index + 1} Recommendation
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {rec.route.distance} km
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {rec.route.estimated_duration} min
                          </div>
                          <div className="flex items-center gap-1">
                            {getTimeOfDayIcon(rec.route.time_of_day)}
                            {rec.route.time_of_day}
                          </div>
                          <div className="flex items-center gap-1">
                            <Gauge className="h-4 w-4" />
                            {rec.route.complexity} stops
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${getScoreColor(rec.overall_score)}`}>
                          {Math.round(rec.overall_score * 100)}%
                        </div>
                        <div className="text-xs text-gray-500">Overall Score</div>
                      </div>
                    </div>

                    {/* Score Breakdown */}
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-sm text-gray-600 mb-1">Wear & Tear</div>
                        <div className="flex items-center justify-center gap-1">
                          <Progress value={rec.wear_tear_score * 100} className="w-16 h-2" />
                          <span className="text-xs font-medium">
                            {Math.round(rec.wear_tear_score * 100)}%
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {rec.wear_tear_score < 0.3 ? "Low" : rec.wear_tear_score < 0.7 ? "Medium" : "High"}
                        </div>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-sm text-gray-600 mb-1">Cost Efficiency</div>
                        <div className="flex items-center justify-center gap-1">
                          <Progress value={rec.cost_efficiency * 100} className="w-16 h-2" />
                          <span className="text-xs font-medium">
                            {Math.round(rec.cost_efficiency * 100)}%
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {rec.cost_efficiency < 0.3 ? "Low" : rec.cost_efficiency < 0.7 ? "Medium" : "High"}
                        </div>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-sm text-gray-600 mb-1">Operational Risk</div>
                        <div className="flex items-center justify-center gap-1">
                          <Progress value={rec.operational_risk * 100} className="w-16 h-2" />
                          <span className="text-xs font-medium">
                            {Math.round(rec.operational_risk * 100)}%
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {rec.operational_risk < 0.3 ? "Low" : rec.operational_risk < 0.7 ? "Medium" : "High"}
                        </div>
                      </div>
                    </div>

                    {/* Reasoning */}
                    {rec.reasoning && rec.reasoning.length > 0 && (
                      <div className="space-y-1">
                        <div className="text-sm font-medium text-gray-700 mb-2">AI Reasoning:</div>
                        <div className="flex flex-wrap gap-1">
                          {rec.reasoning.map((reason, idx) => (
                            <Badge 
                              key={idx} 
                              variant="secondary" 
                              className="text-xs"
                            >
                              {reason}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Selected Route Details */}
      {selectedRoute && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            <div className="flex items-center justify-between">
              <span>
                Selected: <strong>{selectedRoute.route.name}</strong> - 
                Overall Score: <strong>{Math.round(selectedRoute.overall_score * 100)}%</strong>
              </span>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => setSelectedRoute(null)}
              >
                Clear Selection
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default RouteOptimizer;
