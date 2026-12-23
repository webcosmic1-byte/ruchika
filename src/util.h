// util.h — chhote helpers
#pragma once

#include <string>

std::string json_escape(const std::string& in);
std::string now_ist();
std::string trim(const std::string& s);
std::string clamp_text(const std::string& s, size_t max_len);
