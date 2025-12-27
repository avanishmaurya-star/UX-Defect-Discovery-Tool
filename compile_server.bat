@echo off
echo Compiling C++ HTTP Server...
echo.

REM Try to find a C++ compiler
where g++ >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Using g++ compiler...
    g++ -std=c++17 -o server.exe server.cpp -lws2_32
    if %ERRORLEVEL% EQU 0 (
        echo.
        echo Compilation successful! Run server.exe to start the server.
        echo.
    ) else (
        echo Compilation failed!
    )
) else (
    where cl >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo Using MSVC compiler...
        cl /EHsc server.cpp ws2_32.lib
        if %ERRORLEVEL% EQU 0 (
            echo.
            echo Compilation successful! Run server.exe to start the server.
            echo.
        ) else (
            echo Compilation failed!
        )
    ) else (
        echo.
        echo ERROR: No C++ compiler found!
        echo.
        echo Please install one of the following:
        echo   1. MinGW-w64 (includes g++)
        echo   2. Microsoft Visual Studio (includes cl)
        echo.
        echo Or download MinGW from: https://www.mingw-w64.org/
        echo.
        pause
    )
)

