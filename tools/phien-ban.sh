#!/bin/bash
# Chạy trước mỗi lần đẩy lên GitHub: đổi số phiên bản để máy học sinh tải bản mới đồng bộ
cd "$(dirname "$0")/.." && V=$(date +%Y%m%d%H%M) && sed -i -E "s/\?v=[0-9]+/?v=$V/g; s/THH_V = \"[0-9]+\"/THH_V = \"$V\"/" index.html && echo "phiên bản $V"
