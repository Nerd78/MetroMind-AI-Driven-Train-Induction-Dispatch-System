# Agno Teams Integration for KMRL Train Operations

This document describes the integration of [Agno](https://docs.agno.com/introduction) agentic AI framework with the KMRL train operations system for intelligent recommendations and chatbot functionality.

## Overview

The KMRL system now uses Agno teams to provide:
- **Intelligent Train Induction Recommendations** - AI-powered analysis of train readiness
- **Maintenance Planning** - Smart maintenance scheduling and prioritization  
- **Operations Chatbot** - Conversational AI for operational questions
- **Real-time Decision Support** - Context-aware recommendations

## Architecture

### Agno Teams Structure

The system implements three specialized Agno teams:

#### 1. Train Induction Team
- **Induction Analyst**: Analyzes train readiness and recommends trains for service
- **Risk Assessor**: Identifies potential risks and safety concerns

#### 2. Maintenance Planning Team  
- **Maintenance Planner**: Schedules and prioritizes maintenance tasks
- **Resource Optimizer**: Optimizes resource allocation and minimizes downtime

#### 3. Operations Chat Team
- **Operations Assistant**: Answers operational questions and provides insights
- **Data Analyst**: Provides statistical analysis and trend identification

## Setup Instructions

### 1. Install Agno

```bash
pip install agno
```

### 2. Set Environment Variables

Create a `.env` file in the `ml-service` directory:

```env
# Agno Configuration
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.1-70b-versatile

# Alternative: Use OpenAI
# OPENAI_API_KEY=your_openai_api_key_here
# OPENAI_MODEL=gpt-4o
```

### 3. Start the Services

```bash
# Start ML Service with Agno Teams
cd ml-service
python -m uvicorn app.main:app --reload --port 4000

# Start Frontend (in another terminal)
cd ..
npm run dev
```

## API Endpoints

### New Agno Teams Endpoints

#### GET `/ml/recommendations`
Get AI-powered train induction recommendations using Agno teams.

**Response:**
```json
{
  "recommendations": [
    {
      "train_id": "KM001",
      "priority": "high",
      "action": "induct",
      "confidence": 95,
      "reasoning": ["All fitness certificates valid", "High operational readiness"],
      "operational_readiness": 0.92,
      "fitness_status": "Valid",
      "job_card_status": "Active",
      "maintenance_status": "Closed",
      "mileage_km": 23523,
      "branding_priority": "High"
    }
  ],
  "source": "agno_teams"
}
```

#### GET `/ml/maintenance-recommendations`
Get AI-powered maintenance recommendations using Agno teams.

**Response:**
```json
{
  "recommendations": [
    {
      "train_id": "KM008",
      "priority": "critical",
      "maintenance_type": "emergency",
      "estimated_duration": "2-4 hours",
      "reasoning": ["Fitness certificate expired", "Critical safety issue"],
      "fitness_status": "Expired",
      "maintenance_status": "Open",
      "mileage_km": 23135
    }
  ],
  "source": "agno_teams"
}
```

#### POST `/ml/chat`
Enhanced chatbot using Agno operations team.

**Request:**
```json
{
  "question": "What trains are ready for induction?",
  "history": [
    {"role": "user", "content": "Previous question"},
    {"role": "assistant", "content": "Previous answer"}
  ]
}
```

**Response:**
```json
{
  "answer": "Based on current data, I recommend KM001 and KM002 for induction...",
  "model": "llama-3.1-70b-versatile",
  "citations": ["agno_teams"]
}
```

## Frontend Integration

The frontend automatically uses Agno teams when available:

- **Recommendations Panel**: Shows AI-powered induction recommendations
- **Chatbot**: Enhanced conversational AI with operational context
- **Maintenance View**: Displays intelligent maintenance recommendations

## Testing

Run the integration test to verify everything is working:

```bash
python test-agno-integration.py
```

This will test:
- Agno teams initialization
- Recommendation generation
- Chat functionality
- API endpoints

## Fallback Behavior

The system gracefully falls back to rule-based recommendations if:
- Agno is not installed
- API keys are not configured
- Agno teams fail to initialize

## Configuration Options

### Model Selection

You can configure different models in the `agno_teams.py` file:

```python
# Groq models (default)
model_id = "llama-3.1-70b-versatile"  # Fast and efficient
model_id = "llama-3.1-8b-instant"     # Even faster

# OpenAI models
model_id = "gpt-4o"                    # Most capable
model_id = "gpt-4o-mini"               # Faster and cheaper
```

### Team Customization

You can customize team behavior by modifying the agent descriptions in `agno_teams.py`:

```python
Agent(
    name="Induction Analyst",
    model=self._get_model(),
    description="""Your custom description here...""",
    markdown=False
)
```

## Monitoring

Check the health endpoint to monitor Agno integration:

```bash
curl http://localhost:4000/ml/health
```

Response includes:
- `agno_available`: Whether Agno is installed
- `agno_teams_available`: Whether teams module is available
- `agno_teams_initialized`: Whether teams are successfully initialized

## Troubleshooting

### Common Issues

1. **Agno not installed**
   ```bash
   pip install agno
   ```

2. **API key not set**
   ```bash
   export GROQ_API_KEY=your_key_here
   ```

3. **Teams not initializing**
   - Check CSV data is loaded
   - Verify API key is valid
   - Check logs for error messages

4. **Slow responses**
   - Try a faster model like `llama-3.1-8b-instant`
   - Reduce the number of recommendations requested

### Debug Mode

Enable debug logging by setting:

```env
LOG_LEVEL=DEBUG
```

## Performance Considerations

- **Response Time**: Agno teams add ~2-5 seconds to recommendation generation
- **Cost**: Each API call costs based on model usage
- **Caching**: Recommendations are cached for 5 minutes to reduce API calls

## Future Enhancements

- **Memory Integration**: Persistent conversation memory
- **Knowledge Base**: Integration with operational documentation
- **Multi-modal**: Support for images and documents
- **Workflow Automation**: Automated decision workflows

## Support

For issues with Agno integration:
1. Check the [Agno documentation](https://docs.agno.com/introduction)
2. Verify your API keys and model access
3. Review the test script output
4. Check the ML service logs

---

*This integration leverages Agno's powerful multi-agent capabilities to provide intelligent, context-aware recommendations for KMRL train operations.*




