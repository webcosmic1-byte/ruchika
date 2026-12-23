// util.cpp
#include "util.h"

#include <cstdio>
#include <ctime>

std::string json_escape(const std::string& in)
{
    std::string out;
    out.reserve(in.size() + 16);

    for (unsigned char c : in) {
        switch (c) {
            case '"':  out += "\\\""; break;
            case '\\': out += "\\\\"; break;
            case '\n': out += "\\n";  break;
            case '\r': out += "\\r";  break;
            case '\t': out += "\\t";  break;
            default:
                if (c < 0x20) {
                    char buf[8];
                    std::snprintf(buf, sizeof(buf), "\\u%04x", c);
                    out += buf;
                } else {
                    out += static_cast<char>(c);
                }
        }
    }
    return out;
}

std::string now_ist()
{
    std::time_t t = std::time(nullptr);
    std::tm tm_buf{};
    localtime_r(&t, &tm_buf);

    char buf[32];
    std::strftime(buf, sizeof(buf), "%Y-%m-%d %H:%M:%S", &tm_buf);
    return std::string(buf);
}

std::string trim(const std::string& s)
{
    const char* ws = " \t\n\r\f\v";

    size_t start = s.find_first_not_of(ws);
    if (start == std::string::npos) return "";

    size_t end = s.find_last_not_of(ws);
    return s.substr(start, end - start + 1);
}

std::string clamp_text(const std::string& s, size_t max_len)
{
    if (s.size() <= max_len) return s;

    // UTF-8 sequence ko beech se na kaato
    size_t cut = max_len;
    while (cut > 0 && (static_cast<unsigned char>(s[cut]) & 0xC0) == 0x80) {
        --cut;
    }
    return s.substr(0, cut);
}
