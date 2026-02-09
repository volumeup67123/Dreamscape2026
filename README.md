# 🌟 Dreamscape

**New Year Resolution Tracker with AI-Generated Stickers**

A beautiful web app that helps you visualize and track your New Year resolutions with personalized AI-generated stickers. Turn your dreams into reality with Dreamscape.

## ✨ Features

- 📝 **Preset Resolution Templates**: 11 common New Year resolutions to choose from
- 🎨 **AI-Generated Stickers**: Create unique stickers for custom resolutions using Google Gemini AI
- 📊 **Progress Tracking**: Record completion progress for each resolution
- 💾 **Local Storage**: Data saved in browser local storage, no registration required
- 🎭 **Beautiful Animations**: Smooth interactive animations powered by Framer Motion
- 📱 **Responsive Design**: Works seamlessly on desktop and mobile devices

## 🚀 Live Demo

**Live Demo**: [https://new-year-resolution-tracker.vercel.app](https://new-year-resolution-tracker.vercel.app)

## 🛠️ Tech Stack

- **Frontend Framework**: React 19 + Vite
- **Routing**: React Router v7
- **Animations**: Framer Motion
- **AI Service**: Google Gemini API
- **Deployment**: Vercel
- **Styling**: CSS Modules

## 📦 Local Development

### Prerequisites

- Node.js 16+
- npm or yarn

### Installation Steps

1. **Clone the repository**
```bash
git clone https://github.com/your-username/new-year-resolution-tracker.git
cd new-year-resolution-tracker
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Edit the `.env` file and add your API Key:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

4. **Start development server**
```bash
npm run dev
```

Visit http://localhost:5173

### Build for Production

```bash
npm run build
npm run preview
```

## 🔑 Getting API Keys

### Google Gemini API

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the API Key to your `.env` file

## 📁 Project Structure

```
new-year-list/
├── api/                      # Vercel Serverless Functions
│   └── generate-sticker.js  # AI sticker generation API
├── public/
│   └── stickers/            # Preset sticker images
├── src/
│   ├── components/          # React components
│   │   ├── MainPage.jsx    # Main page
│   │   ├── StickerBoard.jsx # Sticker board
│   │   ├── Sidebar.jsx     # Sidebar
│   │   ├── ResolutionDetail.jsx # Resolution details
│   │   └── CustomStickerDialog.jsx # AI generation dialog
│   ├── data/
│   │   └── resolutions.js  # Preset resolution data
│   ├── services/           # Service layer
│   │   └── customStickerService.js # AI service
│   ├── utils/
│   │   └── storageHelper.js # Local storage utilities
│   ├── App.jsx
│   └── main.jsx
├── .env.example            # Environment variables template
├── vercel.json            # Vercel configuration
└── package.json
```

## 🎮 How to Use

1. **Select Preset Resolution**: Click on resolution templates in the sidebar
2. **Create Custom Resolution**: Click the "+" button, enter your custom resolution, and AI will generate a unique sticker
3. **Track Progress**: Click on a sticker to enter details page and record completion
4. **View Statistics**: Check completion count and progress in the details page

## 🚀 Deploy to Vercel

For detailed deployment instructions, see [HACKATHON_DEPLOYMENT.md](./HACKATHON_DEPLOYMENT.md)

Quick deploy:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/new-year-resolution-tracker)

**Important**: You need to configure the `GEMINI_API_KEY` environment variable in Vercel during deployment.

## 📝 Documentation

- [API Setup Guide](./API_SETUP.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [Testing Guide](./TESTING_GUIDE.md)
- [Project Status](./PROJECT_STATUS.md)

## 🤝 Contributing

Issues and Pull Requests are welcome!

## 📄 License

MIT License

## 👨‍💻 Author

**Dreamscape Team** - Hackathon 2026

---

**Made with ❤️ for Hackathon**
