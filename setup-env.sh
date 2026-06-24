#!/bin/bash
# Environment setup for building GitHub GUI without sudo
# Source this file: source setup-env.sh

export PKG_CONFIG_PATH="/home/ljh/local/sysroot/usr/lib/x86_64-linux-gnu/pkgconfig:/home/ljh/local/sysroot/usr/lib/pkgconfig:/home/ljh/local/sysroot/usr/share/pkgconfig"
export C_INCLUDE_PATH="/home/ljh/local/sysroot/usr/include:/home/ljh/local/sysroot/usr/include/x86_64-linux-gnu"
export LIBRARY_PATH="/usr/lib/x86_64-linux-gnu:/home/ljh/local/sysroot/usr/lib/x86_64-linux-gnu"
export LD_LIBRARY_PATH="/usr/lib/x86_64-linux-gnu:/home/ljh/local/sysroot/usr/lib/x86_64-linux-gnu:$LD_LIBRARY_PATH"

# Rust environment
source ~/.cargo/env 2>/dev/null

echo "Environment ready. Use 'npm run tauri dev' to start development."
