# AI Data Analyst Dashboard 📊🤖

A premium, full-stack MERN application that turns your raw CSV data into actionable insights using Google's Gemini AI. Upload your datasets, chat with the AI Assistant, and instantly generate dynamic charts, summaries, and deep data analysis.

## 🌟 Key Features

*   **Conversational AI Assistant:** Ask questions about your data in plain English and get intelligent answers powered by Google Gemini (e.g., "Show me the sales trend by month").
*   **Instant Visualization:** The AI automatically determines the best way to visualize your data and generates stunning, interactive Bar, Line, and Pie charts.
*   **Seamless CSV Upload:** Lightning-fast, client-side CSV parsing using PapaParse to handle large datasets effortlessly.
*   **Premium Glassmorphic UI:** A beautifully designed, highly responsive dark-mode interface built with Tailwind CSS and Framer Motion animations.
*   **Data Export:** View your raw data in a clean table and export it directly to CSV/Excel with one click.
*   **Authentication & Dashboard Saving (Backend Ready):** JWT and Bcryptjs integrated into the Express server, laying the foundation for secure user accounts and saved chat histories.

## 🛠️ Tech Stack

*   **Frontend:** React (Vite), Tailwind CSS, Framer Motion, Recharts, Lucide React
*   **Backend:** Node.js, Express.js, Multer
*   **Database:** MongoDB Atlas (Mongoose)
*   **AI Integration:** `@google/genai` (Gemini 2.5/3.0 Models)
*   **Data Parsing:** PapaParse

## 🚀 Getting Started

### Prerequisites
*   Node.js installed
*   MongoDB Atlas connection string
*   Google Gemini API Key

### Installation

1.  **Clone the repository**
2.  **Install Client Dependencies:**
    ```bash
    cd client
    npm install
    ```
3.  **Install Server Dependencies:**
    ```bash
    cd server
    npm install
    ```
4.  **Set Environment Variables:**
    Create a `.env` file in the `server` directory and add the following:
    ```env
    PORT=5000
    MONGO_URI=your_mongodb_connection_string
    GEMINI_API_KEY=your_google_gemini_api_key
    JWT_SECRET=your_jwt_secret
    ```
5.  **Run the Application:**
    Open two terminals.
    *   Terminal 1 (Backend): `cd server && npm start`
    *   Terminal 2 (Frontend): `cd client && npm run dev`

## 💡 Usage

1. Open your browser to `http://localhost:5173`.
2. Drag and drop (or browse) a valid `.csv` file.
3. The dashboard will load. Use the Chat Box on the left to ask questions like *"What are the top 5 categories?"* or *"Compare column A vs column B"*.
4. Watch as the AI generates text insights and Recharts visualizations instantly!
