# How to Upload to GitHub

## 1. Initialize Git
Open your terminal in `C:\Users\SH10\Desktop\BIOMEDICAL 2` and run:
```powershell
git init
```

## 2. Prepare Files
I have already created a `.gitignore` file for you, so it will automatically skip unnecessary files (like `node_modules`).
Run:
```powershell
git add .
git commit -m "Initial commit: Eye Disease Detection Full Stack App"
```

## 3. Create Repository on GitHub
1.  Go to [github.com/new](https://github.com/new).
2.  Name it `eye-disease-detection` (or whatever you prefer).
3.  **DO NOT** check "Add a README", ".gitignore", or "License" (we already have them).
4.  Click **Create repository**.

## 4. Push Code
Copy the commands shown on GitHub under "…or push an existing repository from the command line". They will look like this:
```powershell
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/eye-disease-detection.git
git push -u origin main
```
(Replace `YOUR_USERNAME` with your actual GitHub username).

## Done!
Your code, including the model (~26MB), the report, and the notebook, will now be on GitHub.
