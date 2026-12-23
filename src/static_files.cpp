// static_files.cpp
#include "static_files.h"

#include "config.h"
#include "util.h"

#include <fstream>
#include <sstream>

namespace {

const char* content_type_for(const std::string& ext)
{
    if (ext == "html" || ext == "htm") return "text/html; charset=utf-8";
    if (ext == "css")  return "text/css; charset=utf-8";
    if (ext == "js")   return "application/javascript; charset=utf-8";
    if (ext == "json") return "application/json; charset=utf-8";
    if (ext == "mp3")  return "audio/mpeg";
    if (ext == "png")  return "image/png";
    if (ext == "jpg" || ext == "jpeg") return "image/jpeg";
    if (ext == "webp") return "image/webp";
    if (ext == "svg")  return "image/svg+xml";
    if (ext == "ico")  return "image/x-icon";
    if (ext == "txt")  return "text/plain; charset=utf-8";
    return "application/octet-stream";
}

}  // namespace

crow::response serve_file(const std::string& relative)
{
    // public/ se bahar nikalne ki koshish block karo
    if (relative.find("..") != std::string::npos ||
        relative.find('\\') != std::string::npos) {
        return crow::response(400, "Bad request");
    }

    const std::string path = config().public_dir + "/" + relative;

    std::ifstream file(path, std::ios::binary);
    if (!file) {
        crow::response res(404);
        res.set_header("Content-Type", "text/plain; charset=utf-8");
        res.body = "Not found";
        return res;
    }

    std::ostringstream buffer;
    buffer << file.rdbuf();

    size_t dot = relative.find_last_of('.');
    std::string ext = (dot == std::string::npos) ? "" : relative.substr(dot + 1);

    crow::response res(200, buffer.str());
    res.set_header("Content-Type", content_type_for(ext));
    res.set_header("X-Content-Type-Options", "nosniff");
    return res;
}

crow::response json_response(int code, const std::string& body)
{
    crow::response res(code, body);
    res.set_header("Content-Type", "application/json; charset=utf-8");
    res.set_header("X-Content-Type-Options", "nosniff");
    return res;
}

crow::response json_error(int code, const std::string& message)
{
    return json_response(code,
        "{\"success\":false,\"message\":\"" + json_escape(message) + "\"}");
}
