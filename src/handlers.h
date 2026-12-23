// handlers.h — API endpoints
#pragma once

#include "crow.h"

crow::response handle_quiz(const crow::request& req);
crow::response handle_location(const crow::request& req);
