// static_files.h — public/ folder serve karta hai + JSON responses
#pragma once

#include "crow.h"

#include <string>

crow::response serve_file(const std::string& relative);
crow::response json_response(int code, const std::string& body);
crow::response json_error(int code, const std::string& message);
