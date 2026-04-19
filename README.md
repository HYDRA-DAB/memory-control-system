<div align="center">

# 💎 Memory Control System

**Visualizing the Absolute Loader — where C++ meets the web**

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)
[![C++17](https://img.shields.io/badge/C++-17-00599C?style=for-the-badge&logo=cplusplus&logoColor=white)](https://isocpp.org)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-4.2-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Three.js](https://img.shields.io/badge/Three.js-r184-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org)
[![License](https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge)](LICENSE)

[🚀 Live Demo](https://mcs-demo.onrender.com) · [📄 Report Bug](https://github.com/your-org/memory-system/issues)

<br />

<img src="public/arch-diagram.png" alt="MCS Architecture Diagram" width="720" />

</div>

---

## 📑 Table of Contents

- [About the Project](#-about-the-project)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Features](#-features)
- [Getting Started](#-getting-started)
- [Deployment](#-deployment-rendercom)
- [Team](#-team)
- [License](#-license)

---

## 🧠 About the Project

The **Memory Control System (MCS)** is an interactive, real-time visualization of the **Absolute Loader algorithm** — one of the earliest and most fundamental mechanisms in operating systems.

> *"How do instructions actually get from a compiled object file into memory before the CPU executes them?"*

Most students read about this in textbooks but never get to **see** it happen. MCS bridges that gap by connecting a native **C++17 simulation engine** (for accuracy) with a modern **React web interface** (for interactivity), letting users input SIC/XE object code and watch it load into memory — byte by byte, in real time.

---

## 🏗 Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                        BROWSER                               │
│                                                              │
│   User Input ──▶ React Frontend ──▶ fetch('/api/load')       │
│                       │                     │                │
│                       ▼                     │                │
│              ┌─────────────────┐            │                │
│              │  JS Fallback    │◀── if backend unavailable   │
│              │  absoluteLoader │            │                │
│              └─────────────────┘            │                │
└─────────────────────────────────────────────┼────────────────┘
                                              │
                                              ▼
┌──────────────────────────────────────────────────────────────┐
│                     NODE.JS SERVER                           │
│                                                              │
│   Express API ──▶ child_process.execFile ──▶ C++ Binary      │
│                                                              │
│   ┌──────────────────────────────────────────────────┐       │
│   │              loader.cpp (C++17)                  │       │
│   │                                                  │       │
│   │  stdin ──▶ Parse H/T/E Records ──▶ Build Memory  │       │
│   │              Map ──▶ JSON stdout                 │       │
│   └──────────────────────────────────────────────────┘       │
│                                                              │
│   Response: { memoryMap, log, header }                       │
└──────────────────────────────────────────────────────────────┘
```

The C++ engine runs **server-side** via `child_process.execFile` — object code is piped to `stdin`, and structured JSON is returned via `stdout`.

---

## 🛠 Tech Stack

| Layer | Technology | Version |
|---|---|---|
| **Frontend** | React | 19.2 |
| **Build Tool** | Vite | 8.0 |
| **Styling** | TailwindCSS | 4.2 |
| **Animation** | Framer Motion | 12.38 |
| **3D Rendering** | Three.js (R3F + Drei) | r184 |
| **Backend** | Express (Node.js) | 4.21 |
| **Core Engine** | C++17 (g++) | — |
| **Integration** | child_process.execFile | Node built-in |
| **Deployment** | Docker → Render.com | — |

---

## ✨ Features

| | Feature | Description |
|---|---|---|
| 📝 | **Object Code Parser** | Reads SIC/XE format with H, T, E, and M records |
| 📦 | **Memory Loader** | Maps parsed instructions to fixed memory addresses in real time |
| ▶️ | **Execution Tracker** | Steps through loaded instructions with a live execution log |
| 🧊 | **3D Memory Grid** | Three.js-powered visualization — cells animate from Empty → Loaded |
| 📊 | **Live Statistics** | Memory utilization, byte counts, and address ranges update instantly |
| 📋 | **Sample Programs** | Pre-loaded object code examples for instant demo |
| 🔄 | **JS Fallback** | Client-side loader mirrors the C++ engine when backend is unreachable |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- **g++** with C++17 support

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/memory-system.git
cd memory-system

# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### Compile the C++ Engine

```bash
g++ -o backend/loader backend/loader.cpp -std=c++17
```

### Run Locally

Open **two terminals**:

```bash
# Terminal 1 — Backend (port 3001)
cd backend
npm start
```

```bash
# Terminal 2 — Frontend (port 5173)
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) — the Vite dev proxy forwards `/api` requests to the backend.

### Docker

```bash
# Build the container
docker build -t mcs .

# Run it
docker run -p 3001:3001 mcs
```

---

## ☁️ Deployment (Render.com)

The Docker container packages both the React frontend (built static files served by Express) and the C++ engine (compiled inside the image with `g++`).

**Steps:**

1. **Fork** this repository
2. Go to [Render.com](https://render.com) → **New Web Service**
3. **Connect** your GitHub repo
4. Set **Environment** to `Docker`
5. Add environment variables:
   ```
   PORT=3001
   NODE_ENV=production
   ```
6. Click **Deploy** → Render builds the Dockerfile and starts the service

---

## 👥 Team

<div align="center">

**Team Diamonds** · SRM KTR University · 2025–26

</div>

| Name | Role |
|---|---|
| **Harsh Swaroop** | Coder, Architecture |
| **Nishita Sinha** | Architecture, Analysis |
| **Rijul Rawal** | C++ Engine, Node.js Bridge |

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for details.

---

<div align="center">

Built with 💎 by **Team Diamonds**

SRM KTR University · Academic OS Project · 2025–26

</div>
