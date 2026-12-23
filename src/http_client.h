// http_client.h — libcurl wrapper
#pragma once

#include <string>

// GET (post_body khaali) ya POST JSON. Success par true.
bool http_request(const std::string& url,
                  const std::string& post_body,
                  std::string& response_out,
                  std::string& error_out);

// Payload ko Google Apps Script webhook par bhejta hai.
bool send_to_sheet(const std::string& payload_json, std::string& error_out);

// OpenStreetMap Nominatim se address nikalta hai. Fail par khaali string.
std::string reverse_geocode(double lat, double lon);
