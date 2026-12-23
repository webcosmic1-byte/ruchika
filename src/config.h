// config.h — environment se settings padhta hai
#pragma once

#include <string>

struct Config {
    std::string sheets_url;
    std::string sheets_secret;
    std::string contact_email;
    std::string public_dir;
    std::string user_agent;
    int submit_cooldown_sec;
    int max_per_window;
    int port;
};

// Process ke shuru hone par ek baar banta hai.
const Config& config();
