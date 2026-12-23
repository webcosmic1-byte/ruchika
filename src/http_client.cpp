// http_client.cpp
#include "http_client.h"

#include "config.h"
#include "util.h"

#include "crow.h"

#include <curl/curl.h>

#include <cstdio>

namespace {

size_t write_cb(char* ptr, size_t size, size_t nmemb, void* userdata)
{
    size_t total = size * nmemb;
    static_cast<std::string*>(userdata)->append(ptr, total);
    return total;
}

}  // namespace

bool http_request(const std::string& url,
                  const std::string& post_body,
                  std::string& response_out,
                  std::string& error_out)
{
    CURL* curl = curl_easy_init();
    if (curl == nullptr) {
        error_out = "curl init failed";
        return false;
    }

    const Config& cfg = config();

    struct curl_slist* headers = nullptr;
    headers = curl_slist_append(headers, ("User-Agent: " + cfg.user_agent).c_str());
    headers = curl_slist_append(headers, "Accept: application/json");
    if (!post_body.empty()) {
        headers = curl_slist_append(headers, "Content-Type: application/json");
    }

    curl_easy_setopt(curl, CURLOPT_URL, url.c_str());
    curl_easy_setopt(curl, CURLOPT_HTTPHEADER, headers);
    curl_easy_setopt(curl, CURLOPT_WRITEFUNCTION, write_cb);
    curl_easy_setopt(curl, CURLOPT_WRITEDATA, &response_out);
    curl_easy_setopt(curl, CURLOPT_TIMEOUT, 25L);
    curl_easy_setopt(curl, CURLOPT_FOLLOWLOCATION, 1L);
    curl_easy_setopt(curl, CURLOPT_MAXREDIRS, 5L);

    if (!post_body.empty()) {
        curl_easy_setopt(curl, CURLOPT_POST, 1L);
        curl_easy_setopt(curl, CURLOPT_POSTFIELDS, post_body.c_str());
        curl_easy_setopt(curl, CURLOPT_POSTFIELDSIZE,
                         static_cast<long>(post_body.size()));
    }

    CURLcode code = curl_easy_perform(curl);
    bool ok = (code == CURLE_OK);

    if (!ok) {
        error_out = curl_easy_strerror(code);
    } else {
        long status = 0;
        curl_easy_getinfo(curl, CURLINFO_RESPONSE_CODE, &status);
        if (status >= 400) {
            ok = false;
            error_out = "http " + std::to_string(status);
        }
    }

    curl_slist_free_all(headers);
    curl_easy_cleanup(curl);
    return ok;
}

bool send_to_sheet(const std::string& payload_json, std::string& error_out)
{
    const Config& cfg = config();

    if (cfg.sheets_url.empty()) {
        error_out = "SHEETS_WEBHOOK_URL is not configured";
        return false;
    }

    std::string response;
    return http_request(cfg.sheets_url, payload_json, response, error_out);
}

std::string reverse_geocode(double lat, double lon)
{
    char url[512];
    std::snprintf(url, sizeof(url),
                  "https://nominatim.openstreetmap.org/reverse?format=jsonv2"
                  "&lat=%.6f&lon=%.6f&zoom=18&addressdetails=1&accept-language=en",
                  lat, lon);

    std::string response;
    std::string error;
    if (!http_request(url, "", response, error)) {
        return "";
    }

    auto parsed = crow::json::load(response);
    if (!parsed || !parsed.has("display_name")) {
        return "";
    }
    return clamp_text(parsed["display_name"].s(), 400);
}
