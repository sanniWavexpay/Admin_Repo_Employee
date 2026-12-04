# WorkSync HRMS — Project Structure, Hosting & Sync Reference

> **GitHub Repository:** `https://github.com/sanniWavexpay/Admin_Repo_Employee.git`  
> **Local Workspace:** `c:\xampp\htdocs\Admin_Repo_Employee`

---

## 1. Kaunsi Cheez Kahan Hai (Folder & Hosting Map)

Is project me **Website aur Mobile dono ka Backend ek hi hai (`backend/`)**. Alag-alag backend nahi hai.

| Layer | Local Folder | Local Dev URL | Cloud Hosting | Cloud / Live URL |
| :--- | :--- | :--- | :--- | :--- |
| **Shared Backend (API + MongoDB)** | `backend/` (`server.js`) | `http://localhost:5000/api` | **Render** (`render.yaml`, `rootDir: backend`) | `https://admin-repo-employee.onrender.com/api` |
| **Website Frontend (React + Vite)** | `frontend/` (`src/main.tsx`) | `http://localhost:3000` | **Vercel** (`frontend/vercel.json`) | Vercel domain (connects via `VITE_API_URL`) |
| **Mobile App (Expo / React Native)** | `mobile/` (`App.tsx`) | Expo Go / Dev Client (`npx expo start`) | **Expo** (runs on phone) | Connects to `EXPO_PUBLIC_API_URL` or Render fallback |

---

## 2. Website & Mobile Backend Se Kaise Connect Hote Hain

### A. Website (`frontend/`)
- **Config files:** `frontend/vite.config.ts` aur `frontend/src/store/api/apiSlice.ts`
- **Kaise decide hota hai server:**
  - Agar `frontend/.env` me `VITE_API_URL` set hai (ya Vercel Environment Variables me set hai), to Website us URL ke `/api` par call karta hai.
  - Agar `VITE_API_URL` set **nahi** hai (default local dev), to `vite.config.ts` `/api` ko **`http://localhost:5000`** par proxy karta hai.

### B. Mobile App (`mobile/`)
- **Config file:** `mobile/src/api/client.ts`
- **Kaise decide hota hai server:**
  - Agar `mobile/.env` me `EXPO_PUBLIC_API_URL` set hai, to Mobile us URL par call karta hai.
  - Agar `mobile/.env` **nahi** hai, to Mobile by-default **`https://admin-repo-employee.onrender.com/api`** (Render) par call karta hai.

---

## 3. Desktop & Mobile Ko 100% Sync Kaise Rakhein

> **Rule:** Desktop aur Mobile **ek hi backend URL** par point karne chahiye. Agar Desktop `localhost:5000` par ho aur Mobile Render par, to dono ka data/code alag ho jayega.

### Option 1: Local PC Testing (Same Wi-Fi)
1. **Backend start / restart karein:**
   ```powershell
   cd c:\xampp\htdocs\Admin_Repo_Employee\backend
   npm start
   ```
2. **Website start karein (`http://localhost:3000` -> `localhost:5000`):**
   ```powershell
   cd c:\xampp\htdocs\Admin_Repo_Employee\frontend
   npm run dev
   ```
3. **Mobile ko same PC backend par point karein:**  
   `mobile/.env` file me apne PC ka LAN IP daalein (e.g., `192.168.29.182`):
   ```env
   EXPO_PUBLIC_API_URL=http://192.168.29.182:5000/api
   ```
   Phir Expo cache clear karke start karein:
   ```powershell
   cd c:\xampp\htdocs\Admin_Repo_Employee\mobile
   npx expo start -c
   ```

### Option 2: Live Cloud (Render + Vercel + Mobile)
1. Latest code ko **GitHub** par push karein (`git push origin main`).
2. **Render** (`render.yaml`) par `worksync-hrms-backend` redeploy hone dein (`https://admin-repo-employee.onrender.com/api/health` check karein).
3. **Vercel** (`frontend/`) me `VITE_API_URL=https://admin-repo-employee.onrender.com` set rakhein.
4. **Mobile** me `mobile/.env` hata dein (ya `EXPO_PUBLIC_API_URL=https://admin-repo-employee.onrender.com/api` rakhein).

---

## 4. Important Features & Key Files Quick Reference

- **Attendance & Live Timer Engine:**
  - Backend: `backend/src/controllers/attendanceController.js`, `backend/src/utils/attendanceEngine.js`, `backend/server.js` (`TZ=Asia/Kolkata`)
  - Web: `frontend/src/pages/portal/EmployeeAttendance.tsx`, `frontend/src/components/LiveShiftTimerHUD.tsx`
  - Mobile: `mobile/src/screens/main/AttendanceScreen.tsx`, `mobile/src/screens/main/DashboardScreen.tsx`
- **AI Face Recognition & Fingerprint Biometric:**
  - Backend: `backend/src/utils/faceMatcher.js`, `backend/src/controllers/employeeController.js` (`POST /api/employees/:id/enroll-face`), `backend/src/controllers/authController.js`
  - Web HUD: `frontend/src/components/SciFiFaceScannerModal.tsx`, `frontend/src/styles/scifiFaceHud.css`, `frontend/public/models/`
  - Mobile HUD: `mobile/src/components/SciFiBiometricModal.tsx`
- **Paid Weekly Off Rule (Sunday / Sat+Sun / 2nd & 4th Sat):**
  - Backend: `backend/src/models/AttendancePolicy.js`, `backend/src/utils/payrollCalculator.js`
  - Web Settings: `frontend/src/pages/myprofile/AccountSettings.tsx`
  - Mobile Settings: `mobile/src/screens/main/SettingsScreen.tsx`
- **Desktop Responsive Scaling (`1366x768` & `1920x1080+`):**
  - Web CSS: `frontend/src/styles/enterpriseResponsive.css` (imported in `frontend/src/main.tsx`)

