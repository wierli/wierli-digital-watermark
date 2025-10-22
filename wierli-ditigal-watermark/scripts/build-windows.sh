#! /bin/bash

echo -e "Start running the script..."
cd ../

echo -e "Start building the app for windows platform..."

wails build --clean --platform windows/amd64

cd ./wierli-ditigal-watermark/build/bin

upx --best --brute -o wierli-ditigal-watermark-compressed.exe wierli-ditigal-watermark.exe

echo -e "End running the script!"
