// main.cpp — Crow app aur routes
#include "crow.h"

#include "config.h"
#include "handlers.h"
#include "static_files.h"

#include <curl/curl.h>

#include <ctime>

int main()
{
    setenv("TZ", "Asia/Kolkata", 1);
    tzset();

    curl_global_init(CURL_GLOBAL_DEFAULT);

    crow::SimpleApp app;

    CROW_ROUTE(app, "/health")([] {
        return json_response(200, "{\"ok\":true}");
    });

    CROW_ROUTE(app, "/api/quiz").methods(crow::HTTPMethod::POST)
    ([](const crow::request& req) {
        return handle_quiz(req);
    });

    CROW_ROUTE(app, "/api/location").methods(crow::HTTPMethod::POST)
    ([](const crow::request& req) {
        return handle_location(req);
    });

    CROW_ROUTE(app, "/")([] {
        return serve_file("index.html");
    });

    CROW_ROUTE(app, "/<path>")([](const std::string& path) {
        return serve_file(path);
    });

    const int port = config().port;
    CROW_LOG_INFO << "listening on port " << port;

    app.port(static_cast<uint16_t>(port)).multithreaded().run();

    curl_global_cleanup();
    return 0;
}
