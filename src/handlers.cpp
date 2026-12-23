// handlers.cpp
#include "handlers.h"

#include "config.h"
#include "http_client.h"
#include "rate_limit.h"
#include "static_files.h"
#include "util.h"

#include <cstdio>
#include <string>

namespace {

std::string client_ip(const crow::request& req)
{
    for (const char* header : {"CF-Connecting-IP", "X-Forwarded-For", "X-Real-IP"}) {
        std::string value = req.get_header_value(header);
        if (value.empty()) continue;

        size_t comma = value.find(',');
        if (comma != std::string::npos) value = value.substr(0, comma);

        value = trim(value);
        if (!value.empty()) return value;
    }
    return req.remote_ip_address.empty() ? "unknown" : req.remote_ip_address;
}

// Har payload me ye common fields jaate hain
std::string base_fields(const crow::request& req, const std::string& ip,
                        const std::string& type)
{
    const Config& cfg = config();
    std::string out;
    out += "\"secret\":\"" + json_escape(cfg.sheets_secret) + "\",";
    out += "\"type\":\"" + type + "\",";
    out += "\"time\":\"" + json_escape(now_ist()) + "\",";
    out += "\"ip\":\"" + json_escape(ip) + "\",";
    out += "\"browser\":\"" +
           json_escape(clamp_text(req.get_header_value("User-Agent"), 250)) + "\"";
    return out;
}

std::string format_coord(double value)
{
    char buf[32];
    std::snprintf(buf, sizeof(buf), "%.6f", value);
    return std::string(buf);
}

}  // namespace

crow::response handle_quiz(const crow::request& req)
{
    const std::string ip = client_ip(req);

    std::string refusal = rate_check(ip);
    if (!refusal.empty()) return json_error(429, refusal);

    auto body = crow::json::load(req.body);
    if (!body || !body.has("answers")) {
        return json_error(400, "No answers received.");
    }

    auto answers = body["answers"];
    if (answers.t() != crow::json::type::List || answers.size() == 0) {
        return json_error(400, "No answers received.");
    }

    std::string items;
    bool first = true;

    for (size_t i = 0; i < answers.size() && i < 20; ++i) {
        auto item = answers[i];
        if (item.t() != crow::json::type::Object) continue;
        if (!item.has("question") || !item.has("answer")) continue;

        std::string question = clamp_text(trim(item["question"].s()), 300);
        std::string answer   = clamp_text(trim(item["answer"].s()), 500);
        if (question.empty() || answer.empty()) continue;

        if (!first) items += ",";
        items += "{\"question\":\"" + json_escape(question) + "\",";
        items += "\"answer\":\"" + json_escape(answer) + "\"}";
        first = false;
    }

    if (first) {
        return json_error(400, "Answers were empty.");
    }

    std::string payload = "{" + base_fields(req, ip, "quiz") +
                          ",\"answers\":[" + items + "]}";

    std::string error;
    if (!send_to_sheet(payload, error)) {
        CROW_LOG_ERROR << "sheet forward failed: " << error;
        return json_error(502, "Could not save right now.");
    }

    return json_response(200, "{\"success\":true,\"message\":\"Answers saved.\"}");
}

crow::response handle_location(const crow::request& req)
{
    const std::string ip = client_ip(req);

    std::string refusal = rate_check(ip);
    if (!refusal.empty()) return json_error(429, refusal);

    auto body = crow::json::load(req.body);
    if (!body || !body.has("lat") || !body.has("lon")) {
        return json_error(400, "Coordinates missing.");
    }

    const double lat = body["lat"].d();
    const double lon = body["lon"].d();

    if (lat < -90.0 || lat > 90.0 || lon < -180.0 || lon > 180.0) {
        return json_error(400, "Coordinates out of range.");
    }

    const std::string address = reverse_geocode(lat, lon);

    std::string payload = "{" + base_fields(req, ip, "location") +
                          ",\"latitude\":" + format_coord(lat) +
                          ",\"longitude\":" + format_coord(lon) +
                          ",\"address\":\"" + json_escape(address) + "\"}";

    std::string error;
    if (!send_to_sheet(payload, error)) {
        CROW_LOG_ERROR << "sheet forward failed: " << error;
        return json_error(502, "Could not save right now.");
    }

    return json_response(200,
        "{\"success\":true,\"address\":\"" + json_escape(address) + "\"}");
}
