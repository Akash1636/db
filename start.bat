@echo off
echo Starting Course Management System...
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo Python is not installed or not in PATH
    pause
    exit /b 1
)

REM Start backend API in background
echo Starting Backend API on port 5001...
start /B python api.py

REM Wait 2 seconds for API to start
timeout /t 2 /nobreak >nul

REM Start frontend server
echo Starting Frontend on port 8000...
echo.
echo Open your browser and go to: http://localhost:8000
echo.
echo Press Ctrl+C to stop all servers
python -m http.server 8000
