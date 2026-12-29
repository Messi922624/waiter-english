@echo off
chcp 65001 >nul
title 一键更新到 GitHub Pages · 今天你当服务员
cd /d "%~dp0"

echo ============================================================
echo   正在同步本地修改到 GitHub (Messi922624/waiter-english)...
echo ============================================================
echo.

git add -A
git diff --cached --quiet
if %errorlevel%==0 (
  echo [提示] 本地没有新的修改需要提交，尝试检查推送状态...
) else (
  for /f "tokens=1-3 delims=/ " %%a in ('date /t') do set TODAY=%%a-%%b-%%c
  git commit -m "Update Waiter English Studio (%TODAY%)"
)

echo.
echo 正在推送到 GitHub（首次使用可能会弹出浏览器登录授权，点同意即可）...
git push -u origin main
if %errorlevel% neq 0 (
  echo.
  echo [失败] 推送未成功，请检查网络连接或代理设置后重试。
  pause
  exit /b 1
)

echo.
echo ============================================================
echo   同步成功！约 30 秒～1 分钟后线上网页自动更新：
echo   https://messi922624.github.io/waiter-english/
echo ============================================================
pause
