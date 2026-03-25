# FitPulse PRO ⚡️ | Advanced Fitness & Biometric Tracker

FitPulse PRO is a high-performance, data-driven web application designed to act as a personal health command center. It provides athletes and fitness enthusiasts with a 360-degree view of their physical progress through real-time biometric tracking, nutritional analytics, and workout logging.

![Dashboard Preview](https://via.placeholder.com/800x450/0f172a/10b981?text=FitPulse+PRO+Dashboard+Interface)

## ✨ Key Features

* **Dynamic Onboarding:** A comprehensive "Setup Phase" that builds a custom health profile using Age, Gender, Height, and Weight.
* **Biometric Intelligence:** Automated **BMI calculation** and profile management via a full-screen, interactive modal.
* **The "Fuel" Dashboard:** Visual breakdown of daily macronutrients (Protein, Carbs, Fats) using interactive **Goal Rings**.
* **Workout Analytics:** Weekly volume tracking (Weight × Reps) and active time monitoring with 7-day historical charts.
* **Live Session Tracking:** Real-time calorie burn estimation based on active duration and user-specific biometrics.
* **Responsive "PRO" UI:** A sleek, dark-mode aesthetic built with Tailwind CSS for a premium user experience.

## 🚀 Tech Stack

**Frontend:**
* **React.js**: Functional components and Hooks (useState, useEffect).
* **Tailwind CSS**: Custom "Slate & Emerald" professional theme.
* **Lucide-React**: High-fidelity iconography.
* **Recharts**: Interactive data visualization for fuel and volume.

**Backend:**
* **Node.js & Express**: RESTful API architecture.
* **MongoDB & Mongoose**: Flexible schema design for nested Health Profiles.
* **JWT (JSON Web Tokens)**: Secure, private user authentication.

## 🛠️ Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/your-username/fitness-tracker.git](https://github.com/your-username/fitness-tracker.git)
   cd fitness-tracker

2. **Install Backend Dependencies:**
    '''bash
    cd backend
    npm install

3. **Install Frontend Dependencies:**
    '''bash
    cd ../frontend
    npm install

4. **Environment Variables:**
    '''Create a .env file in the backend folder:
    PORT=5000
    MONGO_URI=your_mongodb_connection_string
    JWT_SECRET=your_secret_key

5. **Run the Application:**
    '''bash
    Start Backend: npm run dev (in /backend)
    Start Frontend: npm run dev (in /frontend)