FROM node:18-bullseye

# Install g++ for C++ compilation
RUN apt-get update && \
    apt-get install -y g++ build-essential && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy everything
COPY . .

# Install frontend dependencies
RUN npm install

# Install backend dependencies
RUN cd backend && npm install

# Build React frontend → dist/
RUN npm run build

# Compile C++ binary
RUN g++ -o backend/loader backend/loader.cpp -std=c++17

EXPOSE 3001

ENV NODE_ENV=production

CMD ["node", "backend/server.js"]
