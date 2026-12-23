# C++ (Crow) backend — Render / Docker
#
# FIX: Crow 1.3.5 standalone Asio use karta hai (#include <asio.hpp>),
# Boost.Asio nahi. Isliye libboost-all-dev ki jagah libasio-dev chahiye,
# aur link me -lboost_system hata diya.

FROM debian:bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update && apt-get install -y --no-install-recommends \
        g++ \
        make \
        curl \
        ca-certificates \
        libasio-dev \
        libcurl4-openssl-dev \
        zlib1g-dev \
        tzdata \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

RUN curl -fsSL -o crow.h \
    https://github.com/CrowCpp/Crow/releases/download/v1.3.5/crow_all.h

COPY src ./src
COPY public ./public

RUN g++ -O2 -std=c++17 -pthread -I. src/*.cpp -o server -lcurl -lz

ENV PORT=8080
EXPOSE 8080

CMD ["./server"]