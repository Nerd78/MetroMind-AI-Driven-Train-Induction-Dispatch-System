@echo off
echo Creating .env file for server...

cd server

echo PORT=4000 > .env
echo MONGO_URI=^<YOUR_MONGO_URI^> >> .env
echo JWT_SECRET=idk; >> .env
echo. >> .env
echo # ML service (FastAPI) >> .env
echo ML_SERVICE_URL=http://localhost:8000 >> .env
echo. >> .env
echo # Ollama Mistral LLM >> .env
echo OLLAMA_HOST=http://localhost:11434 >> .env
echo OLLAMA_MODEL=mistral >> .env

echo ✅ .env file created successfully!
echo.
echo Now restart your server with: npm run dev
pause

