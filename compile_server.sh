#!/bin/bash

echo "Compiling C++ HTTP Server..."
echo ""

# Check for g++ compiler
if command -v g++ &> /dev/null; then
    echo "Using g++ compiler..."
    g++ -std=c++17 -o server server.cpp -pthread
    if [ $? -eq 0 ]; then
        echo ""
        echo "Compilation successful! Run ./server to start the server."
        echo ""
    else
        echo "Compilation failed!"
        exit 1
    fi
elif command -v clang++ &> /dev/null; then
    echo "Using clang++ compiler..."
    clang++ -std=c++17 -o server server.cpp -pthread
    if [ $? -eq 0 ]; then
        echo ""
        echo "Compilation successful! Run ./server to start the server."
        echo ""
    else
        echo "Compilation failed!"
        exit 1
    fi
else
    echo ""
    echo "ERROR: No C++ compiler found!"
    echo ""
    echo "Please install g++ or clang++:"
    echo "  Ubuntu/Debian: sudo apt-get install g++"
    echo "  macOS: xcode-select --install"
    echo "  Or use: brew install gcc"
    echo ""
    exit 1
fi

