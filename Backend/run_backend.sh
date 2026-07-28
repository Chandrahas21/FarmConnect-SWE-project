#!/bin/bash

python3 -m app.main

echo "Cleaning up __pycache__ folders..."
find . -type d -name "__pycache__" -exec rm -r {} +
