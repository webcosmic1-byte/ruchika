// config.cpp
#include "config.h"

#include <cstdlib>

static std::string env_or(const char* key, const std::string& fallback)
{
    const char* value = std::getenv(key);
    if (value == nullptr || *value == '\0') return fallback;
    return std::string(value);
}

const Config& config()
{
    static const Config instance = [] {
        Config c;
        c.sheets_url   = env_or("SHEETS_WEBHOOK_URL", "");
        c.sheets_secret = env_or("SHEETS_SECRET", "change-this-to-something-random");
        c.contact_email = env_or("CONTACT_EMAIL", "webcosmic1@gmail.com");
        c.public_dir   = env_or("PUBLIC_DIR", "public");
        c.user_agent   = "PremRuchikaSite/5.0 (+" + c.contact_email + ")";
        c.submit_cooldown_sec = 20;
        c.max_per_window = 15;

        int port = 8080;
        const char* port_env = std::getenv("PORT");
        if (port_env != nullptr) {
            int parsed = std::atoi(port_env);
            if (parsed > 0) port = parsed;
        }
        c.port = port;
        return c;
    }();
    return instance;
}
