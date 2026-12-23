// rate_limit.cpp
#include "rate_limit.h"

#include "config.h"

#include <ctime>
#include <map>
#include <mutex>
#include <vector>

namespace {

struct IpRecord {
    std::time_t last_submit = 0;
    std::vector<std::time_t> recent;
};

std::mutex g_mutex;
std::map<std::string, IpRecord> g_records;

}  // namespace

std::string rate_check(const std::string& ip)
{
    const Config& cfg = config();
    std::lock_guard<std::mutex> lock(g_mutex);

    std::time_t now = std::time(nullptr);

    if (g_records.size() > 5000) {
        g_records.clear();  // memory bounded rahe
    }

    IpRecord& rec = g_records[ip];

    if (rec.last_submit != 0 && (now - rec.last_submit) < cfg.submit_cooldown_sec) {
        return "Please wait a few seconds before trying again.";
    }

    std::vector<std::time_t> kept;
    for (std::time_t t : rec.recent) {
        if (now - t < 3600) kept.push_back(t);
    }
    rec.recent = kept;

    if (static_cast<int>(rec.recent.size()) >= cfg.max_per_window) {
        return "Too many submissions from this connection.";
    }

    rec.last_submit = now;
    rec.recent.push_back(now);
    return "";
}
