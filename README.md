# 🔊 VoxVerify AI - Voice Detection

<div align="center">

![VoxVerify AI](https://img.shields.io/badge/VoxVerify-AI%20Voice%20Detection-orange?style=for-the-badge&logo=soundcloud)
![React](https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=for-the-badge&logo=vite)

**Forensic-grade AI voice detection powered by Google Gemini & OpenAI**

[Features](#-features) • [Getting Started](#-getting-started) • [Usage](#-usage) • [Tech Stack](#-tech-stack) • [API](#-api-configuration)

</div>

---

## 🎯 Overview

VoxVerify AI is a cutting-edge web application that analyzes audio samples to detect whether a voice is **AI-generated** (neural TTS, voice clones) or **authentically human**. Using advanced forensic audio analysis techniques, it provides detailed metrics and confidence scores to help identify synthetic voices.

## ✨ Features

- 🎙️ **Real-time Audio Recording** - Record audio directly from your browser
- 📁 **File Upload Support** - Upload pre-recorded audio files for analysis
- 🌍 **Multi-language Support** - Analyze voices in:
  - English
  - Tamil
  - Hindi
  - Malayalam
  - Telugu
- 📊 **Forensic Metrics Dashboard** - Detailed breakdown including:
  - Spectral Purity
  - Prosodic Fluidity
  - Pitch Micro-variance
  - Acoustic Authenticity
- 🔒 **Client-side Processing** - Your API key stays in your browser
- ⚡ **Dual AI Provider Support** - Works with both Google Gemini and OpenAI APIs

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18.x or higher
- **npm** or **yarn**
- **API Key** from either:
  - [Google AI Studio](https://aistudio.google.com/apikey) (Gemini API)
  - [OpenAI Platform](https://platform.openai.com/api-keys) (GPT-4o Audio)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/voxverify-ai-voice-detection.git
   cd voxverify-ai-voice-detection
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

## 📖 Usage

1. **Enter your API Key** - Paste your Google Gemini or OpenAI API key in the secure input field
2. **Select Language** - Choose the language of the audio you want to analyze
3. **Provide Audio** - Either:
   - Click the **Record** button to capture live audio
   - Click **Upload** to select an audio file
4. **View Results** - Get instant classification with:
   - **AI_GENERATED** or **HUMAN** verdict
   - Confidence score (0-100%)
   - Detailed forensic metrics breakdown
   - Expert explanation

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **React 19** | UI Framework |
| **TypeScript 5.8** | Type Safety |
| **Vite 6** | Build Tool & Dev Server |
| **Google Gemini API** | AI Voice Analysis |
| **OpenAI GPT-4o** | Alternative AI Analysis |
| **Recharts** | Data Visualization |
| **Tailwind CSS** | Styling |

## 🔑 API Configuration

### Google Gemini (Recommended)
1. Visit [Google AI Studio](https://aistudio.google.com/apikey)
2. Create a new API key
3. Paste it into VoxVerify's API key field

### OpenAI
1. Visit [OpenAI Platform](https://platform.openai.com/api-keys)
2. Create a new API key (requires GPT-4o audio access)
3. Keys starting with `sk-` are auto-detected as OpenAI

## 📁 Project Structure

```
voxverify-ai-voice-detection/
├── components/
│   ├── AudioRecorder.tsx    # Audio recording & upload component
│   ├── DetectionResult.tsx  # Results display with charts
│   ├── Header.tsx           # Application header
│   └── LanguageSelector.tsx # Language dropdown
├── services/
│   └── geminiService.ts     # AI API integration (Gemini + OpenAI)
├── utils/
│   └── audioDiagnostic.ts   # Audio health/quality checks
├── App.tsx                   # Main application component
├── types.ts                  # TypeScript type definitions
├── index.tsx                 # React entry point
└── vite.config.ts           # Vite configuration
```

## 🔬 Forensic Analysis Explained

VoxVerify analyzes audio across four key forensic pillars:

| Metric | Description |
|--------|-------------|
| **Spectral Purity** | Detects vocoder artifacts and metallic ringing typical of synthesized audio |
| **Prosodic Fluidity** | Evaluates naturalness of speech cadence and emotional rhythm |
| **Pitch Micro-variance** | Identifies organic "jitter" and "shimmer" present in human voices |
| **Acoustic Authenticity** | Assesses consistency of room reverb and environmental characteristics |

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⚠️ Disclaimer

VoxVerify AI is designed for educational and research purposes. Detection accuracy depends on audio quality and AI model capabilities. Results should be used as guidance, not definitive proof of voice authenticity.

---

<div align="center">

**Built with ❤️ for a safer digital world**

</div>

