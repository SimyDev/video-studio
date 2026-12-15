#!/bin/sh
set -eu
cd "$(dirname "$0")"
clang++ -std=c++17 -ffast-math -O3 -fPIC -shared engine.cpp -o engine.so
