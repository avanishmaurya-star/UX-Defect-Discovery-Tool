@echo off
echo Starting Payment Confusion Detector Server...
echo.

if exist server.exe (
    server.exe 8000 .
) else (
    echo server.exe not found!
    echo.
    echo Please compile the server first by running: compile_server.bat
    echo.
    pause
)

