#include <iostream>
#include <fstream>
#include <string>
#include <sstream>

#ifdef _WIN32
#include <winsock2.h>
#include <ws2tcpip.h>
#pragma comment(lib, "ws2_32.lib")
#else
#include <sys/socket.h>
#include <netinet/in.h>
#include <arpa/inet.h>
#include <unistd.h>
#endif

class SimpleHTTPServer {
private:
    int port;
    std::string directory;

    std::string getMimeType(const std::string& filepath) {
        std::string ext = filepath.substr(filepath.find_last_of(".") + 1);
        if (ext == "html") return "text/html";
        if (ext == "css") return "text/css";
        if (ext == "js") return "application/javascript";
        if (ext == "json") return "application/json";
        if (ext == "png") return "image/png";
        if (ext == "jpg" || ext == "jpeg") return "image/jpeg";
        if (ext == "gif") return "image/gif";
        if (ext == "svg") return "image/svg+xml";
        return "text/plain";
    }

    std::string readFile(const std::string& filepath) {
        std::ifstream file(filepath, std::ios::binary);
        if (!file.is_open()) {
            return "";
        }
        std::ostringstream buffer;
        buffer << file.rdbuf();
        return buffer.str();
    }

    std::string createResponse(int statusCode, const std::string& statusText, 
                               const std::string& contentType, const std::string& body) {
        std::ostringstream response;
        response << "HTTP/1.1 " << statusCode << " " << statusText << "\r\n";
        response << "Content-Type: " << contentType << "\r\n";
        response << "Content-Length: " << body.length() << "\r\n";
        response << "Access-Control-Allow-Origin: *\r\n";
        response << "Connection: close\r\n\r\n";
        response << body;
        return response.str();
    }

    void handleRequest(int clientSocket) {
        char buffer[4096] = {0};
        int bytesReceived = recv(clientSocket, buffer, sizeof(buffer) - 1, 0);
        
        if (bytesReceived <= 0) {
#ifdef _WIN32
            closesocket(clientSocket);
#else
            close(clientSocket);
#endif
            return;
        }

        std::string request(buffer);
        std::istringstream requestStream(request);
        std::string method, path, protocol;
        requestStream >> method >> path >> protocol;

        // Default to index.html
        if (path == "/") {
            path = "/index.html";
        }

        // Remove leading slash
        if (path[0] == '/') {
            path = path.substr(1);
        }

        std::string filepath = directory + "/" + path;
        
        // Security: prevent directory traversal
        if (filepath.find("..") != std::string::npos) {
            std::string response = createResponse(403, "Forbidden", "text/plain", "Forbidden");
            send(clientSocket, response.c_str(), response.length(), 0);
#ifdef _WIN32
            closesocket(clientSocket);
#else
            close(clientSocket);
#endif
            return;
        }

        std::string content = readFile(filepath);
        
        if (content.empty()) {
            std::string notFound = "<html><body><h1>404 Not Found</h1><p>File not found: " + path + "</p></body></html>";
            std::string response = createResponse(404, "Not Found", "text/html", notFound);
            send(clientSocket, response.c_str(), response.length(), 0);
        } else {
            std::string mimeType = getMimeType(filepath);
            std::string response = createResponse(200, "OK", mimeType, content);
            send(clientSocket, response.c_str(), response.length(), 0);
        }

#ifdef _WIN32
        closesocket(clientSocket);
#else
        close(clientSocket);
#endif
    }

public:
    SimpleHTTPServer(int p, const std::string& dir) : port(p), directory(dir) {}

    void start() {
#ifdef _WIN32
        WSADATA wsaData;
        if (WSAStartup(MAKEWORD(2, 2), &wsaData) != 0) {
            std::cerr << "WSAStartup failed" << std::endl;
            return;
        }
#endif

        int serverSocket = socket(AF_INET, SOCK_STREAM, 0);
        if (serverSocket < 0) {
            std::cerr << "Socket creation failed" << std::endl;
            return;
        }

        int opt = 1;
#ifdef _WIN32
        setsockopt(serverSocket, SOL_SOCKET, SO_REUSEADDR, (char*)&opt, sizeof(opt));
#else
        setsockopt(serverSocket, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));
#endif

        struct sockaddr_in address;
        address.sin_family = AF_INET;
        address.sin_addr.s_addr = INADDR_ANY;
        address.sin_port = htons(port);

        if (bind(serverSocket, (struct sockaddr*)&address, sizeof(address)) < 0) {
            std::cerr << "Bind failed" << std::endl;
            return;
        }

        if (listen(serverSocket, 10) < 0) {
            std::cerr << "Listen failed" << std::endl;
            return;
        }

        std::cout << "========================================" << std::endl;
        std::cout << "  Payment Confusion Detector Server" << std::endl;
        std::cout << "========================================" << std::endl;
        std::cout << "Server running on http://localhost:" << port << std::endl;
        std::cout << "Serving directory: " << directory << std::endl;
        std::cout << "Press Ctrl+C to stop the server" << std::endl;
        std::cout << "========================================" << std::endl;

        while (true) {
            struct sockaddr_in clientAddress;
            socklen_t clientAddrLen = sizeof(clientAddress);
            int clientSocket = accept(serverSocket, (struct sockaddr*)&clientAddress, &clientAddrLen);

            if (clientSocket < 0) {
                continue;
            }

            handleRequest(clientSocket);
        }

#ifdef _WIN32
        closesocket(serverSocket);
        WSACleanup();
#else
        close(serverSocket);
#endif
    }
};

int main(int argc, char* argv[]) {
    int port = 8000;
    std::string directory = ".";

    if (argc > 1) {
        port = std::stoi(argv[1]);
    }
    if (argc > 2) {
        directory = argv[2];
    }

    SimpleHTTPServer server(port, directory);
    server.start();

    return 0;
}

