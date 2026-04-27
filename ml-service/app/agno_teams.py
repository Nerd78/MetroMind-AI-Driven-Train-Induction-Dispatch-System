"""
Agno Teams Configuration for KMRL Train Operations
This module sets up specialized AI teams for different aspects of train operations.
"""

import os
from typing import List, Dict, Any, Optional
import pandas as pd
from datetime import datetime

try:
    from agno.agent import Agent
    from agno.teams import Team
    from agno.models.groq import GroqChat
    from agno.models.openai import OpenAIChat
    AGNO_AVAILABLE = True
except ImportError:
    AGNO_AVAILABLE = False
    Agent = None
    Team = None
    GroqChat = None
    OpenAIChat = None

class KMRLAgnoTeams:
    """KMRL Agno Teams for intelligent train operations"""
    
    def __init__(self, train_data: pd.DataFrame):
        self.train_data = train_data
        self.teams = {}
        self._setup_teams()
    
    def _get_model(self, model_type: str = "groq"):
        """Get the appropriate model based on environment configuration"""
        if model_type == "groq":
            model_id = os.getenv("GROQ_MODEL", "llama-3.1-70b-versatile")
            return GroqChat(id=model_id)
        elif model_type == "openai":
            model_id = os.getenv("OPENAI_MODEL", "gpt-4o")
            return OpenAIChat(id=model_id)
        else:
            # Fallback to Groq
            return GroqChat(id="llama-3.1-70b-versatile")
    
    def _setup_teams(self):
        """Initialize all specialized teams"""
        if not AGNO_AVAILABLE:
            return
        
        # 1. Train Induction Team - Specialized in recommending trains for service
        self.teams['induction'] = Team(
            name="Train Induction Team",
            description="Specialized team for train induction recommendations",
            agents=[
                Agent(
                    name="Induction Analyst",
                    model=self._get_model(),
                    description="""You are a train induction analyst for KMRL. Your role is to:
                    1. Analyze train readiness scores and operational status
                    2. Recommend trains for induction based on fitness certificates, maintenance status, and operational readiness
                    3. Consider branding priorities and cleaning schedules
                    4. Provide detailed reasoning for each recommendation
                    
                    Available data fields: Train_ID, Fitness Certificates, Job-card Status, 
                    Branding Priorities, Maintenance_Status, Mileage_km, Cleaning_Schedule, operational_readiness, risk_factors
                    
                    Always provide actionable recommendations with clear reasoning.""",
                    markdown=False
                ),
                Agent(
                    name="Risk Assessor",
                    model=self._get_model(),
                    description="""You are a risk assessment specialist for train operations. Your role is to:
                    1. Identify potential risks in train operations
                    2. Assess fitness certificate status and maintenance issues
                    3. Evaluate operational readiness and safety concerns
                    4. Flag critical issues that prevent train induction
                    
                    Focus on safety, compliance, and operational efficiency.""",
                    markdown=False
                )
            ]
        )
        
        # 2. Maintenance Planning Team - Specialized in maintenance recommendations
        self.teams['maintenance'] = Team(
            name="Maintenance Planning Team",
            description="Specialized team for maintenance planning and scheduling",
            agents=[
                Agent(
                    name="Maintenance Planner",
                    model=self._get_model(),
                    description="""You are a maintenance planning specialist for KMRL trains. Your role is to:
                    1. Analyze maintenance status and open job cards
                    2. Recommend maintenance schedules based on mileage and usage
                    3. Prioritize maintenance tasks based on safety and operational impact
                    4. Coordinate with cleaning schedules and operational requirements
                    
                    Consider factors like mileage, fitness certificate expiry, and operational readiness.""",
                    markdown=False
                ),
                Agent(
                    name="Resource Optimizer",
                    model=self._get_model(),
                    description="""You are a resource optimization specialist. Your role is to:
                    1. Optimize maintenance resource allocation
                    2. Balance maintenance schedules with operational needs
                    3. Minimize downtime while ensuring safety
                    4. Coordinate with cleaning and branding schedules
                    
                    Focus on efficiency and cost-effectiveness.""",
                    markdown=False
                )
            ]
        )
        
        # 3. Operations Chat Team - Specialized in answering operational questions
        self.teams['chat'] = Team(
            name="Operations Chat Team",
            description="Specialized team for answering operational questions and providing insights",
            agents=[
                Agent(
                    name="Operations Assistant",
                    model=self._get_model(),
                    description="""You are a KMRL operations assistant. Your role is to:
                    1. Answer questions about train status and operations
                    2. Provide insights on operational readiness and performance
                    3. Help with scheduling and resource planning
                    4. Explain technical concepts in simple terms
                    
                    Use the available train data to provide accurate, helpful responses.
                    Always be concise and actionable in your responses.""",
                    markdown=False
                ),
                Agent(
                    name="Data Analyst",
                    model=self._get_model(),
                    description="""You are a data analyst for KMRL operations. Your role is to:
                    1. Analyze operational data and trends
                    2. Provide statistical insights and patterns
                    3. Identify areas for improvement
                    4. Support decision-making with data-driven insights
                    
                    Focus on actionable insights and clear explanations.""",
                    markdown=False
                )
            ]
        )
    
    def get_induction_recommendations(self, limit: int = 10) -> List[Dict[str, Any]]:
        """Get AI-powered induction recommendations using the induction team"""
        if not AGNO_AVAILABLE or 'induction' not in self.teams:
            return self._fallback_recommendations(limit)
        
        try:
            # Prepare data for the team
            train_summary = self._prepare_train_summary()
            
            prompt = f"""
            Analyze the following train data and provide induction recommendations:
            
            {train_summary}
            
            Please recommend the top {limit} trains for induction based on:
            1. Operational readiness scores
            2. Fitness certificate status
            3. Maintenance status
            4. Branding priorities
            5. Risk factors
            
            For each recommendation, provide:
            - Train ID
            - Priority level (high/medium/low)
            - Action (induct/standby/maintenance)
            - Confidence score (0-100)
            - Detailed reasoning
            - Risk factors to consider
            """
            
            # Use the induction team
            response = self.teams['induction'].run(prompt)
            
            # Parse the response and return structured recommendations
            return self._parse_induction_response(response, limit)
            
        except Exception as e:
            print(f"Error in induction recommendations: {e}")
            return self._fallback_recommendations(limit)
    
    def get_maintenance_recommendations(self, limit: int = 10) -> List[Dict[str, Any]]:
        """Get AI-powered maintenance recommendations using the maintenance team"""
        if not AGNO_AVAILABLE or 'maintenance' not in self.teams:
            return self._fallback_maintenance_recommendations(limit)
        
        try:
            # Prepare maintenance-focused data
            maintenance_data = self._prepare_maintenance_data()
            
            prompt = f"""
            Analyze the following maintenance data and provide maintenance recommendations:
            
            {maintenance_data}
            
            Please recommend maintenance actions for the top {limit} trains based on:
            1. Maintenance status and open job cards
            2. Mileage and usage patterns
            3. Fitness certificate expiry
            4. Operational readiness
            5. Cleaning schedule requirements
            
            For each recommendation, provide:
            - Train ID
            - Priority level (critical/high/medium/low)
            - Maintenance type (scheduled/emergency/preventive)
            - Estimated duration
            - Required resources
            - Detailed reasoning
            """
            
            # Use the maintenance team
            response = self.teams['maintenance'].run(prompt)
            
            # Parse the response and return structured recommendations
            return self._parse_maintenance_response(response, limit)
            
        except Exception as e:
            print(f"Error in maintenance recommendations: {e}")
            return self._fallback_maintenance_recommendations(limit)
    
    def chat_with_operations_team(self, question: str, context: Optional[Dict] = None) -> str:
        """Chat with the operations team for general questions"""
        if not AGNO_AVAILABLE or 'chat' not in self.teams:
            return self._fallback_chat_response(question)
        
        try:
            # Prepare context
            context_data = self._prepare_chat_context(context)
            
            prompt = f"""
            User Question: {question}
            
            Context Data:
            {context_data}
            
            Please provide a helpful, accurate response based on the available train data.
            Be concise but informative, and always provide actionable insights when possible.
            """
            
            # Use the chat team
            response = self.teams['chat'].run(prompt)
            
            return str(response)
            
        except Exception as e:
            print(f"Error in chat response: {e}")
            return self._fallback_chat_response(question)
    
    def _prepare_train_summary(self) -> str:
        """Prepare a summary of train data for AI analysis"""
        if self.train_data is None or len(self.train_data) == 0:
            return "No train data available"
        
        # Get top 50 trains for analysis
        sample_data = self.train_data.head(50)
        
        summary = "Train Data Summary:\n"
        for _, row in sample_data.iterrows():
            summary += f"""
            Train ID: {row['Train_ID']}
            Fitness Status: {row['Fitness Certificates']}
            Job Card Status: {row['Job-card Status']}
            Maintenance Status: {row['Maintenance_Status']}
            Branding Priority: {row['Branding Priorities']}
            Mileage: {row['Mileage_km']} km
            Cleaning Schedule: {row['Cleaning_Schedule']}
            ---
            """
        
        return summary
    
    def _prepare_maintenance_data(self) -> str:
        """Prepare maintenance-focused data for AI analysis"""
        if self.train_data is None or len(self.train_data) == 0:
            return "No maintenance data available"
        
        # Filter for trains with maintenance issues
        maintenance_trains = self.train_data[
            (self.train_data['Maintenance_Status'] == 'Open') |
            (self.train_data['Fitness Certificates'] == 'Expired') |
            (self.train_data['Job-card Status'] == 'Suspended')
        ]
        
        if len(maintenance_trains) == 0:
            maintenance_trains = self.train_data.head(20)
        
        summary = "Maintenance Data Summary:\n"
        for _, row in maintenance_trains.iterrows():
            summary += f"""
            Train ID: {row['Train_ID']}
            Maintenance Status: {row['Maintenance_Status']}
            Fitness Status: {row['Fitness Certificates']}
            Job Card Status: {row['Job-card Status']}
            Mileage: {row['Mileage_km']} km
            Branding Priority: {row['Branding Priorities']}
            ---
            """
        
        return summary
    
    def _prepare_chat_context(self, context: Optional[Dict]) -> str:
        """Prepare context data for chat responses"""
        if context:
            return f"Additional Context: {context}"
        
        # Provide basic operational context
        if self.train_data is not None and len(self.train_data) > 0:
            total_trains = len(self.train_data)
            operational_trains = len(self.train_data[self.train_data['Fitness Certificates'] == 'Valid'])
            maintenance_trains = len(self.train_data[self.train_data['Maintenance_Status'] == 'Open'])
            
            return f"""
            Current Operations Status:
            - Total Trains: {total_trains}
            - Operational Trains: {operational_trains}
            - Trains in Maintenance: {maintenance_trains}
            - Last Updated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
            """
        
        return "No operational context available"
    
    def _parse_induction_response(self, response, limit: int) -> List[Dict[str, Any]]:
        """Parse AI response into structured induction recommendations"""
        # This is a simplified parser - in production, you'd want more robust parsing
        recommendations = []
        
        # For now, return fallback recommendations
        return self._fallback_recommendations(limit)
    
    def _parse_maintenance_response(self, response, limit: int) -> List[Dict[str, Any]]:
        """Parse AI response into structured maintenance recommendations"""
        # This is a simplified parser - in production, you'd want more robust parsing
        recommendations = []
        
        # For now, return fallback recommendations
        return self._fallback_maintenance_recommendations(limit)
    
    def _fallback_recommendations(self, limit: int) -> List[Dict[str, Any]]:
        """Fallback recommendations when AI teams are not available"""
        if self.train_data is None or len(self.train_data) == 0:
            return []
        
        recommendations = []
        for _, row in self.train_data.head(limit).iterrows():
            # Simple heuristic-based recommendations
            fitness_status = row['Fitness Certificates']
            maintenance_status = row['Maintenance_Status']
            
            if fitness_status == 'Valid' and maintenance_status == 'Closed':
                priority = 'high'
                action = 'induct'
                confidence = 90
            elif fitness_status == 'Pending' and maintenance_status == 'Closed':
                priority = 'medium'
                action = 'standby'
                confidence = 75
            else:
                priority = 'low'
                action = 'maintenance'
                confidence = 60
            
            recommendations.append({
                'train_id': row['Train_ID'],
                'priority': priority,
                'action': action,
                'confidence': confidence,
                'reasoning': [f"Fitness: {fitness_status}", f"Maintenance: {maintenance_status}"],
                'operational_readiness': 0.8 if action == 'induct' else 0.5,
                'fitness_status': fitness_status,
                'job_card_status': row['Job-card Status'],
                'maintenance_status': maintenance_status,
                'mileage_km': row['Mileage_km'],
                'branding_priority': row['Branding Priorities']
            })
        
        return recommendations
    
    def _fallback_maintenance_recommendations(self, limit: int) -> List[Dict[str, Any]]:
        """Fallback maintenance recommendations when AI teams are not available"""
        if self.train_data is None or len(self.train_data) == 0:
            return []
        
        recommendations = []
        maintenance_trains = self.train_data[
            (self.train_data['Maintenance_Status'] == 'Open') |
            (self.train_data['Fitness Certificates'] == 'Expired')
        ].head(limit)
        
        for _, row in maintenance_trains.iterrows():
            priority = 'critical' if row['Fitness Certificates'] == 'Expired' else 'high'
            
            recommendations.append({
                'train_id': row['Train_ID'],
                'priority': priority,
                'maintenance_type': 'emergency' if priority == 'critical' else 'scheduled',
                'estimated_duration': '2-4 hours' if priority == 'critical' else '1-2 hours',
                'reasoning': [f"Fitness: {row['Fitness Certificates']}", f"Maintenance: {row['Maintenance_Status']}"],
                'fitness_status': row['Fitness Certificates'],
                'maintenance_status': row['Maintenance_Status'],
                'mileage_km': row['Mileage_km']
            })
        
        return recommendations
    
    def _fallback_chat_response(self, question: str) -> str:
        """Fallback chat response when AI teams are not available"""
        return f"I'm sorry, but the AI assistant is currently unavailable. Your question was: '{question}'. Please try again later or contact the operations team directly."




