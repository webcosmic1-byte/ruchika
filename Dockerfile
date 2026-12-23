# C++ (Crow) backend — Render / Docker
#
# NOTE: Crow header ka naam "crow.h" rakha hai, kyunki src/*.cpp me
# #include "crow.h" hai. Pehle "crow_all.h" naam se download ho raha tha
# jisse build fail hota.

FROM debian:bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update && apt-get install -y --no-install-recommends \
        g++ \
        make \
        curl \
        ca-certificates \
        libboost-all-dev \
        libcurl4-openssl-dev \
        zlib1g-dev \
        tzdata \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

RUN curl -fsSL -o crow.h \
    https://github.com/CrowCpp/Crow/releases/download/v1.3.5/crow_all.h

COPY src ./src
COPY public ./public

RUN g++ -O2 -std=c++17 -pthread -I. src/*.cpp -o server -lcurl -lboost_system -lz

ENV PORT=8080
EXPOSE 8080

CMD ["./server"]
