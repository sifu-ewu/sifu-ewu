# Projects

## Prophit (prediction market alerts)
Repo: https://github.com/sifu-ewu/prophit-mvp
A real-time monitor for Polymarket prediction markets. It streams market odds over WebSockets, flags probability moves of 10%+ within a rolling 24-hour window, and sends email and SMS alerts, with response caching to limit external API calls. The app stores market snapshots and price history, shows a movement feed with filters and auto-refresh, and has a page per market with a price chart.
Tech: Next.js (App Router), React 19, TypeScript, Tailwind CSS 4, Recharts, Next.js API routes, Prisma ORM, SQLite, Polymarket Gamma API.

## Bengali–English RAG system
Repo: https://github.com/sifu-ewu/rag
A multilingual retrieval-augmented generation system for Bengali and English. It extracts text from PDFs with several methods and an OCR fallback, uses sentence-aware chunking, stores multilingual embeddings in ChromaDB, keeps short-term chat memory and long-term vector memory, and includes a RAG evaluation step. It exposes an API with Swagger docs.
Tech: Python, ChromaDB, OpenAI API, JWT authentication, Redis caching, Docker.

## IELTS Reading mock test
Repo: https://github.com/sifu-ewu/ielts-reading-mock-test
A full IELTS Academic Reading mock test: 3 passages and 40 questions across 9 IELTS question types, a 60-minute timer with auto-submit, progress that survives a page refresh, answer normalisation and conversion to an IELTS band score (1 to 9), a full review with explanations, drag-and-drop answers and reading aids. Unit tests cover scoring and data integrity.
Tech: React 19, TypeScript (strict), Vite 6, Tailwind CSS v4, Vitest.

## Blockchain land management (B.Sc. thesis)
Repo: https://github.com/sifu-ewu/Land-Management-Advancement
A decentralised land registry for Bangladesh. Solidity smart contracts on Ethereum keep land records and transaction history tamper-proof. Features include role-based access for super admins, admins and users, land allocation, ownership transfer, purchase requests and ownership history. A React front end and Node.js API streamline land registration. The work was published in Land Use Policy (2024).
Tech: Solidity, Ethereum, Truffle, Ganache, MetaMask, React, Node.js.

## BONDHU healthcare management system
Repo: https://github.com/sifu-ewu/Project-Bondhu-Final
A healthcare management system with appointment scheduling, patient records and prescription tracking for doctors and patients, plus symptom-based disease prediction, patient-doctor chat and a community forum. Role-based access control separates doctor, patient and admin permissions.
Tech: Python, Django, PostgreSQL, scikit-learn, Bootstrap.

## Kidney stone detection
Notebook: https://colab.research.google.com/drive/1T891Hxk1LxGKYAGAOoJ5KRLNmCLwmR98?usp=sharing
Trained a YOLO object-detection model on a medical imaging dataset to support early kidney stone detection, and improved detection precision by 15% through systematic hyperparameter tuning and evaluation.
Tech: Python, YOLO, deep learning.

## LazyCLI (open-source contribution)
Repo: https://github.com/iammhador/lazycli
An open-source, Bash-based CLI that automates development workflows: Git and GitHub automation, project scaffolding for Node.js, Next.js, Vite, Django and React Native, and environment configuration. Sifat contributed Git automation, project scaffolding (including the Node.js project structure command) and environment configuration.
Tech: Bash, Git.

## This Ask-me-anything bot
Source: https://github.com/sifu-ewu/sifu-ewu
The bot answering this question is itself one of Sifat's projects: a GitHub Actions workflow that retrieves the most relevant parts of his CV and project notes with BM25 search, asks Claude for a short answer grounded only in those notes, replies on the issue, and updates his profile README.
