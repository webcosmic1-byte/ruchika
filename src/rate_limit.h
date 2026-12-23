// rate_limit.h — per IP throttle (memory me)
#pragma once

#include <string>

// Allowed ho to khaali string, warna refuse karne ki wajah.
std::string rate_check(const std::string& ip);
